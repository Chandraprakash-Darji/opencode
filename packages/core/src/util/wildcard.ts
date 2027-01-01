export * as Wildcard from "./wildcard.js"

// Permission checks match the same few patterns for every tool on every step, and building the expression costs more
// than testing it. Patterns come from config, agents and saved approvals, so the cap only guards against unusual growth.
const MAX_COMPILED = 1_000
const compiled = new Map<string, RegExp>()

/** Windows matches without case by default; `ignoreCase` overrides that per call (e.g. macOS file rules, or Linux sandboxes on Windows). */
export function match(input: string, pattern: string, ignoreCase = process.platform === "win32") {
  return compile(pattern, ignoreCase).test(input.replaceAll("\\", "/"))
}

function compile(pattern: string, ignoreCase: boolean) {
  const key = (ignoreCase ? "i" : "s") + pattern
  const existing = compiled.get(key)
  if (existing) return existing
  let escaped = pattern
    .replaceAll("\\", "/")
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, ".*")
    .replace(/\?/g, ".")

  if (escaped.endsWith(" .*")) escaped = escaped.slice(0, -3) + "( .*)?"

  const regex = new RegExp("^" + escaped + "$", ignoreCase ? "si" : "s")
  if (compiled.size >= MAX_COMPILED) compiled.clear()
  compiled.set(key, regex)
  return regex
}
