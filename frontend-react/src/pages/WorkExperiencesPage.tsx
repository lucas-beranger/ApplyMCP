import { useCallback, useEffect, useState } from "react"
import { useQuery, useMutation } from "@apollo/client/react"
import { useSearchParams } from "react-router-dom"
import {
  ADD_WORK_EXPERIENCE,
  REMOVE_WORK_EXPERIENCE,
  UPDATE_WORK_EXPERIENCE,
  GET_PERSON,
  GET_SKILL_CATEGORIES,
  CREATE_SKILL_CATEGORY,
} from "../graphql"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { SkillBadges } from "@/components/SkillBadges"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  AlertCircle,
  Plus,
  MapPin,
  Calendar,
  Briefcase,
  Pencil,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"
import { type SkillGroup } from "@/components/forms/SkillGroupEditor"
import {
  CollapsibleAchievementContent,
  ExpandableRichTextContent,
} from "@/components/forms/RichTextEditor"
import {
  WorkExperienceForm,
  type WorkExperienceFormData,
} from "@/features/work-experiences/WorkExperienceForm"

interface WorkExperiencesPageProps {
  profileId: string
}

const emptyForm: WorkExperienceFormData = {
  company: "",
  role: "",
  startDate: "",
  endDate: "",
  location: "",
  contractType: "",
  description: "",
  achievement: "",
}

export default function WorkExperiencesPage({
  profileId,
}: WorkExperiencesPageProps) {
  const [searchParams, setSearchParams] = useSearchParams()
  const {
    data,
    loading: queryLoading,
    error: queryError,
  } = useQuery(GET_PERSON, {
    variables: { id: profileId },
  })

  const [addWorkExperience, { loading: addLoading, error: addError }] =
    useMutation(ADD_WORK_EXPERIENCE, {
      refetchQueries: [
        { query: GET_PERSON, variables: { id: profileId } },
        { query: GET_SKILL_CATEGORIES },
      ],
    })

  const [updateWorkExperience, { loading: editLoading, error: editError }] =
    useMutation(UPDATE_WORK_EXPERIENCE, {
      refetchQueries: [
        { query: GET_PERSON, variables: { id: profileId } },
        { query: GET_SKILL_CATEGORIES },
      ],
    })

  const [removeWorkExperience, { error: removeError }] = useMutation(
    REMOVE_WORK_EXPERIENCE,
    {
      refetchQueries: [
        { query: GET_PERSON, variables: { id: profileId } },
        { query: GET_SKILL_CATEGORIES },
      ],
    }
  )

  const workExperiences = data?.getPerson?.workExperiences || []
  const { data: categoriesData } = useQuery(GET_SKILL_CATEGORIES)
  const categories = categoriesData?.skillCategories ?? []
  const [createSkillCategory] = useMutation(CREATE_SKILL_CATEGORY, {
    refetchQueries: [GET_SKILL_CATEGORIES],
  })

  const handleCreateSkillCategory = async (name: string) => {
    const { data: categoryData } = await createSkillCategory({
      variables: { name },
    })
    if (!categoryData?.createSkillCategory) {
      throw new Error("Impossible de créer la catégorie.")
    }
    return categoryData.createSkillCategory
  }

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)

  const [formData, setFormData] = useState<WorkExperienceFormData>(emptyForm)
  const [skillGroups, setSkillGroups] = useState<SkillGroup[]>([
    { categoryId: "", names: "" },
  ])

  const [editIndex, setEditIndex] = useState<number | null>(null)
  const [editFormData, setEditFormData] =
    useState<WorkExperienceFormData>(emptyForm)
  const [editSkillGroups, setEditSkillGroups] = useState<SkillGroup[]>([
    { categoryId: "", names: "" },
  ])

  const parseSkillGroups = (groups: SkillGroup[]) => {
    const skills: { categoryId: string; name: string }[] = []
    groups.forEach((group) => {
      const skillNames = group.names
        .split(",")
        .map((name) => name.trim())
        .filter(Boolean)
      if (!group.categoryId) return
      skillNames.forEach((name) => {
        skills.push({ categoryId: group.categoryId, name })
      })
    })
    return skills
  }

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleEditInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target
    setEditFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleDescriptionChange = (description: string) => {
    setFormData((current) => ({ ...current, description }))
  }

  const handleEditDescriptionChange = (description: string) => {
    setEditFormData((current) => ({ ...current, description }))
  }

  const handleAchievementChange = (achievement: string) => {
    setFormData((current) => ({ ...current, achievement }))
  }

  const handleEditAchievementChange = (achievement: string) => {
    setEditFormData((current) => ({ ...current, achievement }))
  }

  const handleSkillGroupChange = (
    index: number,
    field: keyof SkillGroup,
    value: string
  ) => {
    const newSkillGroups = [...skillGroups]
    newSkillGroups[index][field] = value
    setSkillGroups(newSkillGroups)
  }

  const addSkillGroup = () =>
    setSkillGroups([...skillGroups, { categoryId: "", names: "" }])
  const removeSkillGroup = (index: number) =>
    setSkillGroups(skillGroups.filter((_, i) => i !== index))

  const handleEditSkillGroupChange = (
    index: number,
    field: keyof SkillGroup,
    value: string
  ) => {
    const newSkillGroups = [...editSkillGroups]
    newSkillGroups[index][field] = value
    setEditSkillGroups(newSkillGroups)
  }

  const addEditSkillGroup = () =>
    setEditSkillGroups([...editSkillGroups, { categoryId: "", names: "" }])
  const removeEditSkillGroup = (index: number) =>
    setEditSkillGroups(editSkillGroups.filter((_, i) => i !== index))

  const startEdit = useCallback((index: number) => {
    const e = workExperiences[index] || {}
    setEditIndex(index)
    setEditFormData({
      company: e.company || "",
      role: e.role || "",
      startDate: e.startDate || "",
      endDate: e.endDate || "",
      location: e.location || "",
      contractType: e.contractType || "",
      description: e.description || "",
      achievement: e.achievement || "",
    })

    const groupedSkills = (e.skills || []).reduce(
      (acc: Record<string, string[]>, skill) => {
        const categoryId = skill.category?.id
        if (!categoryId || !skill.name) return acc
        if (!acc[categoryId]) acc[categoryId] = []
        acc[categoryId].push(skill.name)
        return acc
      },
      {}
    )

    const groups = Object.entries(groupedSkills).map(([categoryId, names]) => ({
      categoryId,
      names: (names as any).join(", "),
    }))

    setEditSkillGroups(
      groups.length > 0 ? groups : [{ categoryId: "", names: "" }]
    )
    setIsEditOpen(true)
  }, [workExperiences])

  const closeEdit = useCallback(() => {
    setIsEditOpen(false)
    setEditIndex(null)
    if (searchParams.has("edit")) {
      const nextSearchParams = new URLSearchParams(searchParams)
      nextSearchParams.delete("edit")
      setSearchParams(nextSearchParams, { replace: true })
    }
  }, [searchParams, setSearchParams])

  useEffect(() => {
    const requestedIndexValue = searchParams.get("edit")
    if (requestedIndexValue === null || requestedIndexValue.trim() === "") return

    const requestedIndex = Number(requestedIndexValue)
    if (
      isEditOpen ||
      !Number.isInteger(requestedIndex) ||
      requestedIndex < 0 ||
      requestedIndex >= workExperiences.length
    ) {
      return
    }
    const timeoutId = window.setTimeout(() => startEdit(requestedIndex), 0)
    return () => window.clearTimeout(timeoutId)
  }, [isEditOpen, searchParams, startEdit, workExperiences.length])

  const handleAddExperience = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const experienceInput = {
        ...formData,
        skills: parseSkillGroups(skillGroups),
      }
      await addWorkExperience({
        variables: { profileId, input: experienceInput },
      })
      setFormData(emptyForm)
      setSkillGroups([{ categoryId: "", names: "" }])
      setIsAddOpen(false)
      toast.success("Expérience ajoutée avec succès !")
    } catch (err: any) {
      // Error handled by addError
    }
  }

  const handleUpdateExperience = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editIndex === null) return
    try {
      const experienceInput = {
        ...editFormData,
        skills: parseSkillGroups(editSkillGroups),
      }
      await updateWorkExperience({
        variables: { profileId, index: editIndex, input: experienceInput },
      })
      closeEdit()
      toast.success("Expérience modifiée avec succès !")
    } catch (err: any) {
      // Error handled by editError
    }
  }

  const handleRemoveExperience = async (index: number) => {
    try {
      await removeWorkExperience({
        variables: { profileId, index },
      })
      toast.success("Expérience supprimée avec succès !")
    } catch (err: any) {
      // Error handled by removeError
    }
  }

  if (queryLoading) {
    return (
      <div className="p-6 text-muted-foreground">
        Chargement des expériences...
      </div>
    )
  }

  const error =
    queryError?.message ||
    addError?.message ||
    editError?.message ||
    removeError?.message

  // Formulaire d'expérience réutilisable (rendu JSX pour éviter la duplication)
  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-3xl font-bold">
            <Briefcase className="size-8 text-primary" />
            Mes expériences
          </h1>
          <p className="mt-1 text-muted-foreground">
            Gérez votre parcours professionnel de manière chronologique.
          </p>
        </div>

        {/* Modal d'ajout */}
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger render={<Button className="gap-2" />}>
            <Plus className="size-4" />
            Ajouter une expérience
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Ajouter une expérience</DialogTitle>
            </DialogHeader>
            <WorkExperienceForm
              value={formData}
              skillGroups={skillGroups}
              categories={categories}
              onCreateCategory={handleCreateSkillCategory}
              isEditing={false}
              isSubmitting={addLoading}
              onChange={handleInputChange}
              onDescriptionChange={handleDescriptionChange}
              onAchievementChange={handleAchievementChange}
              onContractTypeChange={(contractType) =>
                setFormData((current) => ({ ...current, contractType }))
              }
              onSkillGroupChange={handleSkillGroupChange}
              onAddSkillGroup={addSkillGroup}
              onRemoveSkillGroup={removeSkillGroup}
              onSubmit={handleAddExperience}
            />
          </DialogContent>
        </Dialog>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="size-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Modal d'édition */}
      <Dialog
        open={isEditOpen}
        onOpenChange={(open) => (open ? setIsEditOpen(true) : closeEdit())}
      >
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Modifier l'expérience</DialogTitle>
          </DialogHeader>
          <WorkExperienceForm
            value={editFormData}
            skillGroups={editSkillGroups}
            categories={categories}
            onCreateCategory={handleCreateSkillCategory}
            isEditing
            isSubmitting={editLoading}
            onChange={handleEditInputChange}
            onDescriptionChange={handleEditDescriptionChange}
            onAchievementChange={handleEditAchievementChange}
            onContractTypeChange={(contractType) =>
              setEditFormData((current) => ({ ...current, contractType }))
            }
            onSkillGroupChange={handleEditSkillGroupChange}
            onAddSkillGroup={addEditSkillGroup}
            onRemoveSkillGroup={removeEditSkillGroup}
            onSubmit={handleUpdateExperience}
          />
        </DialogContent>
      </Dialog>

      {/* Timeline des expériences */}
      {workExperiences.length === 0 ? (
        <div className="rounded-lg border border-dashed bg-muted/30 py-12 text-center">
          <Briefcase className="mx-auto mb-3 size-12 text-muted-foreground/50" />
          <h3 className="text-lg font-medium">Aucune expérience</h3>
          <p className="mt-1 text-muted-foreground">
            Vous n'avez pas encore ajouté d'expérience professionnelle.
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => setIsAddOpen(true)}
          >
            Commencer à remplir
          </Button>
        </div>
      ) : (
        <div className="relative space-y-6 pb-6 before:absolute before:inset-0 before:ml-5 before:h-full before:w-0.5 before:-translate-x-px before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent md:before:mx-auto md:before:translate-x-0">
          {workExperiences.map((exp: any, index: number) => (
            <div
              key={index}
              className="group relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse"
            >
              {/* Timeline marker */}
              <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-4 border-background bg-primary shadow md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                <Briefcase className="size-4 text-primary-foreground" />
              </div>

              {/* Card */}
              <div className="w-[calc(100%-4rem)] rounded-xl border bg-card p-5 shadow-sm transition-all hover:shadow-md md:w-[calc(50%-3rem)]">
                <div className="mb-2 flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-foreground">
                      {exp.role}
                    </h3>
                    <p className="font-medium text-primary">{exp.company}</p>
                  </div>

                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      aria-label={`Modifier l'expérience chez ${exp.company}`}
                      title="Modifier l'expérience"
                      onClick={() => startEdit(index)}
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="hover:text-destructive-foreground text-destructive transition-colors hover:bg-destructive"
                            aria-label={`Supprimer l'expérience chez ${exp.company}`}
                            title="Supprimer l'expérience"
                          />
                        }
                      >
                        <Trash2 className="size-4" />
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Supprimer l'expérience ?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            Cette action est irréversible. L'expérience chez{" "}
                            <strong>{exp.company}</strong> sera définitivement
                            effacée.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Annuler</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleRemoveExperience(index)}
                            className="text-destructive-foreground bg-destructive hover:bg-destructive/90"
                          >
                            Supprimer
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>

                <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5 rounded-md bg-muted px-2 py-1">
                    <Calendar className="size-3.5" />
                    {exp.startDate} - {exp.endDate || "Présent"}
                  </span>
                  {exp.location && (
                    <span className="flex items-center gap-1.5">
                      <MapPin className="size-3.5" /> {exp.location}
                    </span>
                  )}
                  {exp.contractType && (
                    <Badge variant="outline" className="text-xs font-normal">
                      {exp.contractType}
                    </Badge>
                  )}
                </div>

                {exp.description && (
                  <ExpandableRichTextContent
                    id={`experience-description-${index}`}
                    value={exp.description}
                    className="mb-3 text-sm leading-relaxed text-foreground/90"
                  />
                )}

                {exp.achievement && (
                  <div className="mb-4 rounded-lg border border-primary/10 bg-primary/5 p-3">
                    <p className="text-sm font-medium text-primary">
                      Réalisation clé
                    </p>
                    <CollapsibleAchievementContent
                      id={`experience-achievement-${index}`}
                      value={exp.achievement}
                      className="mt-1 text-sm"
                    />
                  </div>
                )}

                {Array.isArray(exp.skills) && exp.skills.length > 0 && (
                  <SkillBadges skills={exp.skills} className="mt-2" />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
