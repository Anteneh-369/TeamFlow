# TeamFlow Project Plan

> **Status:** Approved source of truth, with the three requested corrections incorporated. Implementation has not begun.
>
> **Repository evidence:** Antigravity’s read-only inspection report for `C:\Users\Administrator\TeamFlow\TeamFlow`.
>
> **Runtime status:** Build, typecheck, tests, database connectivity, migrations, and Stripe behavior have **not** been verified as passing.
>
> **Project boundary:** TeamFlow only. AgentLab remains a separate experimental project.

## 0. Repository evidence and protected baseline

The inspection report established the following repository baseline:

- Next.js `15.6.0-canary.59`, React 19, TypeScript, Tailwind CSS v4, and pnpm.
- PostgreSQL with Drizzle ORM.
- Existing JWT authentication, team memberships, invitations, activity logs, and Stripe billing.
- Existing tables: `users`, `teams`, `team_members`, `invitations`, and `activity_logs`.
- No project, issue, board, or comment data models.
- No project/task/board API routes or server actions.
- The current data-access layer appears to retrieve a singular team.
- No automated test framework, test scripts, lint script, or typecheck script currently exists.

The report recorded branch `main` at commit `6e33e58`, with the following protected working-tree changes:

- `app/(dashboard)/dashboard/layout.tsx`
- `app/(dashboard)/dashboard/page.tsx`
- `app/(login)/actions.ts`
- `app/api/user/route.ts`
- `lib/db/queries.ts`
- `lib/payments/stripe.ts`
- `tsconfig.json`

Reported untracked paths:

- `.brud/`
- `pnpm-workspace.yaml`

These changes must be preserved. The existing working tree does **not** need to be clean. Agents must not reset, clean, checkout over, stash, or overwrite the modified or untracked files.

Before any edit, the current state and diff must be verified again. Any safety checkpoint requires explicit approval.

The report did not read `.env` or credential values. That restriction remains in force.

Two additional constraints apply:

- Test tooling is not required during Phase 0.
- Existing workspace data and authorization must be verified before implementing the proposed role matrix.

---

## 1. Product vision and objectives

TeamFlow is a focused, modern issue-management SaaS for small software development and product teams.

It should be:

- Simple to use.
- Professional in appearance and workflow.
- Secure and workspace-isolated.
- Maintainable and testable.
- Scalable without requiring an enterprise-level feature set.

### Objectives

1. Provide a clear project and issue-management workflow.
2. Support multiple independent workspaces per user.
3. Prevent cross-workspace data access and IDOR vulnerabilities.
4. Preserve useful existing Next.js, Drizzle, PostgreSQL, authentication, and Stripe functionality.
5. Develop the frontend with mock data before connecting the backend.
6. Integrate the backend only after the workspace and data-access design has been verified.
7. Avoid unnecessary dependencies, abstractions, and premature features.

### Target users

- Small software development and product teams.
- Workspace owners and admins responsible for membership and settings.
- Team members responsible for creating, assigning, prioritizing, and completing issues.

TeamFlow is not intended to be a complete Jira replacement or an enterprise workflow platform in the MVP.

---

## 2. MVP features and explicit exclusions

### MVP features

- User authentication and account settings.
- Multiple workspaces per user.
- Workspace creation, switching, and membership management.
- Workspace roles: Owner, Admin, and Member.
- Projects: create, view, edit, and archive.
- Issues:
  - Title
  - Description
  - Status
  - Priority
  - Assignee
  - Due date
  - Create, view, edit, and delete with confirmation
- Backlog, list, and board views.
- Status changes through accessible controls; drag-and-drop is excluded from the MVP.
- Basic issue search and filtering.
- Workspace-scoped activity timeline.
- Existing Stripe implementation preserved for now.

### Explicit exclusions and deferrals

- Nested teams and organizations.
- Comments and discussions.
- Attachments.
- Sprints or cycles.
- Subtasks and dependencies.
- Custom workflows and custom statuses.
- Automation.
- New third-party integrations beyond the existing authentication and Stripe functionality.
- Time tracking.
- Advanced reporting and analytics.
- Drag-and-drop and manual issue ordering.
- Rich-text editing.
- Real-time collaboration.
- Private projects and project-level permissions.
- Billing model changes until the core MVP is complete.
- Framework or stack replacement without separate technical justification and approval.

---

## 3. User roles and permissions

Workspace roles are stored through the existing membership model, logically represented by `team_members`. The global `users.role` value must not be used as a substitute for workspace authorization.

**Verification gate:** The matrix below is the target permission model. Before implementing it, verify the existing workspace records, memberships, role values, and current server-side authorization behavior using approved read-only or test access. If the actual data or authorization behavior differs from the target model, document the difference and obtain approval for any mapping or migration before implementing the matrix.

| Capability | Owner | Admin | Member |
|---|---:|---:|---:|
| View workspace projects, issues, and activity | Yes | Yes | Yes |
| Create projects | Yes | Yes | Yes |
| Edit or archive projects | Yes | Yes | No |
| Create and edit issues | Yes | Yes | Yes |
| Change issue status, priority, assignee, and due date | Yes | Yes | Yes |
| Delete issues | Yes | Yes | No |
| Manage members and invitations | Yes | Yes | No |
| Manage workspace settings | Yes | Yes | No |
| Perform existing billing actions | Yes | No | No |
| Delete workspace or transfer ownership | Yes | No | No |

Additional rules:

- Admins cannot assign the Owner role, transfer ownership, delete the workspace, or change billing.
- Members can edit workspace issues but cannot manage workspace administration.
- There are no private issues or project-level permissions in the MVP.
- Every protected operation must perform server-side authentication, membership verification, and role authorization.
- UI visibility checks are convenience only and are not authorization.
- The default model is one Owner per workspace. Ownership transfer and multiple-owner behavior are deferred unless existing data requires a reviewed migration.

---

## 4. Main user workflows

### 4.1 Authentication and workspace selection

1. User signs in or creates an account.
2. The application loads all workspaces for which the user has a membership.
3. The user selects or switches to a workspace.
4. Workspace-scoped pages load only after membership is verified.

### 4.2 Workspace membership

1. An Owner or Admin invites a user to a workspace.
2. The invitation is associated with that workspace, email address, and role.
3. The invited user accepts the invitation.
4. A workspace membership is created.
5. The user can switch to the new workspace without gaining access to other workspaces.

Invitation email delivery is unresolved and must be addressed before public invitation rollout.

### 4.3 Project and issue lifecycle

1. A user creates a project in the active workspace.
2. A user creates an issue in that project.
3. The issue initially appears in the backlog.
4. The user assigns a status, priority, assignee, and due date.
5. The user moves the issue through the board using status controls.
6. List and board views reflect the same underlying issue state.
7. Workspace activity records the relevant changes.

### 4.4 Search and filtering

A user can search issues and filter them by relevant workspace-scoped criteria such as status, priority, assignee, and project. Filtering must never expose issues from another workspace.

### 4.5 Permissions and isolation

A user attempts to access another workspace through a modified URL, request identifier, or action payload. The server rejects the operation because workspace membership or authorization is invalid.

---

## 5. Application architecture

### Foundation

Preserve and improve the existing:

- Next.js App Router.
- React Server Components for initial data reads.
- Client Components for interaction.
- TypeScript.
- Tailwind CSS v4.
- Drizzle ORM and PostgreSQL.
- Zod validation.
- Existing Server Actions, Route Handlers, and SWR usage where useful.

Use the repository’s existing root `app/`, `components/`, and `lib/` structure. Do not introduce AgentLab’s `src/` architecture into TeamFlow.

### Recommended workspace routing

Use workspace-scoped routes so the active workspace is explicit, for example:

- `/workspaces/[workspaceId]/` — workspace overview
- `/workspaces/[workspaceId]/projects`
- `/workspaces/[workspaceId]/issues` — list and backlog
- `/workspaces/[workspaceId]/board`
- `/workspaces/[workspaceId]/activity`
- `/workspaces/[workspaceId]/settings/members`

Existing authentication, pricing, and account routes should be preserved or redirected deliberately during the frontend phase. Existing dashboard changes must be reviewed rather than discarded.

### Data flow

- Initial reads:  
  `Server Component → workspace-scoped query → Drizzle/PostgreSQL`
- Mutations:  
  `Client interaction → Server Action → Zod validation → workspace authorization → database transaction → revalidation`
- Frontend mock phase:  
  `UI → mock data-access boundary → in-memory/mock data`
- Later integration:  
  `UI → same boundary → Drizzle-backed queries and Server Actions`

Use one narrow project/issue data-access boundary for the mock-to-backend transition. Do not build a generic repository framework.

No separate backend service or real-time infrastructure is required for the MVP.

---

## 6. Database entities and relationships

### Existing entities

- **`users`**  
  Global account identity and account settings. Not a workspace authorization source by itself.

- **`teams`**  
  Physical table presented as a Workspace in the product. Retain this table for the MVP.

- **`team_members`**  
  Physical table representing workspace membership, user, and workspace role. Retain this table for the MVP.

- **`invitations`**  
  Must be scoped to a workspace, email address, role, token/status, and expiry information as required by the existing schema.

- **`activity_logs`**  
  Must be scoped to a workspace and actor. Workspace activity queries must not rely only on `userId`.

### New entities

#### `projects`

- `id`
- `workspace_id`
- `name`
- `description`
- `created_by`
- `created_at`
- `updated_at`
- `archived_at`

#### `issues`

- `id`
- `workspace_id`
- `project_id`
- `title`
- `description`
- `status`
- `priority`
- `assignee_id`
- `due_date`
- `created_by`
- `created_at`
- `updated_at`
- `deleted_at`, if soft deletion is adopted

Fixed MVP status values:

- `backlog`
- `todo`
- `in_progress`
- `in_review`
- `done`

Fixed MVP priority values:

- `low`
- `medium`
- `high`
- `urgent`

### Required relationships and constraints

- Each workspace membership must be unique for its workspace and user.
- `projects.workspace_id` must reference the existing workspace/team record.
- `issues.workspace_id` must reference the same workspace.
- `issues.project_id` must reference a project in that same workspace.
- A composite workspace/project constraint should prevent cross-workspace project assignment.
- An issue assignee must be a member of the issue’s workspace.
- Workspace and project identifiers must not be changed accidentally through issue updates.
- Physical ID types must be compatible with the existing schema; do not introduce mixed or incompatible foreign-key types.

### Required indexes

At minimum, evaluate and add appropriate indexes for:

- Workspace membership lookup by user.
- Projects by workspace.
- Issues by workspace, project, and status.
- Issues by workspace and assignee.
- Issues by workspace and due date.
- Workspace-scoped activity by workspace and creation time.

Exact physical names, ID types, role values, and constraints must be confirmed from `lib/db/schema.ts` during the backend phase.

---

## 7. Frontend development plan

### Phase objective

Build the complete MVP frontend against mock data before connecting the backend.

### Work items

1. Review and preserve the existing uncommitted dashboard changes.
2. Establish the workspace shell, navigation, workspace switcher, and workspace-scoped routes.
3. Create a narrow mock data-access boundary for projects, issues, and activity.
4. Add realistic mock workspaces, memberships, projects, issues, and activity.
5. Build project list, create/edit, and archive interactions.
6. Build issue list, backlog, board, and issue form interactions.
7. Implement status controls without drag-and-drop.
8. Implement basic search and filtering.
9. Build the workspace activity timeline.
10. Reuse existing UI primitives and avoid adding a UI component library.
11. Add responsive layouts and accessible keyboard/focus behavior.
12. Introduce appropriate unit and component test tooling in this phase.
13. Add component and selector tests.

### Frontend acceptance criteria

- All agreed MVP screens render using mock data.
- Project and issue interactions work in memory.
- No backend writes occur during the mock phase.
- Status, priority, assignee, and due-date controls are usable.
- Board and list views use the same issue state.
- Search and filters return only mock workspace data.
- Typechecking, linting, tests, and production build pass once their corresponding scripts and tooling have been introduced.
- Manual responsive and accessibility checks pass.

---

## 8. Backend development plan

### 8.1 Verify the actual backend

Before schema changes:

- Confirm the actual Drizzle schema, relationships, role values, and migration state.
- Confirm the database connection and transaction architecture.
- Determine whether the existing membership model can represent multiple workspaces per user.
- Verify existing workspace data and current authorization behavior before implementing the proposed role matrix.
- Do not read or expose `.env` values.
- Do not assume the database is running or migrations have been applied.

### 8.2 Workspace data access

Replace singular-team access for workspace features with operations that:

- List all workspaces for the authenticated user.
- Load a workspace only after membership verification.
- Scope projects, issues, invitations, and activity by workspace.
- Preserve existing team-related functionality during migration where required.

### 8.3 Authorization

Introduce workspace-aware authorization helpers for new functionality.

Each protected operation must verify:

1. Authenticated user.
2. Workspace membership.
3. Required workspace role.
4. Workspace ownership of the requested project or issue.

The proposed role matrix must not be implemented until the verification gate in Sections 3 and 8.1 has been satisfied.

### 8.4 Database changes

During an approved backend phase:

- Add project and issue entities.
- Add required workspace relationships, constraints, and indexes.
- Scope invitations and activity to workspaces.
- Preserve existing `teams` and `team_members` tables.
- Test migrations against a test database copy before applying them elsewhere.

### 8.5 Server operations

Implement project and issue mutations using:

- Server Actions or other existing backend patterns.
- Zod input validation.
- Workspace-scoped authorization.
- Transactions where multiple writes must succeed or fail together.
- Activity recording in the same transaction where appropriate.
- Cache revalidation after successful mutations.

### 8.6 Authentication hardening

Address known issues before exposing new workspace mutations, including:

- Filtering soft-deleted users during sign-in.
- Handling missing users during sign-out.
- Avoiding orphaned user creation when invitation validation fails.
- Ensuring session cookies are secure in production and usable in local development.

### 8.7 Database-level isolation evaluation

Evaluate RLS only after inspecting the actual connection, pooling, transaction, and database-role architecture.

Do not blindly introduce RLS. The backend phase must produce one of these approved outcomes:

- A tested RLS design compatible with the connection architecture.
- A documented alternative using strict workspace-scoped queries, database constraints, transactions, and integration tests.

Before production multi-workspace launch, workspace isolation must have database-enforced protection or an explicitly approved equivalent.

### 8.8 Stripe

Preserve the existing Stripe implementation for now.

Only security or reliability fixes necessary to avoid regressions should be included. Billing model changes remain deferred until after the core MVP.

---

## 9. Integration plan

1. Complete and verify the mock frontend.
2. Complete the workspace and database foundation.
3. Verify existing workspace data and authorization before implementing the target role matrix.
4. Implement backend project and issue operations.
5. Replace the mock implementation behind the existing data-access boundary.
6. Integrate workspace switching, membership management, and activity.
7. Run end-to-end workflows against a test database.
8. Run cross-workspace and IDOR tests.
9. Run authentication and existing Stripe regression checks.
10. Verify persistence after reload and navigation.
11. Complete production-readiness checks.

Billing model changes and framework upgrades remain separate, explicitly approved activities after the core MVP.

---

## 10. Security and testing requirements

### Security requirements

- Prevent cross-workspace reads, updates, and deletes.
- Prevent IDOR through project, issue, membership, invitation, and activity identifiers.
- Enforce authorization on the server for every protected operation.
- Validate all mutation input with Zod.
- Keep secrets out of source control and never expose `.env` values.
- Preserve secure session-cookie behavior.
- Verify Stripe webhook signatures and avoid duplicate subscription processing.
- Use test databases for integration testing.
- Require backup and rollback procedures for database migrations.
- Do not run destructive commands without explicit approval.

### Phase-specific test tooling

Test tooling is introduced when it is needed; it is not a Phase 0 requirement.

- **Phase 0:** No test tooling is required, and no test suite is required to pass. Phase 0 focuses on preserving and documenting the existing repository state.
- **Phase 1:** Introduce Vitest with React Testing Library for unit and component tests.
- **Phases 2–3:** Add database integration tests using a test PostgreSQL database and the approved test runner.
- **Phase 4:** Introduce Playwright for end-to-end tests if it is not already present and approved.

Any new test dependency requires task-level approval.

### Target verification commands

Once the corresponding scripts and tooling exist:

```text
pnpm typecheck
pnpm lint
pnpm test
pnpm test:e2e
pnpm build
```

Required coverage:

- Validation and pure business logic.
- Workspace authorization and role rules.
- Database constraints and workspace isolation.
- Project and issue operations.
- Search, filtering, board, list, and backlog behavior.
- Activity scoping.
- Cross-workspace IDOR attempts.
- Authentication and account settings regression.
- Existing Stripe regression.
- Critical end-to-end user workflows.

Accessibility requirements:

- Keyboard-operable navigation, forms, dialogs, and status controls.
- Visible focus states.
- Labelled controls and correctly associated validation errors.
- Dialog focus management and Escape handling.
- Status and priority communicated with text as well as color.
- Responsive layouts without horizontal overflow.
- Manual accessibility verification in addition to automated tests.

### Code quality and deployment standards

- Strict TypeScript.
- Consistent ESLint rules.
- Small, reviewable changes.
- No unapproved dependencies.
- CI running typecheck, lint, tests, and build once the corresponding tooling exists.
- Preview deployment before production.
- Production smoke tests for authentication, workspace isolation, and existing billing behavior.
- Deployment provider remains an unresolved later decision.

---

## 11. Phased roadmap with deliverables and acceptance criteria

No phase advances until its applicable acceptance criteria pass. A failed gate stops the affected work.

| Phase | Deliverable | Acceptance criteria |
|---|---|---|
| **0. Repository preservation and evidence** | Protected inventory of modified and untracked files; read-only repository, workspace-data, and authorization evidence; known limitations. | Existing modified and untracked files are preserved and documented. A clean working tree is **not** required. No test tooling or passing test suite is required. Existing workspace data and authorization are inspected where safely possible; unverified items are recorded and block later role-matrix implementation. |
| **1. Frontend mock MVP** | Workspace shell, routes, mock data boundary, project/issue screens, views, search, filters, activity UI, and appropriate unit/component tooling. | All MVP screens work with mock data; no backend writes occur; applicable typecheck, lint, unit/component tests, and build pass; responsive and accessibility checks pass. |
| **2. Workspace and database foundation** | Multiple-workspace queries, workspace authorization foundation, project/issue schema, constraints, indexes, and tested migrations. | Existing workspace data and authorization are verified before role-matrix implementation; existing data is preserved on a test copy; multiple workspaces load correctly; isolation tests pass; RLS or alternative decision is documented. |
| **3. Backend project and issue operations** | Validated server operations for projects, issues, memberships, and activity. | Role and validation tests pass; mutations persist correctly; activity is workspace-scoped; integration tests pass. |
| **4. Full MVP integration** | Mock-to-backend integration, end-to-end tooling where needed, and end-to-end verification. | All core workflows pass end to end; data persists after reload; cross-workspace access is blocked; authentication and Stripe regression checks pass; production build passes. |
| **5. Production readiness** | CI, preview deployment, security review, backup/rollback procedures, and launch checklist. | CI is green; preview smoke tests pass; secrets and migration procedures are verified; no unresolved critical security findings remain. |

Billing changes, framework upgrades, drag-and-drop, and future features remain outside these phases unless separately approved.

---

## 12. Agent workflow and rules for Antigravity and OpenCode

### Source of truth

This approved plan, together with any later approved Markdown documentation stored in the TeamFlow repository, is the source of truth. Each implementation task must reference the relevant approved document and Git commit.

### Agent rules

1. Inspect the actual repository and current diff before starting a task.
2. Preserve all existing modified and untracked files; a clean working tree is not required.
3. Keep AgentLab completely separate.
4. Do not read or expose `.env` values or credentials.
5. Do not modify application code, schema, dependencies, or configuration outside the approved task.
6. Do not run migrations, destructive commands, or deployments without explicit approval.
7. Do not upgrade the framework or replace the existing stack without separate justification and approval.
8. Do not change the billing model during the core MVP.
9. Do not implement the proposed role matrix before verifying existing workspace data and authorization.
10. Introduce test tooling in the appropriate phase; do not require it during Phase 0.
11. Run the verification commands applicable to the current phase and report actual results.
12. Never claim that unrun tests, builds, migrations, or runtime checks passed.
13. Use one writing agent at a time; another agent may review read-only.
14. Require human review before merging, migrating, or deploying.
15. Stop work when applicable acceptance criteria fail.

### Task handoff format

Each agent task should include:

- Objective and approved scope.
- Relevant documentation and repository paths.
- Explicit files or modules permitted to change.
- Acceptance criteria.
- Required verification commands.
- Forbidden actions.
- Required handoff report, including tests run, results, and unresolved items.

### Optional agent comparison

If Antigravity and OpenCode are compared later, both must use:

- Identical requirements.
- The same clean Git starting point for the comparison.
- Independent implementations.
- The same acceptance criteria and verification commands.

This comparison requirement does not require TeamFlow’s existing working tree to be clean before Phase 0. Any comparison baseline must preserve the existing changes through an explicitly approved method.

### Deferred and unresolved items

- Exact physical ID types, role values, and migration details.
- Existing workspace data and authorization differences requiring mapping or migration.
- Database connection/transaction architecture and the final RLS or alternative isolation decision.
- Invitation email provider.
- Deployment provider.
- Billing changes after the core MVP.
- Framework upgrade after separate technical justification and approval.
- Drag-and-drop, manual ordering, and other future features.

## Document control

- **Status:** Approved source of truth with the three requested corrections incorporated.
- **Correction 1:** Phase 0 preserves and documents modified and untracked files without requiring a clean working tree.
- **Correction 2:** Test tooling is introduced in the appropriate development phase and is not required to pass during Phase 0.
- **Correction 3:** Existing workspace data and authorization must be verified before implementing the proposed role matrix.
- **Implementation status:** Not started and paused pending a separate implementation task.
