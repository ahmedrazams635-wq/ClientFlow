
# syntax=docker/dockerfile:1
# Multi-stage build for the ClientFlow Spring Boot backend.
# Not yet built/tested in this environment (no Docker daemon available) - verify with:
#   docker compose build backend

FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build
COPY pom.xml .
RUN mvn -B dependency:go-offline
COPY src ./src
RUN mvn -B clean package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /build/target/clientflow-backend.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
