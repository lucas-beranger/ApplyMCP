export interface CategoryOption {
  id: string
  name: string
}

/**
 * Resolves the category typed in an autocomplete field.
 * A new category is created when the exact name does not exist yet.
 */
export async function resolveCategoryOnEnter(
  name: string,
  categories: CategoryOption[],
  createCategory: (name: string) => Promise<CategoryOption>
): Promise<CategoryOption | null> {
  const normalizedName = name.trim()
  if (!normalizedName) return null

  const existingCategory = categories.find(
    (category) => category.name === normalizedName
  )
  return existingCategory ?? createCategory(normalizedName)
}
