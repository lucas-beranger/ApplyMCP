import type { ChangeEvent, FormEvent } from "react"

import {
  SkillGroupEditor,
  type SkillGroup,
} from "@/components/forms/SkillGroupEditor"
import { Button } from "@/components/ui/button"
import { RichTextEditor } from "@/components/forms/RichTextEditor"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { SkillCategory } from "@/graphql"

export interface ProjectFormData {
  title: string
  description: string
  year: string
  repositoryUrl: string
  liveDemoUrl: string
}

interface ProjectFormProps {
  value: ProjectFormData
  skillGroups: SkillGroup[]
  categories: SkillCategory[]
  onCreateCategory: (name: string) => Promise<SkillCategory>
  isEditing: boolean
  isSubmitting: boolean
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  onDescriptionChange: (value: string) => void
  onSkillGroupChange: (
    index: number,
    field: keyof SkillGroup,
    value: string
  ) => void
  onAddSkillGroup: () => void
  onRemoveSkillGroup: (index: number) => void
  onSubmit: (event: FormEvent) => void
}

export function ProjectForm({
  value,
  skillGroups,
  categories,
  onCreateCategory,
  isEditing,
  isSubmitting,
  onChange,
  onDescriptionChange,
  onSkillGroupChange,
  onAddSkillGroup,
  onRemoveSkillGroup,
  onSubmit,
}: ProjectFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="max-h-[70vh] space-y-4 overflow-y-auto px-1 pt-4"
    >
      <div className="space-y-2">
        <Label>Titre du projet *</Label>
        <Input name="title" value={value.title} onChange={onChange} required />
      </div>
      <div className="space-y-2">
        <Label>Description</Label>
        <RichTextEditor
          value={value.description}
          onChange={onDescriptionChange}
          placeholder="Décrivez le contexte, votre rôle et les fonctionnalités réalisées..."
        />
      </div>
      <div className="space-y-2">
        <Label>Année</Label>
        <Input
          name="year"
          value={value.year}
          onChange={onChange}
          placeholder="ex: 2024"
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>URL du code (Repository)</Label>
          <Input
            type="url"
            name="repositoryUrl"
            value={value.repositoryUrl}
            onChange={onChange}
            placeholder="https://github.com/..."
          />
        </div>
        <div className="space-y-2">
          <Label>URL de la démo (Live)</Label>
          <Input
            type="url"
            name="liveDemoUrl"
            value={value.liveDemoUrl}
            onChange={onChange}
            placeholder="https://..."
          />
        </div>
      </div>
      <SkillGroupEditor
        groups={skillGroups}
        categories={categories}
        onCreateCategory={onCreateCategory}
        onChange={onSkillGroupChange}
        onAdd={onAddSkillGroup}
        onRemove={onRemoveSkillGroup}
        label="Technologies et Compétences"
        namesPlaceholder="Technos (séparées par une virgule)"
        addLabel="Ajouter un groupe de technologies"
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
              : "Ajouter le projet"}
        </Button>
      </div>
    </form>
  )
}
