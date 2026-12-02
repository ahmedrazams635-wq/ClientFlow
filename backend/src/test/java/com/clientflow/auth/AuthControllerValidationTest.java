package com.clientflow.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Web-layer-only test for request validation. Security auto-configuration is excluded so the
 * test exercises exactly the {@code @Valid} / Bean Validation behaviour on {@code /register},
 * without needing a full JWT/security context.
 *
 * NOT EXECUTED in the sandbox this project was generated in (no Maven Central access) -
 * run with `mvn test` in a normal environment.
 */
@WebMvcTest(controllers = AuthController.class, excludeAutoConfiguration = SecurityAutoConfiguration.class)
class AuthControllerValidationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private AuthService authService;

    @Test
    void registerRejectsBlankFieldsWithFieldLevelErrors() throws Exception {
        String body = objectMapper.writeValueAsString(new RegisterPayload("", "not-an-email", "short"));

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType("application/json")
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors").isArray());
    }

    private record RegisterPayload(String fullName, String email, String password) {
    }
}
