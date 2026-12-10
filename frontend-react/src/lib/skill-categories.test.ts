import assert from "node:assert/strict"
import test from "node:test"

import { resolveCategoryOnEnter } from "./skill-categories.ts"

test("creates a category typed with Enter when it does not exist", async () => {
  const createdNames: string[] = []

  const category = await resolveCategoryOnEnter(
    "Cloud",
    [{ id: "frontend", name: "Frontend" }],
    async (name) => {
      createdNames.push(name)
      return { id: "cloud", name }
    }
  )

  assert.deepEqual(category, { id: "cloud", name: "Cloud" })
  assert.deepEqual(createdNames, ["Cloud"])
})

test("keeps an existing category instead of clearing its reference", async () => {
  const category = await resolveCategoryOnEnter(
    "Frontend",
    [{ id: "frontend", name: "Frontend" }],
    async () => {
      throw new Error("A known category must not be recreated")
    }
  )

  assert.deepEqual(category, { id: "frontend", name: "Frontend" })
})
