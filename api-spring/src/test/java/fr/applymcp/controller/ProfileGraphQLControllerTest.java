package fr.applymcp.controller;

import graphql.GraphQLError;
import org.junit.jupiter.api.Test;
import org.springframework.graphql.execution.ErrorType;

import static org.assertj.core.api.Assertions.assertThat;

class ProfileGraphQLControllerTest {

    @Test
    void returnsABadRequestForAnInvalidCategoryDeletion() {
        ProfileGraphQLController controller = new ProfileGraphQLController(null, null);

        GraphQLError error = controller.handleInvalidArgument(
                new IllegalArgumentException("Cette catégorie est encore utilisée par des compétences"));

        assertThat(error.getMessage()).isEqualTo("Cette catégorie est encore utilisée par des compétences");
        assertThat(error.getErrorType()).isEqualTo(ErrorType.BAD_REQUEST);
    }
}
