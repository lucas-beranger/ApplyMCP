import { useId, useState, type KeyboardEvent } from "react"
import { LoaderCircle, Plus, X } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxInputGroup,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox"
import { Input } from "@/components/ui/input"
import type { SkillCategory } from "@/graphql"
import { resolveCategoryOnEnter } from "@/lib/skill-categories"

export interface SkillGroup {
  categoryId: string
  names: string
}

interface SkillGroupEditorProps {
  groups: SkillGroup[]
  onChange: (index: number, field: keyof SkillGroup, value: string) => void
  onAdd: () => void
  onRemove: (index: number) => void
  categories: SkillCategory[]
  onCreateCategory: (name: string) => Promise<SkillCategory>
  label: string
  namesPlaceholder: string
  addLabel: string
}

interface CategoryAutocompleteProps {
  categoryId: string
  categories: SkillCategory[]
  onCategoryChange: (categoryId: string) => void
  onCreateCategory: (name: string) => Promise<SkillCategory>
}

function CategoryAutocomplete({
  categoryId,
  categories,
  onCategoryChange,
  onCreateCategory,
}: CategoryAutocompleteProps) {
  const inputId = useId()
  const selectedName = categories.find((category) => category.id === categoryId)?.name ?? ""
  const [query, setQuery] = useState("")
  const [isCreating, setIsCreating] = useState(false)
  const currentInput = query || selectedName

  const handleInputChange = (
    nextValue: string,
    eventDetails: { reason: string }
  ) => {
    setQuery(nextValue)
    if (eventDetails.reason === "inputChange" && nextValue !== selectedName) {
      onCategoryChange("")
    }
  }

  const createCategoryFromInput = async () => {
    if (isCreating) return

    setIsCreating(true)
    try {
      const category = await resolveCategoryOnEnter(
        currentInput,
        categories,
        onCreateCategory
      )
      if (category) {
        setQuery(category.name)
        onCategoryChange(category.id)
      }
    } catch {
      toast.error("Impossible de créer la catégorie.")
    } finally {
      setIsCreating(false)
    }
  }

  const handleKeyDown = async (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return
    event.preventDefault()
    await createCategoryFromInput()
  }

  return (
    <Combobox
      items={categories}
      value={categories.find((category) => category.id === categoryId) ?? null}
      onInputValueChange={handleInputChange}
      onValueChange={(category) => {
        if (!category) return
        setQuery(category.name)
        onCategoryChange(category.id)
      }}
      itemToStringLabel={(category) => category.name}
      itemToStringValue={(category) => category.id}
      autoHighlight
    >
      <ComboboxInputGroup className="w-1/3">
        <ComboboxInput
          id={inputId}
          onKeyDown={handleKeyDown}
          placeholder="Rechercher ou créer une catégorie"
          aria-label="Catégorie"
        />
        <ComboboxTrigger aria-label="Afficher les catégories" />
      </ComboboxInputGroup>
      <ComboboxContent>
        <ComboboxList>
          {(category: SkillCategory) => (
            <ComboboxItem key={category.id} value={category}>
              {category.name}
            </ComboboxItem>
          )}
        </ComboboxList>
        <ComboboxEmpty>
          {currentInput.trim() ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="w-full justify-start"
              disabled={isCreating}
              onClick={createCategoryFromInput}
            >
              {isCreating && <LoaderCircle className="size-4 animate-spin" />}
              Créer « {currentInput.trim()} »
            </Button>
          ) : (
            "Aucune catégorie"
          )}
        </ComboboxEmpty>
      </ComboboxContent>
    </Combobox>
  )
}

/** Edits skill categories while keeping the parent responsible for persistence. */
export function SkillGroupEditor({
  groups,
  onChange,
  onAdd,
  onRemove,
  categories,
  onCreateCategory,
  label,
  namesPlaceholder,
  addLabel,
}: SkillGroupEditorProps) {
  return (
    <div className="space-y-3">
      <Label>{label}</Label>
      <p className="-mt-2 text-xs text-muted-foreground">
        Recherchez une catégorie existante ; si elle n'existe pas, appuyez sur Entrée pour la créer.
      </p>
      {groups.map((group, index) => (
        <div key={index} className="flex items-center gap-2">
          <CategoryAutocomplete
            categoryId={group.categoryId}
            categories={categories}
            onCreateCategory={onCreateCategory}
            onCategoryChange={(categoryId) =>
              onChange(index, "categoryId", categoryId)
            }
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
      {categories.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Créez d'abord une catégorie depuis la page Catégories.
        </p>
      )}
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
