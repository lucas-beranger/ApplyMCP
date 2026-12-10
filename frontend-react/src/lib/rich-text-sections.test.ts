import assert from "node:assert/strict"
import test from "node:test"

import { splitRichTextSections } from "./rich-text-sections.ts"

test("splits a rich-text achievement at each project heading", () => {
  assert.deepEqual(
    splitRichTextSections(
      "<h3>Projet A</h3><p>Premier contenu</p><h3>Projet B</h3><p>Second contenu</p>"
    ),
    [
      { title: "Projet A", content: "<p>Premier contenu</p>" },
      { title: "Projet B", content: "<p>Second contenu</p>" },
    ]
  )
})

test("keeps a simple achievement as one block", () => {
  assert.deepEqual(splitRichTextSections("<h3>Une réalisation</h3><p>Contenu</p>"), [])
})
