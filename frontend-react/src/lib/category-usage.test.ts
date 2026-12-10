import assert from "node:assert/strict"
import test from "node:test"

import {
  categoryMatchesSearch,
  getTechnologyUsages,
  getUsageDestination,
} from "./category-usage.ts"

const category = {
  id: "backend",
  name: "Backend",
  usageCount: 3,
  usages: [
    {
      kind: "WORK_EXPERIENCE" as const,
      title: "Développeur API",
      detail: "Orange",
      resourceIndex: 2,
      skillNames: ["FastAPI", "Python"],
    },
    {
      kind: "PROJECT" as const,
      title: "Mon portfolio",
      detail: "2026",
      resourceIndex: 0,
      skillNames: ["FastAPI"],
    },
  ],
}

test("orders a category's technologies by their number of usages", () => {
  assert.deepEqual(getTechnologyUsages(category), [
    { technology: "FastAPI", usages: category.usages },
    { technology: "Python", usages: [category.usages[0]] },
  ])
})

test("finds categories through a technology or an usage location", () => {
  assert.equal(categoryMatchesSearch(category, "fastapi"), true)
  assert.equal(categoryMatchesSearch(category, "orange"), true)
  assert.equal(categoryMatchesSearch(category, "mobile"), false)
})

test("opens the exact resource represented by a usage", () => {
  assert.equal(getUsageDestination(category.usages[0]), "/experiences?edit=2")
  assert.equal(getUsageDestination(category.usages[1]), "/projects?edit=0")
})
