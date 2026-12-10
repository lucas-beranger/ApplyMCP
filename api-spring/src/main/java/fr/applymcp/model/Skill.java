package fr.applymcp.model;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class Skill {
    /** Category reference used by all new records. */
    private String categoryId;

    /** Kept temporarily so existing MongoDB documents can be migrated safely. */
    private String type;

    private String name;
}
