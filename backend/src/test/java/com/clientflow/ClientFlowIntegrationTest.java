package com.clientflow;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * End-to-end smoke test through the full Spring context (H2, profile "test", Flyway off,
 * Hibernate create-drop schema): register -> login -> create a lead -> read the dashboard.
 *
 * NOT EXECUTED in the sandbox this project was generated in: Maven Central is not reachable
 * from that environment, so no dependency could be downloaded and `mvn test` could not run
 * there. Run it with `mvn test` in a normal environment before relying on it. See HANDOFF.md.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ClientFlowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void registerLoginCreateLeadAndReadDashboard() throws Exception {
        String email = "integration-" + System.nanoTime() + "@example.com";
        String registerBody = """
                {"fullName":"Integration Test","email":"%s","password":"supersecret1"}
                """.formatted(email);

        MvcResult registerResult = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType("application/json")
                        .content(registerBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.accessToken").exists())
                .andReturn();

        JsonNode registerJson = objectMapper.readTree(registerResult.getResponse().getContentAsString());
        String token = registerJson.get("accessToken").asText();

        // Unauthenticated calls to a protected endpoint are rejected.
        mockMvc.perform(get("/api/v1/leads"))
                .andExpect(status().isUnauthorized());

        String leadBody = """
                {"name":"Acme Corp","email":"contact@acme.com","status":"NEW","priority":"HIGH"}
                """;

        mockMvc.perform(post("/api/v1/leads")
                        .header("Authorization", "Bearer " + token)
                        .contentType("application/json")
                        .content(leadBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Acme Corp"))
                .andExpect(jsonPath("$.status").value("NEW"));

        mockMvc.perform(get("/api/v1/dashboard/summary")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalLeads").value(1));

        // A second, independently-registered user must not see the first user's leads.
        String otherEmail = "integration-other-" + System.nanoTime() + "@example.com";
        String otherRegisterBody = """
                {"fullName":"Second User","email":"%s","password":"supersecret1"}
                """.formatted(otherEmail);

        MvcResult otherRegisterResult = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType("application/json")
                        .content(otherRegisterBody))
                .andExpect(status().isCreated())
                .andReturn();
        String otherToken = objectMapper.readTree(otherRegisterResult.getResponse().getContentAsString())
                .get("accessToken").asText();

        mockMvc.perform(get("/api/v1/dashboard/summary")
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalLeads").value(0));

        assertThat(token).isNotEqualTo(otherToken);
    }
}
