package fr.applymcp.model;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

@Getter
@AllArgsConstructor
public class SkillCategoryUsage {
    private String kind;
    private String title;
    private String detail;
    private int resourceIndex;
    private List<String> skillNames;
}
