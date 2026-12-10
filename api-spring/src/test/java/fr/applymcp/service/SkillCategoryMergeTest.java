package fr.applymcp.service;

import fr.applymcp.model.Person;
import fr.applymcp.model.Project;
import fr.applymcp.model.Skill;
import fr.applymcp.model.WorkExperience;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class SkillCategoryMergeTest {

    @Test
    void reassignsEverySkillAndRemovesDuplicatesCreatedByTheMerge() {
        Person person = personWithSkills(
                List.of(skill("source", "MongoDB"), skill("target", "MongoDB")),
                List.of(skill("source", "PostgreSQL")));

        boolean changed = SkillCategoryMerge.reassignCategory(person, "source", "target");

        assertThat(changed).isTrue();
        assertThat(person.getWorkExperiences().get(0).getSkills())
                .extracting(Skill::getCategoryId, Skill::getName)
                .containsExactly(org.assertj.core.groups.Tuple.tuple("target", "MongoDB"));
        assertThat(person.getProjects().get(0).getSkills())
                .extracting(Skill::getCategoryId, Skill::getName)
                .containsExactly(org.assertj.core.groups.Tuple.tuple("target", "PostgreSQL"));
    }

    @Test
    void leavesAProfileUntouchedWhenTheSourceCategoryIsAbsent() {
        Person person = personWithSkills(List.of(skill("target", "MongoDB")), List.of());

        boolean changed = SkillCategoryMerge.reassignCategory(person, "source", "target");

        assertThat(changed).isFalse();
        assertThat(person.getWorkExperiences().get(0).getSkills().get(0).getCategoryId())
                .isEqualTo("target");
    }

    private static Person personWithSkills(List<Skill> workSkills, List<Skill> projectSkills) {
        WorkExperience experience = new WorkExperience();
        experience.setSkills(workSkills);

        Project project = new Project();
        project.setSkills(projectSkills);

        Person person = new Person();
        person.setWorkExperiences(List.of(experience));
        person.setProjects(List.of(project));
        return person;
    }

    private static Skill skill(String categoryId, String name) {
        Skill skill = new Skill();
        skill.setCategoryId(categoryId);
        skill.setName(name);
        return skill;
    }
}
