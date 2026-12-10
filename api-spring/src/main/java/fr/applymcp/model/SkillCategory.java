package fr.applymcp.model;

import lombok.Getter;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.annotation.Transient;

import java.util.List;

@Getter
@Setter
@Document(collection = "skill_categories")
public class SkillCategory {
    @Id
    private String id;

    @Indexed(unique = true)
    private String name;

    @Transient
    private List<SkillCategoryUsage> usages = List.of();

    public int getUsageCount() {
        return usages.stream().mapToInt(usage -> usage.getSkillNames().size()).sum();
    }
}
