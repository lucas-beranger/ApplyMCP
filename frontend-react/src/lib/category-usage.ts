import type { SkillCategory, SkillCategoryUsage } from "../graphql"

export interface TechnologyUsage {
  technology: string
  usages: SkillCategoryUsage[]
}

export function getTechnologyUsages(category: SkillCategory): TechnologyUsage[] {
  const usagesByTechnology = new Map<string, SkillCategoryUsage[]>()

  category.usages.forEach((usage) => {
    usage.skillNames.forEach((technology) => {
      const usages = usagesByTechnology.get(technology) ?? []
      usages.push(usage)
      usagesByTechnology.set(technology, usages)
    })
  })

  return [...usagesByTechnology.entries()]
    .map(([technology, usages]) => ({ technology, usages }))
    .sort(
      (left, right) =>
        right.usages.length - left.usages.length ||
        left.technology.localeCompare(right.technology, "fr", {
          sensitivity: "base",
        })
    )
}

export function categoryMatchesSearch(category: SkillCategory, query: string) {
  const normalizedQuery = query.trim().toLocaleLowerCase("fr")
  if (!normalizedQuery) return true

  const searchableText = [
    category.name,
    ...getTechnologyUsages(category).flatMap(({ technology, usages }) => [
      technology,
      ...usages.flatMap((usage) => [usage.title, usage.detail]),
    ]),
  ]

  return searchableText.some((value) =>
    value?.toLocaleLowerCase("fr").includes(normalizedQuery)
  )
}

/** Location opened when an usage chip is selected from the categories view. */
export function getUsageDestination(usage: SkillCategoryUsage) {
  const page = usage.kind === "WORK_EXPERIENCE" ? "/experiences" : "/projects"
  return `${page}?edit=${usage.resourceIndex}`
}
