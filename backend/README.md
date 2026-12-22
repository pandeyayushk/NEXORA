# NEXORA Backend

Express 5 API for NEXORA workspaces, membership, and tasks. The API uses MongoDB through Mongoose and authenticates users with JWTs stored in HTTP-only cookies.

## Prerequisites and setup

- Node.js 20 or newer
- npm
- MongoDB Atlas or another MongoDB replica set deployment (multi-document transactions require replica set support)

From this directory:

```sh
npm install
```

Create a local `.env` file. `.env` is ignored by Git. Example values:

```dotenv
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/<database>?retryWrites=true&w=majority
JWT_SECRET=replace-with-a-long-random-secret
JWT_ACCESS_EXPIRES_IN=15m
CLIENT_ORIGINS=http://localhost:5173
COOKIE_SAME_SITE=lax
```

`MONGODB_URI` and `JWT_SECRET` are required. `PORT`, `JWT_ACCESS_EXPIRES_IN`, `CLIENT_ORIGINS`, and `COOKIE_SAME_SITE` have defaults. `CLIENT_ORIGINS` accepts a comma-separated allowlist of full browser origins. Use `COOKIE_SAME_SITE=none` only with `NODE_ENV=production`; browsers require secure cookies for this setting.

## Start and test

```sh
npm run dev
npm start
npm test
npm run test:unit
npm run test:integration
```

The root health check is `GET /`. Unit tests use mocked Mongoose model methods. Integration tests use the real Express application, HTTP requests, Mongoose, and a disposable single-node MongoDB replica set created by `mongodb-memory-server`; they never read the development database URI. The first integration run may download a MongoDB binary, so the test environment needs outbound access or a pre-cached binary. `npm test` runs both suites.

## Authentication

Register and log in with email and password. Both endpoints set a JWT in the `token` HTTP-only cookie. The cookie lifetime is derived from `JWT_ACCESS_EXPIRES_IN` and matches the JWT lifetime. Cookies use `Secure` in production and the configured `COOKIE_SAME_SITE` value. For browser requests, configure the frontend to send credentials and add its origin to `CLIENT_ORIGINS`.

Protected endpoints read the cookie and return `401` when it is missing, invalid, or expired. `GET /api/auth/me` returns the authenticated user without the password. Logout clears the cookie.

## API endpoints

All request and response bodies use JSON. IDs in path examples are MongoDB ObjectIds. Protected endpoints require the `token` cookie unless marked public.

### Authentication

| Method and path | Access | Request body |
| --- | --- | --- |
| `POST /api/auth/register` | Public | `{"name":"Asha","email":"asha@example.com","password":"password123"}` |
| `POST /api/auth/login` | Public | `{"email":"asha@example.com","password":"password123"}` |
| `GET /api/auth/me` | Authenticated | None |
| `POST /api/auth/logout` | Public | None |

Registration returns `201`; duplicate email returns `409`. Login returns `200`; invalid credentials return `401`.

### Workspaces

| Method and path | Access | Request body |
| --- | --- | --- |
| `POST /api/workspaces` | Authenticated; creator becomes owner | `{"name":"Project Alpha","description":"Project description"}` |
| `GET /api/workspaces` | Authenticated; lists the caller’s memberships | None |
| `GET /api/workspaces/:workspaceId` | Workspace member | None |
| `PATCH /api/workspaces/:workspaceId` | Workspace owner | `{"name":"Renamed project","description":"Updated description"}` (either field may be sent) |
| `DELETE /api/workspaces/:workspaceId` | Workspace owner | None |

Workspace deletion transactionally deletes its membership and task records. Detail and update responses include the caller’s membership role.

### Membership

| Method and path | Access | Request body |
| --- | --- | --- |
| `GET /api/workspaces/:workspaceId/members` | Workspace member | None |
| `POST /api/workspaces/:workspaceId/members` | Workspace owner | `{"email":"member@example.com"}` |
| `PATCH /api/workspaces/:workspaceId/members/:memberId` | Workspace owner | `{"role":"MEMBER"}` or `{"role":"OWNER"}` |
| `DELETE /api/workspaces/:workspaceId/members/:memberId` | Workspace owner | None |

Only existing registered users can be added, and a user can have only one membership per workspace. Owners can promote or demote members and remove memberships. The last owner cannot be demoted or removed. Membership responses include the membership ID, user ID, name, email, role, and membership creation time.

`Workspace.owner` records one primary owner, while Membership records which users have the `OWNER` role and its workspace privileges. A workspace can have multiple owners. Promoting a member to `OWNER` makes that user the primary owner; demoting or removing the primary owner assigns the primary-owner reference to another remaining owner. The primary-owner reference does not grant extra authorization. Removing a member also clears that user's task assignments in the same transaction.

### Tasks

| Method and path | Access | Request body or query |
| --- | --- | --- |
| `POST /api/workspaces/:workspaceId/tasks` | Workspace member | `{"title":"Review proposal","description":"Check the draft","priority":"HIGH","assignee":"<userId>","dueDate":"2026-12-31T00:00:00.000Z"}` |
| `GET /api/workspaces/:workspaceId/tasks` | Workspace member | Optional query: `status`, `priority`, `assignee` |
| `GET /api/workspaces/:workspaceId/tasks/:taskId` | Workspace member | None |
| `PATCH /api/workspaces/:workspaceId/tasks/:taskId` | Workspace member | Any of `title`, `description`, `priority`, `status`, `assignee`, `dueDate` |
| `DELETE /api/workspaces/:workspaceId/tasks/:taskId` | Task creator or workspace owner | None |

Task creation sets `workspace` from the URL and `createdBy` from the authenticated user. An assignee must belong to the same workspace. Send `"assignee":null` to unassign a task and `"dueDate":null` to clear its due date.

Allowed priorities are `LOW`, `MEDIUM`, and `HIGH`. Status transitions are `TODO → IN_PROGRESS`, `IN_PROGRESS → IN_REVIEW`, and `IN_REVIEW → IN_PROGRESS` or `COMPLETED`. `COMPLETED` is terminal. Invalid transitions return `400`.

## Authorization and status codes

- Workspace access is based on Membership records. Owners are workspace members with role `OWNER`.
- Members can view workspaces, members, and tasks, and create or update tasks.
- Owners can update/delete workspaces and manage memberships.
- A task can be deleted by its creator or a workspace owner.
- Queries for task details and task lists are scoped to the workspace in the URL.
- Task and member list endpoints currently return the full matching list; pagination is a follow-up for larger workspaces.
- `400`: invalid IDs, request fields, values, or task transition.
- `401`: missing, invalid, or expired login cookie.
- `403`: authenticated user lacks the required role or browser origin is not allowed.
- `404`: workspace/resource not found or workspace membership does not exist.
- `409`: duplicate membership, email, or a task changed while an update was being applied.
- `500`: unexpected server or database error.

## Manual Postman checks

1. Register two users with `POST /api/auth/register`; keep each user’s `token` cookie in a separate Postman cookie jar.
2. As user A, create a workspace with `POST /api/workspaces`; save its `_id`.
3. As user A, add user B with `POST /api/workspaces/:workspaceId/members` using B’s email. Repeat to verify `409`.
4. As user B, fetch the workspace and create a task. Confirm task `workspace` and `createdBy` reflect the URL and B’s authenticated user.
5. As user B, list tasks with `?status=TODO&priority=MEDIUM`; try another workspace ID and confirm inaccessible workspace requests return `404`.
6. As an owner, attempt to remove or demote the only owner and confirm `400`. As a member, attempt workspace update, deletion, and membership changes and confirm `403`.
7. Create two tasks as different users. Confirm a member cannot delete another user’s task, while the creator and owner can delete it.
8. For task status, verify `TODO → COMPLETED` returns `400`, `TODO → IN_PROGRESS → IN_REVIEW → COMPLETED` succeeds, and a completed task cannot move again.
9. As owner, delete a workspace and confirm its members and tasks are no longer available.

These checks require a running MongoDB database with transaction support. Use a disposable development workspace and users.
