import { useState } from "react"
import { useMutation, useQuery } from "@apollo/client/react"
import { useNavigate } from "react-router-dom"
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CircleCheck,
  FolderGit2,
  GitMerge,
  Pencil,
  Plus,
  Search,
  Settings2,
  Tags,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import {
  CREATE_SKILL_CATEGORY,
  DELETE_SKILL_CATEGORY,
  GET_SKILL_CATEGORIES,
  MERGE_SKILL_CATEGORIES,
  UPDATE_SKILL_CATEGORY,
  type SkillCategory,
} from "@/graphql"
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
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  categoryMatchesSearch,
  getTechnologyUsages,
  getUsageDestination,
} from "@/lib/category-usage"

export default function SkillCategoriesPage() {
  const navigate = useNavigate()
  const [name, setName] = useState("")
  const [search, setSearch] = useState("")
  const [managedCategory, setManagedCategory] = useState<SkillCategory | null>(null)
  const [editedName, setEditedName] = useState("")
  const [mergeTargetId, setMergeTargetId] = useState("")
  const { data, loading, error } = useQuery(GET_SKILL_CATEGORIES, {
    fetchPolicy: "cache-and-network",
  })
  const [createCategory, { loading: isCreating }] = useMutation(
    CREATE_SKILL_CATEGORY,
    { refetchQueries: [GET_SKILL_CATEGORIES] }
  )
  const [deleteCategory, { loading: isDeleting }] = useMutation(
    DELETE_SKILL_CATEGORY,
    { refetchQueries: [GET_SKILL_CATEGORIES] }
  )
  const [updateCategory, { loading: isUpdating }] = useMutation(
    UPDATE_SKILL_CATEGORY,
    { refetchQueries: [GET_SKILL_CATEGORIES] }
  )
  const [mergeCategories, { loading: isMerging }] = useMutation(
    MERGE_SKILL_CATEGORIES,
    { refetchQueries: [GET_SKILL_CATEGORIES] }
  )

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!name.trim()) return

    try {
      await createCategory({ variables: { name: name.trim() } })
      setName("")
      toast.success("Catégorie ajoutée.")
    } catch (creationError) {
      toast.error(
        creationError instanceof Error
          ? creationError.message
          : "Impossible d'ajouter la catégorie."
      )
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteCategory({ variables: { id } })
      toast.success("Catégorie supprimée.")
    } catch (deletionError) {
      toast.error(
        deletionError instanceof Error
          ? deletionError.message
          : "Impossible de supprimer la catégorie."
      )
    }
  }

  const openManagement = (category: SkillCategory) => {
    setManagedCategory(category)
    setEditedName(category.name)
    setMergeTargetId("")
  }

  const handleRename = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!managedCategory || !editedName.trim()) return

    try {
      await updateCategory({
        variables: { id: managedCategory.id, name: editedName.trim() },
      })
      setManagedCategory(null)
      toast.success("Catégorie renommée.")
    } catch (updateError) {
      toast.error(
        updateError instanceof Error
          ? updateError.message
          : "Impossible de renommer la catégorie."
      )
    }
  }

  const handleMerge = async () => {
    if (!managedCategory || !mergeTargetId) return

    try {
      await mergeCategories({
        variables: { sourceId: managedCategory.id, targetId: mergeTargetId },
      })
      setManagedCategory(null)
      toast.success("Catégories fusionnées et compétences réaffectées.")
    } catch (mergeError) {
      toast.error(
        mergeError instanceof Error
          ? mergeError.message
          : "Impossible de fusionner les catégories."
      )
    }
  }

  const categories = data?.skillCategories ?? []
  const sortByUsage = (
    left: (typeof categories)[number],
    right: (typeof categories)[number]
  ) =>
    right.usageCount - left.usageCount ||
    left.name.localeCompare(right.name, "fr", { sensitivity: "base" })
  const visibleCategories = categories.filter((category) =>
    categoryMatchesSearch(category, search)
  )
  const unusedCategories = visibleCategories
    .filter((category) => category.usageCount === 0)
    .sort(sortByUsage)
  const usedCategories = visibleCategories
    .filter((category) => category.usageCount > 0)
    .sort(sortByUsage)
  const isManaging = isUpdating || isMerging

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Catégories de compétences</h1>
        <p className="text-muted-foreground">
          Gérez les catégories proposées dans les expériences et les projets.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Ajouter une catégorie</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex gap-2">
            <div className="flex-1 space-y-2">
              <Label htmlFor="skill-category-name" className="sr-only">
                Nom de la catégorie
              </Label>
              <Input
                id="skill-category-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ex. Frontend"
              />
            </div>
            <Button type="submit" disabled={isCreating || !name.trim()}>
              <Plus className="size-4" />
              Ajouter
            </Button>
          </form>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-lg">Catégories disponibles</CardTitle>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-9"
              placeholder="Catégorie, technologie ou usage"
              aria-label="Rechercher une catégorie, une technologie ou un usage"
            />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground">Chargement...</p>
          ) : categories.length ? (
            <div className="space-y-6">
              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <CircleCheck className="size-4 text-muted-foreground" />
                  <h2 className="font-medium">Non utilisées ({unusedCategories.length})</h2>
                </div>
                {unusedCategories.length ? (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {unusedCategories.map((category) => (
                      <div
                        key={category.id}
                        className="flex items-center justify-between rounded-xl border border-dashed p-3"
                      >
                        <div>
                          <p className="font-medium">{category.name}</p>
                          <p className="text-sm text-muted-foreground">
                            Pas encore utilisée
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <ManageCategoryButton
                            category={category}
                            onManage={openManagement}
                          />
                          <DeleteCategoryButton
                            categoryName={category.name}
                            categoryId={category.id}
                            disabled={isDeleting}
                            onDelete={handleDelete}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {search
                      ? "Aucune catégorie non utilisée ne correspond à cette recherche."
                      : "Toutes les catégories sont actuellement utilisées."}
                  </p>
                )}
              </section>

              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <Tags className="size-4 text-muted-foreground" />
                  <h2 className="font-medium">Utilisées ({usedCategories.length})</h2>
                </div>
                {usedCategories.length ? (
                  <div className="space-y-3">
                    {usedCategories.map((category) => {
                      const technologyUsages = getTechnologyUsages(category)

                      return (
                        <details
                          key={category.id}
                          className="group rounded-xl border"
                        >
                          <summary className="flex cursor-pointer list-none items-center gap-3 px-3 py-2.5 marker:hidden hover:bg-muted/50 [&::-webkit-details-marker]:hidden">
                            <div className="min-w-0 flex-1">
                              <h3 className="font-medium">{category.name}</h3>
                              <p className="text-xs text-muted-foreground">
                                {category.usageCount} occurrence{category.usageCount > 1 ? "s" : ""} · {technologyUsages.length} technologie{technologyUsages.length > 1 ? "s" : ""}
                              </p>
                            </div>
                            <ManageCategoryButton
                              category={category}
                              onManage={openManagement}
                            />
                          </summary>
                          <div className="space-y-1.5 border-t p-3">
                            {technologyUsages.map(({ technology, usages }) => (
                              <div
                                key={technology}
                                className="space-y-2 rounded-lg bg-muted/50 px-2.5 py-2 text-sm sm:flex sm:items-start sm:gap-3 sm:space-y-0"
                              >
                                <p className="font-medium sm:w-40 sm:shrink-0 sm:truncate">
                                  {technology}
                                </p>
                                <div className="flex min-w-0 flex-wrap gap-1.5">
                                  {usages.map((usage) => (
                                    <Button
                                      key={`${usage.kind}-${usage.resourceIndex}-${usage.title}`}
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      className="h-6 max-w-full gap-1 rounded-full px-2 text-xs font-normal text-muted-foreground"
                                      title={`Ouvrir ${usage.title || "cet élément"}`}
                                      onClick={() => navigate(getUsageDestination(usage))}
                                    >
                                      {usage.kind === "WORK_EXPERIENCE" ? (
                                        <BriefcaseBusiness className="size-3" />
                                      ) : (
                                        <FolderGit2 className="size-3" />
                                      )}
                                      <span className="truncate">
                                        {usage.title || "Sans titre"}
                                        {usage.detail ? ` · ${usage.detail}` : ""}
                                      </span>
                                      <ArrowUpRight className="size-3" />
                                    </Button>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </details>
                      )
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Aucune catégorie utilisée ne correspond à cette recherche.
                  </p>
                )}
              </section>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Tags className="size-4" />
              Aucune catégorie pour le moment.
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(managedCategory)}
        onOpenChange={(open) => !open && setManagedCategory(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Gérer « {managedCategory?.name} »</DialogTitle>
            <DialogDescription>
              Renommez la catégorie ou fusionnez-la avec une autre. La fusion
              réaffecte toutes les compétences avant de supprimer la catégorie source.
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-3" onSubmit={handleRename}>
            <Label htmlFor="renamed-category">Nom de la catégorie</Label>
            <div className="flex gap-2">
              <Input
                id="renamed-category"
                value={editedName}
                onChange={(event) => setEditedName(event.target.value)}
              />
              <Button
                type="submit"
                disabled={isManaging || !editedName.trim()}
              >
                <Pencil className="size-4" />
                Renommer
              </Button>
            </div>
          </form>

          <div className="space-y-3 border-t pt-4">
            <div>
              <p className="font-medium">Fusionner cette catégorie</p>
              <p className="text-sm text-muted-foreground">
                Les compétences de « {managedCategory?.name} » seront rattachées à la cible.
              </p>
            </div>
            <Select
              value={mergeTargetId}
              onValueChange={(value) => setMergeTargetId(value ?? "")}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choisir la catégorie cible" />
              </SelectTrigger>
              <SelectContent>
                {categories
                  .filter((category) => category.id !== managedCategory?.id)
                  .sort((left, right) =>
                    left.name.localeCompare(right.name, "fr", {
                      sensitivity: "base",
                    })
                  )
                  .map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            <AlertDialog>
              <AlertDialogTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    disabled={isManaging || !mergeTargetId}
                  />
                }
              >
                <GitMerge className="size-4" />
                Fusionner dans la catégorie sélectionnée
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Fusionner les catégories ?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Toutes les compétences de « {managedCategory?.name} » seront déplacées vers la catégorie sélectionnée. La catégorie source sera ensuite supprimée.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction
                    disabled={isManaging}
                    onClick={handleMerge}
                  >
                    Fusionner
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function ManageCategoryButton({
  category,
  onManage,
}: {
  category: SkillCategory
  onManage: (category: SkillCategory) => void
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      className="size-8 text-muted-foreground"
      aria-label={`Gérer la catégorie ${category.name}`}
      title={`Gérer ${category.name}`}
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
        onManage(category)
      }}
    >
      <Settings2 className="size-4" />
    </Button>
  )
}

function DeleteCategoryButton({
  categoryId,
  categoryName,
  disabled,
  onDelete,
}: {
  categoryId: string
  categoryName: string
  disabled: boolean
  onDelete: (id: string) => Promise<void>
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="size-8 text-muted-foreground hover:bg-destructive hover:text-destructive-foreground"
            aria-label={`Supprimer la catégorie ${categoryName}`}
          />
        }
      >
        <Trash2 className="size-4" />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Supprimer cette catégorie ?</AlertDialogTitle>
          <AlertDialogDescription>
            La catégorie « {categoryName} » n'est liée à aucune compétence et sera définitivement supprimée.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Annuler</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={disabled}
            onClick={() => onDelete(categoryId)}
          >
            Supprimer
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
