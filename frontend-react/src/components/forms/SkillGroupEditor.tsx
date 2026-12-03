import { Plus, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export interface SkillGroup {
  type: string
  names: string
}

interface SkillGroupEditorProps {
  groups: SkillGroup[]
  onChange: (index: number, field: keyof SkillGroup, value: string) => void
  onAdd: () => void
  onRemove: (index: number) => void
  label: string
  typePlaceholder: string
  namesPlaceholder: string
  addLabel: string
}

/** Edits skill categories while keeping the parent responsible for persistence. */
export function SkillGroupEditor({
  groups,
  onChange,
  onAdd,
  onRemove,
  label,
  typePlaceholder,
  namesPlaceholder,
  addLabel,
}: SkillGroupEditorProps) {
  return (
    <div className="space-y-3">
      <Label>{label}</Label>
      {groups.map((group, index) => (
        <div key={index} className="flex items-center gap-2">
          <Input
            value={group.type}
            onChange={(event) => onChange(index, "type", event.target.value)}
            placeholder={typePlaceholder}
            className="w-1/3"
          />
          <Input
            value={group.names}
            onChange={(event) => onChange(index, "names", event.target.value)}
            placeholder={namesPlaceholder}
            className="flex-1"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onRemove(index)}
          >
            <X className="size-4 text-destructive" />
            <span className="sr-only">Supprimer ce groupe</span>
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onAdd}
        className="w-full border-dashed"
      >
        <Plus className="mr-2 size-4" />
        {addLabel}
      </Button>
    </div>
  )
}
