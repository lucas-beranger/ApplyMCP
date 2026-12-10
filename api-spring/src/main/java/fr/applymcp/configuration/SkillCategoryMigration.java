package fr.applymcp.configuration;

import fr.applymcp.model.Person;
import fr.applymcp.model.Project;
import fr.applymcp.model.Skill;
import fr.applymcp.model.WorkExperience;
import fr.applymcp.repository.PersonRepository;
import fr.applymcp.service.SkillCategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.List;

/** Migrates the historical free-text category field to the category collection. */
@Component
@Order(1)
@RequiredArgsConstructor
public class SkillCategoryMigration implements CommandLineRunner {

    private final PersonRepository personRepository;
    private final SkillCategoryService skillCategoryService;

    @Override
    public void run(String... args) {
        personRepository.findAll().forEach(person -> {
            if (migratePerson(person)) {
                personRepository.save(person);
            }
        });
    }

    private boolean migratePerson(Person person) {
        boolean changed = false;
        if (person.getWorkExperiences() != null) {
            for (WorkExperience workExperience : person.getWorkExperiences()) {
                changed |= migrateSkills(workExperience.getSkills());
            }
        }
        if (person.getProjects() != null) {
            for (Project project : person.getProjects()) {
                changed |= migrateSkills(project.getSkills());
            }
        }
        return changed;
    }

    private boolean migrateSkills(List<Skill> skills) {
        if (skills == null) {
            return false;
        }

        boolean changed = false;
        for (Skill skill : skills) {
            if (skill == null || skill.getCategoryId() != null || skill.getType() == null || skill.getType().isBlank()) {
                continue;
            }
            skill.setCategoryId(skillCategoryService.createCategory(skill.getType()).getId());
            changed = true;
        }
        return changed;
    }
}
