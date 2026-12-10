import { useCallback, useEffect, useState } from "react"
import { useQuery, useMutation } from "@apollo/client/react"
import { useSearchParams } from "react-router-dom"
import {
  ADD_PROJECT,
  REMOVE_PROJECT,
  UPDATE_PROJECT,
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
  Globe,
  Code2,
  FolderGit2,
  Pencil,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"
import { type SkillGroup } from "@/components/forms/SkillGroupEditor"
import { ExpandableRichTextContent } from "@/components/forms/RichTextEditor"
import {
  ProjectForm,
  type ProjectFormData,
} from "@/features/projects/ProjectForm"

interface ProjectsPageProps {
  profileId: string
}

const emptyForm: ProjectFormData = {
  title: "",
  description: "",
  year: "",
  repositoryUrl: "",
  liveDemoUrl: "",
}

export default function ProjectsPage({ profileId }: ProjectsPageProps) {
  const [searchParams, setSearchParams] = useSearchParams()
  const {
    data,
    loading: queryLoading,
    error: queryError,
  } = useQuery(GET_PERSON, {
    variables: { id: profileId },
  })

  const [addProject, { loading: addLoading, error: addError }] = useMutation(
    ADD_PROJECT,
    {
      refetchQueries: [
        { query: GET_PERSON, variables: { id: profileId } },
        { query: GET_SKILL_CATEGORIES },
      ],
    }
  )

  const [updateProject, { loading: editLoading, error: editError }] =
    useMutation(UPDATE_PROJECT, {
      refetchQueries: [
        { query: GET_PERSON, variables: { id: profileId } },
        { query: GET_SKILL_CATEGORIES },
      ],
    })

  const [removeProject, { error: removeError }] = useMutation(REMOVE_PROJECT, {
    refetchQueries: [
      { query: GET_PERSON, variables: { id: profileId } },
      { query: GET_SKILL_CATEGORIES },
    ],
  })

  const projects = data?.getPerson?.projects || []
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
  const sortedProjects = projects
    .map((project: any, index: number) => ({ project, index }))
    .sort((a, b) => {
      const aYear = Number.parseInt(a.project.year, 10)
      const bYear = Number.parseInt(b.project.year, 10)
      return (Number.isNaN(bYear) ? -Infinity : bYear) -
        (Number.isNaN(aYear) ? -Infinity : aYear)
    })

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)

  const [formData, setFormData] = useState<ProjectFormData>(emptyForm)
  const [skillGroups, setSkillGroups] = useState<SkillGroup[]>([
    { categoryId: "", names: "" },
  ])

  const [editIndex, setEditIndex] = useState<number | null>(null)
  const [editFormData, setEditFormData] = useState<ProjectFormData>(emptyForm)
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
    setFormData((prev) => ({ ...prev, description }))
  }

  const handleEditDescriptionChange = (description: string) => {
    setEditFormData((prev) => ({ ...prev, description }))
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
    const p = projects[index] || {}
    setEditIndex(index)
    setEditFormData({
      title: p.title || "",
      description: p.description || "",
      year: p.year || "",
      repositoryUrl: p.repositoryUrl || "",
      liveDemoUrl: p.liveDemoUrl || "",
    })

    const groupedSkills = (p.skills || []).reduce(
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
  }, [projects])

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
      requestedIndex >= projects.length
    ) {
      return
    }
    const timeoutId = window.setTimeout(() => startEdit(requestedIndex), 0)
    return () => window.clearTimeout(timeoutId)
  }, [isEditOpen, projects.length, searchParams, startEdit])

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const projectInput = {
        ...formData,
        skills: parseSkillGroups(skillGroups),
      }
      await addProject({
        variables: { profileId, input: projectInput },
      })
      setFormData(emptyForm)
      setSkillGroups([{ categoryId: "", names: "" }])
      setIsAddOpen(false)
      toast.success("Projet ajouté avec succès !")
    } catch (err: any) {
      // Handled by addError
    }
  }

  const handleUpdateProject = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editIndex === null) return
    try {
      const projectInput = {
        ...editFormData,
        skills: parseSkillGroups(editSkillGroups),
      }
      await updateProject({
        variables: { profileId, index: editIndex, input: projectInput },
      })
      closeEdit()
      toast.success("Projet modifié avec succès !")
    } catch (err: any) {
      // Handled by editError
    }
  }

  const handleRemoveProject = async (index: number) => {
    try {
      await removeProject({
        variables: { profileId, index },
      })
      toast.success("Projet supprimé avec succès !")
    } catch (err: any) {
      // Handled by removeError
    }
  }

  if (queryLoading) {
    return (
      <div className="p-6 text-muted-foreground">Chargement des projets...</div>
    )
  }

  const error =
    queryError?.message ||
    addError?.message ||
    editError?.message ||
    removeError?.message

  // Formulaire réutilisable
  return (
    <div className="mx-auto max-w-6xl p-6">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-3xl font-bold">
            <FolderGit2 className="size-8 text-primary" />
            Mon portfolio
          </h1>
          <p className="mt-1 text-muted-foreground">
            Mettez en valeur vos réalisations et projets personnels.
          </p>
        </div>

        {/* Modal d'ajout */}
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger render={<Button className="gap-2" />}>
            <Plus className="size-4" />
            Ajouter un projet
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Ajouter un projet</DialogTitle>
            </DialogHeader>
            <ProjectForm
              value={formData}
              skillGroups={skillGroups}
              categories={categories}
              onCreateCategory={handleCreateSkillCategory}
              isEditing={false}
              isSubmitting={addLoading}
              onChange={handleInputChange}
              onDescriptionChange={handleDescriptionChange}
              onSkillGroupChange={handleSkillGroupChange}
              onAddSkillGroup={addSkillGroup}
              onRemoveSkillGroup={removeSkillGroup}
              onSubmit={handleAddProject}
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
            <DialogTitle>Modifier le projet</DialogTitle>
          </DialogHeader>
          <ProjectForm
            value={editFormData}
            skillGroups={editSkillGroups}
            categories={categories}
            onCreateCategory={handleCreateSkillCategory}
            isEditing
            isSubmitting={editLoading}
            onChange={handleEditInputChange}
            onDescriptionChange={handleEditDescriptionChange}
            onSkillGroupChange={handleEditSkillGroupChange}
            onAddSkillGroup={addEditSkillGroup}
            onRemoveSkillGroup={removeEditSkillGroup}
            onSubmit={handleUpdateProject}
          />
        </DialogContent>
      </Dialog>

      {/* Grille des projets */}
      {projects.length === 0 ? (
        <div className="rounded-lg border border-dashed bg-muted/30 py-12 text-center">
          <FolderGit2 className="mx-auto mb-3 size-12 text-muted-foreground/50" />
          <h3 className="text-lg font-medium">Aucun projet</h3>
          <p className="mt-1 text-muted-foreground">
            Vous n'avez pas encore ajouté de projet à votre portfolio.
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
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {sortedProjects.map(({ project, index }) => {
            return (
              <div
                key={index}
                className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition-all hover:shadow-md"
              >
              {/* Header Card */}
              <div className="relative border-b bg-muted/20 p-5">
                <div className="flex items-start justify-between">
                  <div className="pr-12">
                    <h3 className="mb-1 text-xl leading-tight font-bold text-foreground">
                      {project.title}
                    </h3>
                    {project.year && (
                      <Badge
                        variant="outline"
                        className="bg-background text-xs font-normal"
                      >
                        {project.year}
                      </Badge>
                    )}
                  </div>

                  <div className="absolute top-4 right-4 flex gap-1 rounded-md bg-background/80 p-0.5 shadow-sm backdrop-blur-sm">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-7 h-7 w-7"
                      aria-label={`Modifier le projet ${project.title}`}
                      title="Modifier le projet"
                      onClick={() => startEdit(index)}
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="hover:text-destructive-foreground text-destructive transition-colors hover:bg-destructive"
                            aria-label={`Supprimer le projet ${project.title}`}
                            title="Supprimer le projet"
                          />
                        }
                      >
                        <Trash2 className="size-4" />
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Supprimer ce projet ?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            Cette action est irréversible. Le projet{" "}
                            <strong>{project.title}</strong> sera définitivement
                            effacé.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Annuler</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleRemoveProject(index)}
                            className="text-destructive-foreground bg-destructive hover:bg-destructive/90"
                          >
                            Supprimer
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </div>

              {/* Body Card */}
              <div className="flex flex-1 flex-col p-5">
                {project.description && (
                  <ExpandableRichTextContent
                    id={`project-description-${index}`}
                    value={project.description}
                    className="mb-3 text-sm leading-relaxed text-foreground/90"
                  />
                )}

                {Array.isArray(project.skills) && project.skills.length > 0 && (
                  <SkillBadges
                    skills={project.skills}
                    className="mt-auto mb-5"
                    badgeClassName="px-1.5 py-0 text-[10px]"
                  />
                )}

                {/* Footer Links */}
                {(project.repositoryUrl || project.liveDemoUrl) && (
                  <div className="mt-auto flex gap-2 border-t pt-4">
                    {project.repositoryUrl && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-9 flex-1 text-xs"
                        render={
                          <a
                            href={project.repositoryUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-2"
                          />
                        }
                      >
                        <Code2 className="size-4" />
                        <span>Code</span>
                      </Button>
                    )}
                    {project.liveDemoUrl && (
                      <Button
                        variant="default"
                        size="sm"
                        className="h-9 flex-1 text-xs"
                        render={
                          <a
                            href={project.liveDemoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-2"
                          />
                        }
                      >
                        <Globe className="size-4" />
                        <span>Site Web</span>
                      </Button>
                    )}
                  </div>
                )}
              </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
