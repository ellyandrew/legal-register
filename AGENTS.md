<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Project Development Guidelines

## 1. General Standards
- Use TypeScript throughout the project.
- Avoid `any` unless absolutely necessary.
- Write clean, readable and maintainable code.
- Use reusable components and functions.
- Avoid unnecessary code duplication.
- Use descriptive naming conventions.
- Inspect existing code before introducing new patterns.
- Do not rewrite unrelated files.


## JSX and TSX Formatting Standards

- Never write long JSX elements on a single line.
- Put JSX opening tags on multiple lines when they contain multiple attributes.
- Put each JSX attribute on its own line.
- Put the closing angle bracket on its own line.
- Put children on separate lines.
- Keep JSX readable and consistently indented.
- Apply these rules to buttons, inputs, selects, tables,
  dialogs, cards and other JSX elements.
- Avoid deeply nested JSX where components can improve readability.
- Always follow the project's Prettier configuration.
- Format all modified TSX and JSX files before completing a task.


## 2. Project Architecture
- Follow the existing Next.js App Router architecture.
- Keep pages focused on routing and page composition.
- Separate complex business logic from page components.
- Use reusable components for shared UI.
- Organize feature-specific functionality by module.
- Keep API routes focused on request handling.
- Extract reusable business logic into services where appropriate.
- Keep shared utilities in `src/lib`.

## 3. Next.js Standards
- Follow the installed Next.js version and documentation.
- Do not use deprecated APIs.
- Respect Server Components and Client Components.
- Use `"use client"` only when necessary.
- Follow the project's existing data-fetching conventions.
- Avoid unnecessary client-side fetching.
- Use proper loading, error and not-found handling.

## 4. TypeScript
- Define interfaces and types for API responses.
- Avoid implicit `any`.
- Avoid unnecessary type assertions.
- Reuse existing types where possible.
- Do not duplicate type definitions.

## 5. API Development
- Validate incoming request data.
- Authenticate protected endpoints.
- Verify permissions before performing operations.
- Apply role-based data filtering.
- Handle errors consistently.
- Return appropriate HTTP status codes.
- Never expose passwords, secrets or sensitive information.
- Avoid duplicating API error-handling logic.

## API Route Formatting Rules

When creating or modifying API routes, follow these rules:

1. Keep API route code readable, consistently formatted, and properly indented.
2. Never write an entire API handler, function, conditional, or database query on a single line.
3. Use a maximum line length of 100 characters where reasonably possible. Break longer expressions into multiple lines.
4. Use 2 spaces for indentation.
5. Always use braces for `if`, `else`, `for`, and `while` statements, even when the body contains only one statement.
6. Separate imports, validation, authentication, authorization, business logic, database operations, and responses into clearly defined sections.
7. Use meaningful variable names. Avoid deeply nested ternary expressions and unnecessarily compact code.
8. Format Prisma queries with each major property on its own line, especially `where`, `select`, `include`, `data`, and `orderBy`.
9. Use multiline object literals, arrays, function arguments, and chained method calls whenever they improve readability.
10. Keep API handlers focused. Extract reusable validation, business logic, and helper functions into separate functions when appropriate.
11. Do not sacrifice readability for fewer lines of code. Prefer explicit, maintainable code over compressed implementations.
12. Do not change existing API behavior, permissions, validation, or response structures merely to improve formatting.
13. Before finishing, run Prettier on modified files and ensure the code passes the project's lint and type-check scripts.


## 6. Database and Prisma
- Reuse the existing Prisma client.
- Follow existing Prisma schema conventions.
- Use transactions when multiple database operations must succeed together.
- Avoid unnecessary database queries.
- Handle database errors appropriately.
- Do not modify database schema without explaining the migration implications.

## 7. Authentication and Authorization
- Follow existing authentication patterns.
- Never bypass permission checks.
- Respect role-based and permission restrictions.
- Do not assume users have unrestricted access.
- Apply authorization checks on the server, not only in the UI.

## 8. Frontend and UI
- Build professional enterprise-grade interfaces.
- Use reusable components.
- Maintain consistent spacing, typography and colors.
- Ensure responsive layouts.
- Include loading, empty, error and forbidden states.
- Use skeleton loaders where appropriate.
- Use confirmation dialogs for destructive operations.
- Provide meaningful success and error notifications.
- Avoid unnecessarily large components.

## 9. Code Quality
- Remove unused imports and variables.
- Avoid unnecessary dependencies.
- Keep functions focused.
- Avoid deeply nested conditional logic.
- Use consistent formatting.
- Follow existing ESLint and Prettier configuration.

## 10. Before Completing Tasks
- Review all modified files.
- Check TypeScript errors.
- Run ESLint where configured.
- Run the production build where practical.
- Fix errors introduced by the changes.
- Summarize files created and modified.
- Explain any remaining issues.

## 11. Codex Working Instructions
Before implementing a feature:
1. Inspect the existing implementation.
2. Identify reusable components and utilities.
3. Understand existing database models and relationships.
4. Identify relevant permissions and authorization rules.
5. Propose an implementation plan for complex tasks.

During implementation:
- Follow existing project conventions.
- Do not duplicate existing functionality.
- Do not introduce unnecessary abstractions.
- Do not change unrelated business logic.
- Do not silently change database schemas.

After implementation:
- Verify the implementation.
- Report important architectural decisions.
- List files created, updated and removed.
