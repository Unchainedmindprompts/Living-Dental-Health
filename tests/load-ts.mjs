import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";

const ROOT = process.cwd();
const nodeRequire = createRequire(path.join(ROOT, "package.json"));
const cache = new Map();

function resolveTsPath(specifier, fromDir) {
  let candidate;
  if (specifier.startsWith("@/")) {
    candidate = path.join(ROOT, specifier.slice(2));
  } else if (specifier.startsWith("./") || specifier.startsWith("../")) {
    candidate = path.resolve(fromDir, specifier);
  } else {
    return null;
  }
  for (const ext of ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]) {
    const full = `${candidate}${ext}`;
    if (fs.existsSync(full) && fs.statSync(full).isFile()) return full;
  }
  return null;
}

export function loadTs(relOrAbsPath) {
  const fullPath = path.isAbsolute(relOrAbsPath)
    ? relOrAbsPath
    : path.join(ROOT, relOrAbsPath);
  if (cache.has(fullPath)) return cache.get(fullPath).exports;

  const source = fs.readFileSync(fullPath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    fileName: fullPath,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
      jsx: ts.JsxEmit.ReactJSX,
    },
  });

  const mod = { exports: {} };
  cache.set(fullPath, mod);

  const localRequire = (spec) => {
    const tsTarget = resolveTsPath(spec, path.dirname(fullPath));
    if (tsTarget) return loadTs(tsTarget);
    return nodeRequire(spec);
  };

  const fn = new Function(
    "exports",
    "require",
    "module",
    "__filename",
    "__dirname",
    outputText
  );
  fn(
    mod.exports,
    localRequire,
    mod,
    fullPath,
    path.dirname(fullPath)
  );
  return mod.exports;
}
