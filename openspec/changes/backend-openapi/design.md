## Context

The backend uses Spring Boot 4 and Gradle. MVC controllers define the application routes and use Java records for request and response payloads.

## Goals / Non-Goals

- Document existing routes, payloads, validation, status codes and guest access.
- Generate and compile interface source from the OpenAPI file on every clean build.
- Keep service behavior, request validation and JSON serialization compatible with current clients.

## Decisions

Use OpenAPI 3.0 and the Spring generator from the pinned OpenAPI Generator Gradle plugin. One tag produces one interface. Controllers implement those interfaces and inherit their route and parameter annotations.

Map the interface's schema references to existing records and enums. This preserves domain enum values, Bean Validation and Jackson behavior. The Spring generator adds the current user as a server-side argument supplied by Spring Security. It is independent of the public request schema.

## Risks / Trade-offs

Schema fields and Java records can still drift independently. Existing MVC flow tests verify the request and response behavior. Compile-time checks cover operation signatures.
