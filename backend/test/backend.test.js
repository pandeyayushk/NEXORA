import assert from 'node:assert/strict';
import test from 'node:test';
import jsonwebtoken from 'jsonwebtoken';
import mongoose from 'mongoose';
import { validationResult } from 'express-validator';

process.env.JWT_SECRET = 'nexora-test-secret';
process.env.JWT_ACCESS_EXPIRES_IN = '15m';
process.env.NODE_ENV = 'test';

const [
    { default: User },
    { default: Membership },
    { default: Workspace },
    { default: Task },
    { default: authMiddleware },
    workspaceAccessMiddleware,
    workspaceController,
    membershipController,
    taskController,
    { isAllowedTaskStatusTransition },
    workspaceValidators,
    taskValidators,
] = await Promise.all([
    import('../src/models/user.model.js'),
    import('../src/models/membership.model.js'),
    import('../src/models/workspace.model.js'),
    import('../src/models/task.model.js'),
    import('../src/middleware/auth.middleware.js'),
    import('../src/middleware/workspaceAccess.middleware.js'),
    import('../src/controllers/workspace.controller.js'),
    import('../src/controllers/membership.controller.js'),
    import('../src/controllers/task.controller.js'),
    import('../src/utils/taskStatus.js'),
    import('../src/validators/workspace.validator.js'),
    import('../src/validators/task.validator.js'),
]);

const restoreMethod = (object, method, replacement) => {
    const original = object[method];
    object[method] = replacement;
    return () => { object[method] = original; };
};

const response = () => ({
    statusCode: 200,
    body: undefined,
    cookieToken: undefined,
    cookieOptions: undefined,
    status(code) {
        this.statusCode = code;
        return this;
    },
    json(body) {
        this.body = body;
        return this;
    },
    cookie(name, token, options) {
        this.cookieToken = token;
        this.cookieOptions = options;
    },
    clearCookie(name, options) {
        this.cookieOptions = options;
    },
});

const validate = async (chains, req) => {
    for (const chain of chains) await chain.run(req);
    return validationResult(req).array();
};

const workspaceId = '507f1f77bcf86cd799439011';
const otherWorkspaceId = '507f1f77bcf86cd799439012';
const taskId = '507f1f77bcf86cd799439013';
const userId = '507f1f77bcf86cd799439014';

test('authentication middleware rejects missing and invalid cookies and accepts a valid token', () => {
    const missingResponse = response();
    authMiddleware({ cookies: {} }, missingResponse, () => assert.fail('next should not run'));
    assert.equal(missingResponse.statusCode, 401);

    const invalidResponse = response();
    authMiddleware(
        { cookies: { token: 'invalid' } },
        invalidResponse,
        () => assert.fail('next should not run')
    );
    assert.equal(invalidResponse.statusCode, 401);

    const validResponse = response();
    const req = {
        cookies: {
            token: jsonwebtoken.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '1m' }),
        },
    };
    let nextCalled = false;
    authMiddleware(req, validResponse, () => { nextCalled = true; });
    assert.equal(nextCalled, true);
    assert.equal(req.user.id, userId);
});

test('workspace access middleware returns 404 to non-members and 403 to non-owners', async () => {
    let membership = null;
    const restore = restoreMethod(Membership, 'findOne', async (filter) => {
        assert.deepEqual(filter, { user: userId, workspace: workspaceId });
        return membership;
    });

    try {
        const req = { user: { id: userId }, params: { workspaceId } };
        const nonMemberResponse = response();
        await workspaceAccessMiddleware.requireWorkspaceOwner(req, nonMemberResponse, () => {});
        assert.equal(nonMemberResponse.statusCode, 404);

        membership = { role: 'MEMBER' };
        const memberResponse = response();
        await workspaceAccessMiddleware.requireWorkspaceOwner(req, memberResponse, () => {});
        assert.equal(memberResponse.statusCode, 403);

        membership = { role: 'OWNER' };
        const ownerResponse = response();
        let nextCalled = false;
        await workspaceAccessMiddleware.requireWorkspaceOwner(req, ownerResponse, () => {
            nextCalled = true;
        });
        assert.equal(nextCalled, true);
        assert.equal(req.workspaceMembership, membership);
    } finally {
        restore();
    }
});

test('workspace create and task validators reject unsupported fields and invalid IDs', async () => {
    const validCreate = {
        params: {},
        body: { name: '  Project  ', description: 'Description' },
    };
    assert.deepEqual(await validate(workspaceValidators.createWorkspaceValidation, validCreate), []);
    assert.equal(validCreate.body.name, 'Project');

    const unsafeCreate = {
        params: {},
        body: { name: 'Project', owner: userId },
    };
    assert.ok((await validate(workspaceValidators.createWorkspaceValidation, unsafeCreate)).length > 0);

    const badTaskUpdate = {
        params: { workspaceId, taskId },
        body: { createdBy: userId },
    };
    assert.ok((await validate(taskValidators.updateTaskValidation, badTaskUpdate)).length > 0);

    const badTaskId = {
        params: { workspaceId: 'invalid', taskId },
        body: { title: 'Updated' },
    };
    assert.ok((await validate(taskValidators.updateTaskValidation, badTaskId)).length > 0);
});

test('task status policy allows only the configured transitions', () => {
    assert.equal(isAllowedTaskStatusTransition('TODO', 'IN_PROGRESS'), true);
    assert.equal(isAllowedTaskStatusTransition('TODO', 'COMPLETED'), false);
    assert.equal(isAllowedTaskStatusTransition('IN_PROGRESS', 'IN_REVIEW'), true);
    assert.equal(isAllowedTaskStatusTransition('IN_REVIEW', 'IN_PROGRESS'), true);
    assert.equal(isAllowedTaskStatusTransition('IN_REVIEW', 'COMPLETED'), true);
    assert.equal(isAllowedTaskStatusTransition('COMPLETED', 'IN_PROGRESS'), false);
});

test('adding an existing user handles duplicate membership conflicts', async () => {
    const restoreUser = restoreMethod(User, 'findOne', async (filter) => {
        assert.deepEqual(filter, { email: 'person@example.com' });
        return { _id: userId };
    });
    const restoreMembership = restoreMethod(Membership, 'create', async () => {
        const error = new Error('duplicate key');
        error.code = 11000;
        throw error;
    });

    try {
        const res = response();
        await membershipController.addWorkspaceMember({
            params: { workspaceId },
            body: { email: 'person@example.com' },
        }, res);
        assert.equal(res.statusCode, 409);
        assert.match(res.body.message, /already a workspace member/);
    } finally {
        restoreUser();
        restoreMembership();
    }
});

test('workspace owner cannot demote the last owner', async () => {
    const ownerMembership = {
        _id: taskId,
        user: userId,
        role: 'OWNER',
        async save() { assert.fail('last owner must not be saved'); },
    };
    const session = {
        async withTransaction(callback) { return callback(); },
        async endSession() {},
    };
    const restoreSession = restoreMethod(mongoose, 'startSession', async () => session);
    const restoreFind = restoreMethod(Membership, 'findOne', () => ({
        session: async () => ownerMembership,
    }));
    const restoreCount = restoreMethod(Membership, 'countDocuments', () => ({
        session: async () => 1,
    }));

    try {
        const res = response();
        await membershipController.updateWorkspaceMember({
            params: { workspaceId, memberId: taskId },
            body: { role: 'MEMBER' },
        }, res);
        assert.equal(res.statusCode, 400);
        assert.match(res.body.message, /at least one owner/);
    } finally {
        restoreSession();
        restoreFind();
        restoreCount();
    }
});

test('removing a member unassigns their workspace tasks in the same transaction', async () => {
    const calls = [];
    const session = {
        async withTransaction(callback) { return callback(); },
        async endSession() {},
    };
    const membership = {
        _id: taskId,
        user: userId,
        role: 'MEMBER',
        async deleteOne(options) {
            calls.push(['membership-delete', options.session]);
        },
    };
    const workspace = {
        owner: { equals: () => false },
        async save(options) {
            calls.push(['workspace-save', options.session]);
        },
    };
    const restoreSession = restoreMethod(mongoose, 'startSession', async () => session);
    const restoreMembershipFind = restoreMethod(Membership, 'findOne', () => ({
        session: async () => membership,
    }));
    const restoreWorkspaceFind = restoreMethod(Workspace, 'findById', () => ({
        session: async () => workspace,
    }));
    const restoreTaskUpdate = restoreMethod(Task, 'updateMany', async (filter, update, options) => {
        calls.push(['task-unassign', filter, update, options.session]);
    });

    try {
        const res = response();
        await membershipController.removeWorkspaceMember({
            params: { workspaceId, memberId: taskId },
        }, res);

        assert.equal(res.statusCode, 200);
        assert.deepEqual(calls.map(([type]) => type), [
            'workspace-save',
            'task-unassign',
            'membership-delete',
        ]);
        assert.deepEqual(calls[1][1], { workspace: workspaceId, assignee: userId });
        assert.deepEqual(calls[1][2], { $unset: { assignee: 1 } });
        assert.ok(calls.every((call) => call.at(-1) === session));
    } finally {
        restoreSession();
        restoreMembershipFind();
        restoreWorkspaceFind();
        restoreTaskUpdate();
    }
});

test('task listing always scopes its query to the workspace and requested filters', async () => {
    let queryFilter;
    const tasks = [{ _id: taskId }];
    const restore = restoreMethod(Task, 'find', (filter) => {
        queryFilter = filter;
        return {
            populate() { return this; },
            sort() { return this; },
            then(resolve) { return Promise.resolve(tasks).then(resolve); },
        };
    });

    try {
        const res = response();
        await taskController.getWorkspaceTasks({
            params: { workspaceId },
            query: { status: 'TODO', assignee: userId },
        }, res);
        assert.equal(res.statusCode, 200);
        assert.deepEqual(queryFilter, { workspace: workspaceId, status: 'TODO', assignee: userId });
        assert.equal(res.body.count, 1);
    } finally {
        restore();
    }
});

test('my tasks aggregates only the authenticated assignee and current workspace memberships', async () => {
    let pipeline;
    const workspaceObjectId = new mongoose.Types.ObjectId(workspaceId);
    const secondWorkspaceId = new mongoose.Types.ObjectId(otherWorkspaceId);
    const tasks = [
        { _id: new mongoose.Types.ObjectId(taskId), workspace: { _id: workspaceObjectId, name: 'Design' } },
        { _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439015'), workspace: { _id: secondWorkspaceId, name: 'Launch' } },
    ];
    const restore = restoreMethod(Task, 'aggregate', async (queryPipeline) => {
        pipeline = queryPipeline;
        return tasks;
    });

    try {
        const res = response();
        await taskController.getMyTasks({
            user: { id: userId },
            query: { status: 'TODO', priority: 'HIGH' },
        }, res);

        assert.equal(res.statusCode, 200);
        assert.equal(res.body.success, true);
        assert.equal(res.body.count, 2);
        assert.deepEqual(res.body.tasks.map((task) => task.workspace.name), ['Design', 'Launch']);
        assert.equal(pipeline[0].$match.assignee.toString(), userId);
        assert.deepEqual(pipeline[0].$match, {
            assignee: new mongoose.Types.ObjectId(userId),
            status: 'TODO',
            priority: 'HIGH',
        });

        const membershipLookupIndex = pipeline.findIndex((stage) => stage.$lookup?.as === 'currentMembership');
        const membershipLookup = pipeline[membershipLookupIndex].$lookup;
        const membershipExpression = membershipLookup.pipeline[0].$match.$expr.$and;
        assert.equal(membershipLookup.from, Membership.collection.name);
        assert.equal(membershipLookup.let.taskWorkspace, '$workspace');
        assert.equal(membershipExpression[1].$eq[1].toString(), userId);
        assert.deepEqual(pipeline[membershipLookupIndex + 1], {
            $match: { 'currentMembership.0': { $exists: true } },
        });
        assert.deepEqual(pipeline.find((stage) => stage.$sort)?.$sort, {
            dueDateMissing: 1,
            dueDate: 1,
            createdAt: -1,
        });
    } finally {
        restore();
    }
});

test('my tasks can be filtered by workspace and return a valid empty result', async () => {
    let queryFilter;
    const restore = restoreMethod(Task, 'aggregate', async (pipeline) => {
        queryFilter = pipeline[0].$match;
        return [];
    });

    try {
        const res = response();
        await taskController.getMyTasks({
            user: { id: userId },
            query: { workspaceId },
        }, res);
        assert.equal(res.statusCode, 200);
        assert.deepEqual(queryFilter, {
            assignee: new mongoose.Types.ObjectId(userId),
            workspace: new mongoose.Types.ObjectId(workspaceId),
        });
        assert.deepEqual(res.body, { success: true, count: 0, tasks: [] });
    } finally {
        restore();
    }
});

test('my tasks validator accepts supported filters and rejects invalid or user-controlled identity filters', async () => {
    const validRequest = { query: { status: 'IN_REVIEW', priority: 'MEDIUM', workspaceId } };
    assert.deepEqual(await validate(taskValidators.myTasksValidation, validRequest), []);

    const badStatus = { query: { status: 'BLOCKED' } };
    assert.ok((await validate(taskValidators.myTasksValidation, badStatus)).length > 0);

    const badWorkspace = { query: { workspaceId: 'invalid' } };
    assert.ok((await validate(taskValidators.myTasksValidation, badWorkspace)).length > 0);

    const suppliedUser = { query: { userId: otherWorkspaceId } };
    assert.ok((await validate(taskValidators.myTasksValidation, suppliedUser)).some(
        (error) => error.msg.includes('Unsupported query fields')
    ));
});

test('my tasks has an assignee-leading compound index for the global assigned-task query', () => {
    const indexes = Task.schema.indexes().map(([fields]) => fields);
    assert.ok(indexes.some((fields) => fields.assignee === 1 && fields.workspace === 1));
});

test('task creation rejects an assignee outside the workspace and ignores client ownership fields', async () => {
    let createCalled = false;
    const restoreExists = restoreMethod(Membership, 'exists', async () => false);
    const restoreCreate = restoreMethod(Task, 'create', async () => {
        createCalled = true;
    });

    try {
        const rejectedResponse = response();
        await taskController.createTask({
            params: { workspaceId },
            user: { id: userId },
            body: { title: 'Task', assignee: taskId },
        }, rejectedResponse);
        assert.equal(rejectedResponse.statusCode, 400);
        assert.equal(createCalled, false);
    } finally {
        restoreExists();
        restoreCreate();
    }

    let createInput;
    const restoreMember = restoreMethod(Membership, 'exists', async (filter) => {
        assert.deepEqual(filter, { user: taskId, workspace: workspaceId });
        return true;
    });
    const task = {
        _id: taskId,
        async populate() { return this; },
    };
    const restoreTaskCreate = restoreMethod(Task, 'create', async (input) => {
        createInput = input;
        return task;
    });

    try {
        const createdResponse = response();
        await taskController.createTask({
            params: { workspaceId },
            user: { id: userId },
            body: {
                title: 'Task',
                assignee: taskId,
                workspace: otherWorkspaceId,
                createdBy: otherWorkspaceId,
            },
        }, createdResponse);
        assert.equal(createdResponse.statusCode, 201);
        assert.equal(createInput.workspace, workspaceId);
        assert.equal(createInput.createdBy, userId);
        assert.equal(createInput.assignee, taskId);
    } finally {
        restoreMember();
        restoreTaskCreate();
    }
});

test('task details query is scoped to both task and workspace', async () => {
    let queryFilter;
    const restore = restoreMethod(Task, 'findOne', (filter) => {
        queryFilter = filter;
        return {
            populate() { return this; },
            then(resolve) { return Promise.resolve(null).then(resolve); },
        };
    });

    try {
        const res = response();
        await taskController.getTaskById({ params: { workspaceId, taskId } }, res);
        assert.equal(res.statusCode, 404);
        assert.deepEqual(queryFilter, { _id: taskId, workspace: workspaceId });
    } finally {
        restore();
    }
});

test('task update rejects invalid status transitions before issuing a write', async () => {
    const restoreFind = restoreMethod(Task, 'findOne', async () => ({
        _id: taskId,
        status: 'TODO',
    }));
    let updateCalled = false;
    const restoreUpdate = restoreMethod(Task, 'findOneAndUpdate', async () => {
        updateCalled = true;
    });

    try {
        const res = response();
        await taskController.updateTask({
            params: { workspaceId, taskId },
            body: { status: 'COMPLETED', title: 'Updated' },
        }, res);
        assert.equal(res.statusCode, 400);
        assert.equal(updateCalled, false);
    } finally {
        restoreFind();
        restoreUpdate();
    }
});

test('task update validates assignees and conditionally writes against the prior status', async () => {
    const restoreFind = restoreMethod(Task, 'findOne', async () => ({
        _id: taskId,
        status: 'TODO',
    }));
    let updateCalled = false;
    let updateFilter;
    let updateDocument;
    const updatedTask = {
        _id: taskId,
        status: 'IN_PROGRESS',
        async populate() { return this; },
    };
    const restoreUpdate = restoreMethod(Task, 'findOneAndUpdate', async (filter, document) => {
        updateCalled = true;
        updateFilter = filter;
        updateDocument = document;
        return updatedTask;
    });
    let assigneeIsMember = false;
    const restoreMembership = restoreMethod(Membership, 'exists', async () => assigneeIsMember);

    try {
        const invalidAssigneeResponse = response();
        await taskController.updateTask({
            params: { workspaceId, taskId },
            body: { status: 'IN_PROGRESS', assignee: userId },
        }, invalidAssigneeResponse);
        assert.equal(invalidAssigneeResponse.statusCode, 400);
        assert.equal(updateCalled, false);

        assigneeIsMember = true;
        const validUpdateResponse = response();
        await taskController.updateTask({
            params: { workspaceId, taskId },
            body: { status: 'IN_PROGRESS', assignee: userId },
        }, validUpdateResponse);
        assert.equal(validUpdateResponse.statusCode, 200);
        assert.equal(updateFilter.status, 'TODO');
        assert.deepEqual(updateDocument.$set, { status: 'IN_PROGRESS', assignee: userId });
    } finally {
        restoreFind();
        restoreUpdate();
        restoreMembership();
    }
});

test('task creator or owner can delete, while another member cannot', async () => {
    const task = {
        _id: taskId,
        createdBy: new mongoose.Types.ObjectId(userId),
        async deleteOne() { this.deleted = true; },
    };
    const restore = restoreMethod(Task, 'findOne', async () => task);

    try {
        const memberResponse = response();
        await taskController.deleteTask({
            params: { workspaceId, taskId },
            user: { id: otherWorkspaceId },
            workspaceMembership: { role: 'MEMBER' },
        }, memberResponse);
        assert.equal(memberResponse.statusCode, 403);
        assert.equal(task.deleted, undefined);

        const ownerResponse = response();
        await taskController.deleteTask({
            params: { workspaceId, taskId },
            user: { id: otherWorkspaceId },
            workspaceMembership: { role: 'OWNER' },
        }, ownerResponse);
        assert.equal(ownerResponse.statusCode, 200);
        assert.equal(task.deleted, true);
    } finally {
        restore();
    }
});

test('workspace deletion removes related records inside one transaction', async () => {
    const calls = [];
    const session = {
        async withTransaction(callback) { return callback(); },
        async endSession() {},
    };
    const restoreSession = restoreMethod(mongoose, 'startSession', async () => session);
    const restoreWorkspace = restoreMethod(Workspace, 'deleteOne', async (filter, options) => {
        calls.push(['workspace', filter, options.session]);
        return { deletedCount: 1 };
    });
    const restoreMembership = restoreMethod(Membership, 'deleteMany', async (filter, options) => {
        calls.push(['memberships', filter, options.session]);
    });
    const restoreTasks = restoreMethod(Task, 'deleteMany', async (filter, options) => {
        calls.push(['tasks', filter, options.session]);
    });

    try {
        const res = response();
        await workspaceController.deleteWorkspace({ params: { workspaceId } }, res);
        assert.equal(res.statusCode, 200);
        assert.deepEqual(calls.map(([name]) => name), ['workspace', 'memberships', 'tasks']);
        assert.ok(calls.every(([, , usedSession]) => usedSession === session));
        assert.deepEqual(calls.map(([, filter]) => filter), [
            { _id: workspaceId },
            { workspace: workspaceId },
            { workspace: workspaceId },
        ]);
    } finally {
        restoreSession();
        restoreWorkspace();
        restoreMembership();
        restoreTasks();
    }
});

test('registration and login cookies match configured JWT lifetime and environment', async () => {
    const { env } = await import('../src/config/env.js');
    const { register, login } = await import('../src/controllers/auth.controller.js');
    const { hashPassword } = await import('../src/utils/password.js');
    const id = new mongoose.Types.ObjectId();
    let lookupUser = null;
    const user = {
        _id: id,
        name: 'Test User',
        email: 'test@example.com',
    };
    const restoreFind = restoreMethod(User, 'findOne', async () => lookupUser);
    const restoreCreate = restoreMethod(User, 'create', async () => user);

    try {
        env.NODE_ENV = 'development';
        const registerResponse = response();
        await register({ body: { name: 'Test User', email: 'test@example.com', password: 'password123' } }, registerResponse);
        assert.equal(registerResponse.statusCode, 201);
        assert.equal(registerResponse.cookieOptions.secure, false);
        assert.equal(registerResponse.cookieOptions.maxAge, env.JWT_ACCESS_COOKIE_MAX_AGE_MS);
        assert.equal(registerResponse.cookieOptions.httpOnly, true);
        const claims = jsonwebtoken.decode(registerResponse.cookieToken);
        assert.equal((claims.exp - claims.iat) * 1000, env.JWT_ACCESS_COOKIE_MAX_AGE_MS);

        lookupUser = { ...user, password: await hashPassword('password123') };
        const loginResponse = response();
        await login({ body: { email: 'test@example.com', password: 'password123' } }, loginResponse);
        assert.equal(loginResponse.statusCode, 200);
        assert.equal(loginResponse.cookieOptions.secure, false);
        assert.equal(loginResponse.cookieOptions.maxAge, env.JWT_ACCESS_COOKIE_MAX_AGE_MS);

        env.NODE_ENV = 'production';
        const productionLoginResponse = response();
        await login({ body: { email: 'test@example.com', password: 'password123' } }, productionLoginResponse);
        assert.equal(productionLoginResponse.cookieOptions.secure, true);
        assert.equal(productionLoginResponse.cookieOptions.maxAge, env.JWT_ACCESS_COOKIE_MAX_AGE_MS);
    } finally {
        restoreFind();
        restoreCreate();
    }
});

test('Express app starts, serves its health route, and protects workspace listing', async () => {
    const { default: app } = await import('../src/app.js');
    const server = app.listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));

    try {
        const baseUrl = `http://127.0.0.1:${server.address().port}`;
        const healthResponse = await fetch(`${baseUrl}/`);
        assert.equal(healthResponse.status, 200);
        assert.equal((await healthResponse.json()).success, true);

        const workspaceResponse = await fetch(`${baseUrl}/api/workspaces`);
        assert.equal(workspaceResponse.status, 401);
        assert.equal((await workspaceResponse.json()).message, 'Authentication required');

        const myTasksResponse = await fetch(`${baseUrl}/api/tasks/me`);
        assert.equal(myTasksResponse.status, 401);
        assert.equal((await myTasksResponse.json()).message, 'Authentication required');

        const browserResponse = await fetch(`${baseUrl}/api/workspaces`, {
            headers: { Origin: 'http://localhost:5173' },
        });
        assert.equal(browserResponse.headers.get('access-control-allow-origin'), 'http://localhost:5173');
        assert.equal(browserResponse.headers.get('access-control-allow-credentials'), 'true');

        const preflightResponse = await fetch(`${baseUrl}/api/workspaces/123/tasks`, {
            method: 'OPTIONS',
            headers: {
                Origin: 'http://localhost:5173',
                'Access-Control-Request-Method': 'PATCH',
            },
        });
        assert.equal(preflightResponse.status, 204);

        const rejectedOriginResponse = await fetch(`${baseUrl}/api/workspaces`, {
            headers: { Origin: 'https://untrusted.example' },
        });
        assert.equal(rejectedOriginResponse.status, 403);
    } finally {
        await new Promise((resolve, reject) => {
            server.close((error) => error ? reject(error) : resolve());
        });
    }
});
