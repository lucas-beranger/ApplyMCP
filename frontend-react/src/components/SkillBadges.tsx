import type { Skill } from "@/graphql"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

interface SkillBadgesProps {
  skills: Skill[]
  className?: string
  badgeClassName?: string
}

/** Affiche chaque catégorie une seule fois, suivie de ses compétences. */
export function SkillBadges({
  skills,
  className,
  badgeClassName,
}: SkillBadgesProps) {
  const skillsByCategory = skills.reduce<Map<string, string[]>>((groups, skill) => {
    if (!skill.name) return groups

    const category = skill.category?.name
    if (!category) return groups

    const names = groups.get(category) || []
    names.push(skill.name)
    groups.set(category, names)
    return groups
  }, new Map())

  return (
    <div className={cn("flex flex-wrap gap-x-3 gap-y-1.5", className)}>
      {[...skillsByCategory.entries()].map(([category, names]) => (
        <div key={category} className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted-foreground">{category}</span>
          {names.map((name, index) => (
            <Badge
              key={`${name}-${index}`}
              variant="secondary"
              className={cn("text-xs font-normal", badgeClassName)}
            >
              {name}
            </Badge>
          ))}
        </div>
      ))}
    </div>
  )
}
