package fr.applymcp.service;

import fr.applymcp.model.SkillCategory;
import fr.applymcp.model.Skill;
import fr.applymcp.model.SkillCategoryUsage;
import fr.applymcp.model.Person;
import fr.applymcp.repository.PersonRepository;
import fr.applymcp.repository.SkillCategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SkillCategoryService {

    private final SkillCategoryRepository skillCategoryRepository;
    private final PersonRepository personRepository;

    public List<SkillCategory> getCategories() {
        Map<String, List<SkillCategoryUsage>> usagesByCategoryId = getUsagesByCategoryId();

        return skillCategoryRepository.findAll().stream()
                .sorted(Comparator.comparing(SkillCategory::getName, String.CASE_INSENSITIVE_ORDER))
                .peek(category -> category.setUsages(
                        usagesByCategoryId.getOrDefault(category.getId(), List.of())))
                .toList();
    }

    public Optional<SkillCategory> getCategory(String id) {
        if (id == null || id.isBlank()) {
            return Optional.empty();
        }
        return skillCategoryRepository.findById(id);
    }

    public SkillCategory createCategory(String name) {
        String categoryName = validateName(name);
        return skillCategoryRepository.findFirstByNameIgnoreCase(categoryName)
                .orElseGet(() -> saveCategory(categoryName));
    }

    public SkillCategory renameCategory(String id, String name) {
        SkillCategory category = getRequiredCategory(id);
        String categoryName = validateName(name);

        skillCategoryRepository.findFirstByNameIgnoreCase(categoryName)
                .filter(existing -> !existing.getId().equals(category.getId()))
                .ifPresent(existing -> {
                    throw new IllegalArgumentException("Une catégorie portant déjà ce nom existe");
                });

        category.setName(categoryName);
        return skillCategoryRepository.save(category);
    }

    /**
     * Reassigns every skill of the source category before removing it. A merge
     * never leaves references pointing to a deleted category.
     */
    public SkillCategory mergeCategories(String sourceId, String targetId) {
        if (sourceId == null || sourceId.isBlank() || targetId == null || targetId.isBlank()
                || sourceId.equals(targetId)) {
            throw new IllegalArgumentException("Choisissez deux catégories distinctes");
        }

        SkillCategory source = getRequiredCategory(sourceId);
        SkillCategory target = getRequiredCategory(targetId);

        personRepository.findAll().forEach(person -> {
            if (SkillCategoryMerge.reassignCategory(person, source.getId(), target.getId())) {
                personRepository.save(person);
            }
        });
        skillCategoryRepository.delete(source);
        return target;
    }

    public boolean deleteCategory(String id) {
        SkillCategory category = getRequiredCategory(id);

        if (isUsedBySkill(category.getId())) {
            throw new IllegalArgumentException("Cette catégorie est encore utilisée par des compétences");
        }

        skillCategoryRepository.delete(category);
        return true;
    }

    public void validateCategoryReferences(List<Skill> skills) {
        if (skills == null) {
            return;
        }

        for (Skill skill : skills) {
            if (skill == null || skill.getName() == null || skill.getName().isBlank()) {
                continue;
            }
            if (skill.getCategoryId() == null || skill.getCategoryId().isBlank()
                    || !skillCategoryRepository.existsById(skill.getCategoryId())) {
                throw new IllegalArgumentException("A valid skill category is required");
            }
        }
    }

    private SkillCategory saveCategory(String name) {
        SkillCategory category = new SkillCategory();
        category.setName(name);
        return skillCategoryRepository.save(category);
    }

    private boolean isUsedBySkill(String categoryId) {
        return getUsagesByCategoryId().containsKey(categoryId);
    }

    private Map<String, List<SkillCategoryUsage>> getUsagesByCategoryId() {
        Map<String, List<SkillCategoryUsage>> usagesByCategoryId = new LinkedHashMap<>();

        personRepository.findAll().forEach(person -> {
            if (person.getWorkExperiences() != null) {
                for (int index = 0; index < person.getWorkExperiences().size(); index++) {
                    var experience = person.getWorkExperiences().get(index);
                    if (experience == null) continue;
                    addUsage(usagesByCategoryId, "WORK_EXPERIENCE", experience.getRole(),
                            experience.getCompany(), index,
                            experience.getSkills());
                }
            }
            if (person.getProjects() != null) {
                for (int index = 0; index < person.getProjects().size(); index++) {
                    var project = person.getProjects().get(index);
                    if (project == null) continue;
                    addUsage(usagesByCategoryId, "PROJECT", project.getTitle(), project.getYear(),
                            index, project.getSkills());
                }
            }
        });

        return usagesByCategoryId;
    }

    private void addUsage(Map<String, List<SkillCategoryUsage>> usagesByCategoryId, String kind,
                          String title, String detail, int resourceIndex, List<Skill> skills) {
        if (skills == null) return;

        Map<String, List<String>> skillNamesByCategoryId = skills.stream()
                .filter(java.util.Objects::nonNull)
                .filter(skill -> skill.getCategoryId() != null && !skill.getCategoryId().isBlank())
                .filter(skill -> skill.getName() != null && !skill.getName().isBlank())
                .collect(Collectors.groupingBy(Skill::getCategoryId, LinkedHashMap::new,
                        Collectors.mapping(Skill::getName, Collectors.toList())));

        skillNamesByCategoryId.forEach((categoryId, skillNames) -> usagesByCategoryId
                .computeIfAbsent(categoryId, ignored -> new java.util.ArrayList<>())
                .add(new SkillCategoryUsage(kind, title, detail, resourceIndex, skillNames)));
    }

    private SkillCategory getRequiredCategory(String id) {
        return skillCategoryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Catégorie introuvable"));
    }

    private String validateName(String name) {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Category name is required");
        }
        return name.trim().replaceAll("\\s+", " ");
    }
}
