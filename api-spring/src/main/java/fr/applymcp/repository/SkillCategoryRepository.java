package fr.applymcp.repository;

import fr.applymcp.model.SkillCategory;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface SkillCategoryRepository extends MongoRepository<SkillCategory, String> {
    Optional<SkillCategory> findByName(String name);
    Optional<SkillCategory> findFirstByNameIgnoreCase(String name);
}
