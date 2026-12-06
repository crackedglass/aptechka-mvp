## Purpose

Defines the generated, machine-readable contract for application backend endpoints.

## ADDED Requirements

### Requirement: Machine-readable backend API contract

The backend SHALL maintain a versioned OpenAPI document for all application endpoints under `/api`.

#### Scenario: A client inspects an endpoint

- **WHEN** a client reads the OpenAPI document
- **THEN** the document describes the endpoint's HTTP method, path, request parameters and payload, response payload and statuses, and access requirements

### Requirement: Spring MVC interfaces generated at build time

The Gradle build SHALL generate the Spring MVC interfaces from the OpenAPI document before compiling the backend. Each application controller SHALL implement its generated interface.

#### Scenario: Backend builds from scratch

- **WHEN** the backend compiles from a clean checkout
- **THEN** Gradle generates the interfaces and compiles the controllers against them

#### Scenario: Existing application request uses a generated mapping

- **WHEN** a client calls an existing endpoint
- **THEN** the endpoint retains its route, status, JSON shape, validation and access behavior
