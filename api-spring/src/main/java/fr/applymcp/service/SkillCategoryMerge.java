package fr.applymcp.service;

import fr.applymcp.model.Person;
import fr.applymcp.model.Skill;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** Pure merge operation, deliberately independent of persistence for testing. */
final class SkillCategoryMerge {

    private SkillCategoryMerge() {
    }

    static boolean reassignCategory(Person person, String sourceId, String targetId) {
        boolean changed = false;

        if (person.getWorkExperiences() != null) {
            for (var experience : person.getWorkExperiences()) {
                if (experience == null) continue;
                List<Skill> reassignedSkills = reassignSkills(experience.getSkills(), sourceId, targetId);
                if (reassignedSkills != null) {
                    experience.setSkills(reassignedSkills);
                    changed = true;
                }
            }
        }

        if (person.getProjects() != null) {
            for (var project : person.getProjects()) {
                if (project == null) continue;
                List<Skill> reassignedSkills = reassignSkills(project.getSkills(), sourceId, targetId);
                if (reassignedSkills != null) {
                    project.setSkills(reassignedSkills);
                    changed = true;
                }
            }
        }

        return changed;
    }

    /** Returns null when this resource does not reference the source category. */
    private static List<Skill> reassignSkills(List<Skill> skills, String sourceId, String targetId) {
        if (skills == null || skills.stream().noneMatch(skill ->
                skill != null && sourceId.equals(skill.getCategoryId()))) {
            return null;
        }

        List<Skill> result = new ArrayList<>();
        Set<String> uniqueSkills = new HashSet<>();

        for (Skill skill : skills) {
            if (skill == null) {
                result.add(null);
                continue;
            }
            if (sourceId.equals(skill.getCategoryId())) {
                skill.setCategoryId(targetId);
            }

            String uniqueKey = String.valueOf(skill.getCategoryId()) + "\u0000" + String.valueOf(skill.getName());
            if (uniqueSkills.add(uniqueKey)) {
                result.add(skill);
            }
        }

        return result;
    }
}
