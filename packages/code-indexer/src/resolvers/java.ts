import type { JavaImport } from "../parsers/java-imports.js";

export type JavaResolution =
  | { kind: "file"; path: string }
  | { kind: "module"; pkg: string }
  | { kind: "unresolved"; spec: string };

/** A Java file's FQN is its package plus the class name taken from the filename. */
export function javaFqnForFile(relPath: string, pkg: string | null): string {
  const file = relPath.split("/").pop() ?? relPath;
  const base = file.replace(/\.java$/, "");
  return pkg ? `${pkg}.${base}` : base;
}

export function resolveJavaImport(
  imp: JavaImport,
  typeIndex: Map<string, string>,
  packages: Set<string>,
): JavaResolution {
  if (imp.kind === "wildcard") {
    if (packages.has(imp.fqn)) return { kind: "module", pkg: imp.fqn };
    return { kind: "unresolved", spec: `${imp.fqn}.*` };
  }
  const path = typeIndex.get(imp.fqn);
  if (path) return { kind: "file", path };
  return { kind: "unresolved", spec: imp.fqn };
}
