export interface RichTextSection {
  title: string
  content: string
}

const headingPattern = /<h3(?:\s[^>]*)?>([\s\S]*?)<\/h3>/gi

function plainText(html: string) {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim()
}

/**
 * Turns the h3 headings written in the rich-text editor into independently
 * collapsible sections. Content without headings deliberately stays intact.
 */
export function splitRichTextSections(value: string): RichTextSection[] {
  const headings = [...value.matchAll(headingPattern)]
  if (headings.length < 2) return []

  const sections: RichTextSection[] = []
  const firstHeadingIndex = headings[0].index ?? 0
  const introduction = value.slice(0, firstHeadingIndex).trim()

  if (plainText(introduction)) {
    sections.push({ title: "Introduction", content: introduction })
  }

  headings.forEach((heading, index) => {
    const start = (heading.index ?? 0) + heading[0].length
    const end = headings[index + 1]?.index ?? value.length
    const title = plainText(heading[1]) || `Partie ${index + 1}`
    sections.push({ title, content: value.slice(start, end).trim() })
  })

  return sections
}
