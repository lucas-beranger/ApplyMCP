import type { ChangeEvent, FormEvent } from "react"

import {
  SkillGroupEditor,
  type SkillGroup,
} from "@/components/forms/SkillGroupEditor"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { RichTextEditor } from "@/components/forms/RichTextEditor"
import type { SkillCategory } from "@/graphql"

export interface WorkExperienceFormData {
  company: string
  role: string
  startDate: string
  endDate: string
  location: string
  contractType: string
  description: string
  achievement: string
}
const CONTRACT_TYPES = ["CDI", "CDD", "Stage", "Freelance", "Alternance"]

interface WorkExperienceFormProps {
  value: WorkExperienceFormData
  skillGroups: SkillGroup[]
  categories: SkillCategory[]
  onCreateCategory: (name: string) => Promise<SkillCategory>
  isEditing: boolean
  isSubmitting: boolean
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  onDescriptionChange: (value: string) => void
  onAchievementChange: (value: string) => void
  onContractTypeChange: (value: string) => void
  onSkillGroupChange: (
    index: number,
    field: keyof SkillGroup,
    value: string
  ) => void
  onAddSkillGroup: () => void
  onRemoveSkillGroup: (index: number) => void
  onSubmit: (event: FormEvent) => void
}

export function WorkExperienceForm({
  value,
  skillGroups,
  categories,
  onCreateCategory,
  isEditing,
  isSubmitting,
  onChange,
  onDescriptionChange,
  onAchievementChange,
  onContractTypeChange,
  onSkillGroupChange,
  onAddSkillGroup,
  onRemoveSkillGroup,
  onSubmit,
}: WorkExperienceFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="max-h-[70vh] space-y-4 overflow-y-auto px-1 pt-4"
    >
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Entreprise *</Label>
          <Input
            name="company"
            value={value.company}
            onChange={onChange}
            required
          />
        </div>
        <div className="space-y-2">
          <Label>Poste *</Label>
          <Input name="role" value={value.role} onChange={onChange} required />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Date de début *</Label>
          <Input
            type="date"
            name="startDate"
            value={value.startDate}
            onChange={onChange}
            required
          />
        </div>
        <div className="space-y-2">
          <Label>Date de fin</Label>
          <Input
            type="date"
            name="endDate"
            value={value.endDate}
            onChange={onChange}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Localisation</Label>
          <Input name="location" value={value.location} onChange={onChange} />
        </div>
        <div className="space-y-2">
          <Label>Type de contrat</Label>
          <Select
            value={value.contractType}
            onValueChange={(contractType) =>
              onContractTypeChange(contractType ?? "")
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Sélectionner..." />
            </SelectTrigger>
            <SelectContent>
              {CONTRACT_TYPES.map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-2">
        <Label>Description</Label>
        <RichTextEditor
          value={value.description}
          onChange={onDescriptionChange}
          placeholder="Contexte, responsabilités et résultats obtenus..."
          toolbarLabel="Mise en forme de la description"
        />
      </div>
      <div className="space-y-2">
        <Label>Réalisation principale</Label>
        <RichTextEditor
          value={value.achievement}
          onChange={onAchievementChange}
          placeholder="Résultats, impact et réalisations clés..."
          toolbarLabel="Mise en forme de la réalisation"
        />
      </div>
      <SkillGroupEditor
        groups={skillGroups}
        categories={categories}
        onCreateCategory={onCreateCategory}
        onChange={onSkillGroupChange}
        onAdd={onAddSkillGroup}
        onRemove={onRemoveSkillGroup}
        label="Compétences développées"
        namesPlaceholder="Compétences (séparées par une virgule)"
        addLabel="Ajouter un groupe de compétences"
      />
      <div className="flex justify-end pt-4">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full sm:w-auto"
        >
          {isSubmitting
            ? "Enregistrement..."
            : isEditing
              ? "Mettre à jour"
              : "Ajouter l'expérience"}
        </Button>
      </div>
    </form>
  )
}
