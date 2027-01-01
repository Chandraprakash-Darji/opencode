import { expect, test } from "bun:test"
import { Wildcard } from "@opencode/core/util/wildcard"

test("keeps case-sensitive and case-insensitive matches of one pattern apart", () => {
  for (let i = 0; i < 2; i++) {
    expect(Wildcard.match("SRC/a.ts", "src/*", false)).toBe(false)
    expect(Wildcard.match("SRC/a.ts", "src/*", true)).toBe(true)
  }
})

test("still matches after more patterns than the cache holds", () => {
  for (let i = 0; i < 1_001; i++) expect(Wildcard.match(`git push ${i}`, `git push ${i}`)).toBe(true)
  expect(Wildcard.match("git push 0", "git push 0")).toBe(true)
  expect(Wildcard.match("git push 1", "git push 0")).toBe(false)
  expect(Wildcard.match("git status", "git status *")).toBe(true)
})
