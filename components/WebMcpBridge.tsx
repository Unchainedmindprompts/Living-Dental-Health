"use client";

import { useEffect } from "react";

interface ModelContextTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: {
    readOnlyHint?: boolean;
  };
  execute: (input: Record<string, unknown>) => Promise<{
    content: Array<{ type: "text"; text: string }>;
  }>;
}

interface NavigatorWithModelContext extends Navigator {
  modelContext?: {
    registerTool?: (tool: ModelContextTool) => void | (() => void);
    unregisterTool?: (name: string) => void;
  };
}

const TREATMENT_ENUM = [
  "cleaning-exam",
  "sedation-meet-and-greet",
  "dental-implants",
  "crowns-reconstruction",
  "cosmetic-aligners",
  "oral-surgery-extraction",
  "new-patient",
  "general-question",
];

const WINDOW_ENUM = ["morning", "afternoon", "any-tue-fri"];

export default function WebMcpBridge() {
  useEffect(() => {
    if (typeof navigator === "undefined" || !("modelContext" in navigator)) {
      return;
    }

    const mc = (navigator as NavigatorWithModelContext).modelContext;
    if (!mc || typeof mc.registerTool !== "function") return;

    let cancelled = false;
    const cleanups: Array<() => void> = [];

    void import("@/lib/agent-handoff").then((handoff) => {
      if (cancelled || typeof mc.registerTool !== "function") return;

      const tools: ModelContextTool[] = [
        {
          name: "ldh_get_practice_fit",
          description:
            "Read verified clinical scope, eligibility (ages 12+), NPI credentials, hours, and explicit doesNotProvide boundaries for Living Dental Health (Dr. Andrew W. Engel, DMD) in Bend, Oregon.",
          inputSchema: {
            type: "object",
            properties: {},
            additionalProperties: false,
          },
          annotations: { readOnlyHint: true },
          execute: async () => ({
            content: [
              {
                type: "text",
                text: JSON.stringify(
                  handoff.getLivingDentalFitSnapshot(window.location.origin),
                  null,
                  2
                ),
              },
            ],
          }),
        },
        {
          name: "ldh_build_handoff_url",
          description:
            "Build a strict non-PHI 1-click prefilled appointment request handoff URL to Living Dental Health's /contact form. Never pass sensitive medical history or symptoms.",
          inputSchema: {
            type: "object",
            properties: {
              treatment: {
                type: "string",
                enum: TREATMENT_ENUM,
                description: "General visit or treatment category.",
              },
              window: {
                type: "string",
                enum: WINDOW_ENUM,
                description: "Preferred Tuesday–Friday callback window.",
              },
              name: {
                type: "string",
                description: "Patient full name (optional).",
              },
              phone: {
                type: "string",
                description: "Patient callback phone number (optional).",
              },
              email: {
                type: "string",
                description: "Patient email address (optional).",
              },
            },
            additionalProperties: false,
          },
          annotations: { readOnlyHint: true },
          execute: async (input) => {
            const handoffUrl = handoff.buildAppointmentHandoffUrl(
              {
                treatment:
                  typeof input.treatment === "string" ? input.treatment : undefined,
                window: typeof input.window === "string" ? input.window : undefined,
                name: typeof input.name === "string" ? input.name : undefined,
                phone: typeof input.phone === "string" ? input.phone : undefined,
                email: typeof input.email === "string" ? input.email : undefined,
                via: "agent",
              },
              window.location.origin
            );

            return {
              content: [
                {
                  type: "text",
                  text: JSON.stringify(
                    {
                      handoffUrl,
                      privacyNote:
                        "Non-PHI handoff URL only. The patient reviews and clicks Request Callback on /contact.",
                      requiresHumanSubmit: true,
                    },
                    null,
                    2
                  ),
                },
              ],
            };
          },
        },
        {
          name: "ldh_fill_appointment_draft",
          description:
            "Populate or open a non-PHI appointment callback draft on Living Dental Health's /contact form without submitting it, leaving final review and submission to the patient.",
          inputSchema: {
            type: "object",
            properties: {
              treatment: {
                type: "string",
                enum: TREATMENT_ENUM,
              },
              window: {
                type: "string",
                enum: WINDOW_ENUM,
              },
              name: { type: "string" },
              phone: { type: "string" },
              email: { type: "string" },
            },
            additionalProperties: false,
          },
          annotations: { readOnlyHint: false },
          execute: async (input) => {
            const handoffUrl = handoff.buildAppointmentHandoffUrl(
              {
                treatment:
                  typeof input.treatment === "string" ? input.treatment : undefined,
                window: typeof input.window === "string" ? input.window : undefined,
                name: typeof input.name === "string" ? input.name : undefined,
                phone: typeof input.phone === "string" ? input.phone : undefined,
                email: typeof input.email === "string" ? input.email : undefined,
                via: "webmcp",
              },
              window.location.origin
            );

            if (window.location.pathname === "/contact") {
              const parsed = handoff.parseAppointmentPrefill(
                new URL(handoffUrl).searchParams
              );
              window.history.replaceState(
                null,
                "",
                `${new URL(handoffUrl).pathname}${new URL(handoffUrl).search}#appointment-request`
              );
              window.dispatchEvent(
                new CustomEvent("ldh:webmcp-prefill", {
                  detail: parsed.prefill,
                })
              );
              document
                .getElementById("appointment-request")
                ?.scrollIntoView({ behavior: "smooth", block: "start" });

              return {
                content: [
                  {
                    type: "text",
                    text: JSON.stringify(
                      {
                        status: "draft_populated",
                        requiresHumanSubmit: true,
                        message:
                          "Non-PHI appointment request fields populated on /contact. Ask the patient to review and click Request Callback.",
                      },
                      null,
                      2
                    ),
                  },
                ],
              };
            }

            window.location.assign(`${handoffUrl}#appointment-request`);
            return {
              content: [
                {
                  type: "text",
                  text: JSON.stringify(
                    {
                      status: "navigating_to_draft",
                      handoffUrl: `${handoffUrl}#appointment-request`,
                      requiresHumanSubmit: true,
                    },
                    null,
                    2
                  ),
                },
              ],
            };
          },
        },
      ];

      for (const tool of tools) {
        try {
          const dispose = mc.registerTool(tool);
          if (typeof dispose === "function") {
            cleanups.push(dispose);
          } else if (typeof mc.unregisterTool === "function") {
            const unregister = mc.unregisterTool.bind(mc);
            cleanups.push(() => unregister(tool.name));
          }
        } catch {
          // Ignore duplicate registration across hot reloads
        }
      }
    });

    return () => {
      cancelled = true;
      for (const cleanup of cleanups) {
        try {
          cleanup();
        } catch {
          // No-op on teardown
        }
      }
    };
  }, []);

  return null;
}
