import assert from 'node:assert/strict';
import test, { after, before, beforeEach } from 'node:test';
import jsonwebtoken from 'jsonwebtoken';
import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'nexora-integration-only-secret';
process.env.JWT_ACCESS_EXPIRES_IN = '15m';
process.env.CLIENT_ORIGINS = 'http://localhost:5173';
process.env.COOKIE_SAME_SITE = 'lax';

let replicaSet;
let server;
let baseUrl;
let User;
let Membership;
let Workspace;
let Task;

before(async () => {
    replicaSet = await MongoMemoryReplSet.create({
        replSet: { count: 1, storageEngine: 'wiredTiger' },
    });
    process.env.MONGODB_URI = replicaSet.getUri('nexora_integration_test');

    const [{ default: app }, userModel, membershipModel, workspaceModel, taskModel] = await Promise.all([
        import('../../src/app.js'),
        import('../../src/models/user.model.js'),
        import('../../src/models/membership.model.js'),
        import('../../src/models/workspace.model.js'),
        import('../../src/models/task.model.js'),
    ]);
    User = userModel.default;
    Membership = membershipModel.default;
    Workspace = workspaceModel.default;
    Task = taskModel.default;
    await mongoose.connect(process.env.MONGODB_URI);
    await Promise.all([User.init(), Membership.init(), Workspace.init(), Task.init()]);

    server = app.listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

beforeEach(async () => {
    await Promise.all(
        Object.values(mongoose.connection.collections).map((collection) => collection.deleteMany({})),
    );
});

after(async () => {
    if (server) {
        await new Promise((resolve, reject) => {
            server.close((error) => error ? reject(error) : resolve());
        });
    }
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
    if (replicaSet) await replicaSet.stop();
});

const request = async (path, { method = 'GET', body, cookie } = {}) => {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (cookie) headers.Cookie = cookie;

    const response = await fetch(`${baseUrl}${path}`, {
        method,
        headers,
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    let payload;
    try {
        payload = await response.json();
    } catch {
        payload = undefined;
    }
    return { response, status: response.status, body: payload };
};

const register = async (name, email) => {
    const result = await request('/api/auth/register', {
        method: 'POST',
        body: { name, email, password: 'password123' },
    });
    assert.equal(result.status, 201);
    const cookie = result.response.headers.get('set-cookie')?.split(';', 1)[0];
    assert.ok(cookie?.startsWith('token='));
    return { user: result.body.user, cookie };
};

const createWorkspace = async (cookie, name) => {
    const result = await request('/api/workspaces', {
        method: 'POST',
        cookie,
        body: { name, description: `${name} integration workspace` },
    });
    assert.equal(result.status, 201);
    return result.body.workspace;
};

const addMember = async (cookie, workspaceId, email) => request(
    `/api/workspaces/${workspaceId}/members`,
    { method: 'POST', cookie, body: { email } },
);

const createTask = async (cookie, workspaceId, body) => request(
    `/api/workspaces/${workspaceId}/tasks`,
    { method: 'POST', cookie, body },
);

test('authenticates real HTTP registration, login, session, logout, invalid, and expired cookies', async () => {
    const registered = await register('Integration User', 'auth-integration@example.com');
    assert.equal(registered.user.email, 'auth-integration@example.com');
    assert.equal(Object.hasOwn(registered.user, 'password'), false);
    assert.match(registered.cookie, /^token=/);

    const session = await request('/api/auth/me', { cookie: registered.cookie });
    assert.equal(session.status, 200);
    assert.equal(session.body.user.email, registered.user.email);
    assert.equal(Object.hasOwn(session.body.user, 'password'), false);

    const invalidLogin = await request('/api/auth/login', {
        method: 'POST',
        body: { email: registered.user.email, password: 'incorrect-password' },
    });
    assert.equal(invalidLogin.status, 401);

    const login = await request('/api/auth/login', {
        method: 'POST',
        body: { email: registered.user.email, password: 'password123' },
    });
    assert.equal(login.status, 200);
    assert.match(login.response.headers.get('set-cookie'), /HttpOnly/i);
    assert.match(login.response.headers.get('set-cookie'), /SameSite=Lax/i);

    const logout = await request('/api/auth/logout', { method: 'POST', cookie: registered.cookie });
    assert.equal(logout.status, 200);
    assert.match(logout.response.headers.get('set-cookie'), /Expires=Thu, 01 Jan 1970/i);
    assert.equal((await request('/api/auth/me')).status, 401);

    const expiredToken = jsonwebtoken.sign(
        { userId: registered.user.id },
        process.env.JWT_SECRET,
        { expiresIn: -5 },
    );
    assert.equal((await request('/api/auth/me', { cookie: `token=${expiredToken}` })).status, 401);
});

test('enforces workspace member and owner access over HTTP', async () => {
    const owner = await register('Workspace Owner', 'owner-integration@example.com');
    const member = await register('Workspace Member', 'member-integration@example.com');
    const outsider = await register('Workspace Outsider', 'outsider-integration@example.com');
    const workspace = await createWorkspace(owner.cookie, 'Authorized space');

    const inaccessible = await request(`/api/workspaces/${workspace._id}`, { cookie: outsider.cookie });
    assert.equal(inaccessible.status, 404);

    const added = await addMember(owner.cookie, workspace._id, member.user.email);
    assert.equal(added.status, 201);
    assert.equal(added.body.member.user.id, member.user.id);
    assert.equal(added.body.member.role, 'MEMBER');
    assert.equal((await addMember(owner.cookie, workspace._id, member.user.email)).status, 409);

    const memberWorkspace = await request(`/api/workspaces/${workspace._id}`, { cookie: member.cookie });
    assert.equal(memberWorkspace.status, 200);
    assert.equal(memberWorkspace.body.workspace.role, 'MEMBER');
    assert.equal((await request(`/api/workspaces/${workspace._id}`, { method: 'PATCH', cookie: member.cookie, body: { name: 'Denied update' } })).status, 403);
    assert.equal((await request(`/api/workspaces/${workspace._id}`, { method: 'DELETE', cookie: member.cookie })).status, 403);

    const updated = await request(`/api/workspaces/${workspace._id}`, {
        method: 'PATCH', cookie: owner.cookie, body: { name: 'Renamed space' },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.workspace.name, 'Renamed space');

    const members = await request(`/api/workspaces/${workspace._id}/members`, { cookie: member.cookie });
    assert.equal(members.status, 200);
    assert.equal(members.body.count, 2);
});

test('enforces member roles, task CRUD, assignment, status transitions, and deletion permissions', async () => {
    const owner = await register('Task Owner', 'task-owner@example.com');
    const creator = await register('Task Creator', 'task-creator@example.com');
    const otherMember = await register('Other Member', 'task-other@example.com');
    const outsider = await register('Task Outsider', 'task-outsider@example.com');
    const workspace = await createWorkspace(owner.cookie, 'Task space');
    await addMember(owner.cookie, workspace._id, creator.user.email);
    await addMember(owner.cookie, workspace._id, otherMember.user.email);

    const task = await createTask(creator.cookie, workspace._id, {
        title: 'Review launch plan',
        description: 'Check the actual workflow',
        priority: 'HIGH',
        assignee: otherMember.user.id,
    });
    assert.equal(task.status, 201);
    assert.equal(task.body.task.workspace, workspace._id);
    assert.equal(task.body.task.createdBy._id, creator.user.id);
    assert.equal(task.body.task.assignee._id, otherMember.user.id);

    const badAssignee = await createTask(creator.cookie, workspace._id, {
        title: 'Invalid assignment', assignee: outsider.user.id,
    });
    assert.equal(badAssignee.status, 400);

    const list = await request(`/api/workspaces/${workspace._id}/tasks?status=TODO&priority=HIGH`, { cookie: creator.cookie });
    assert.equal(list.status, 200);
    assert.equal(list.body.count, 1);
    const details = await request(`/api/workspaces/${workspace._id}/tasks/${task.body.task._id}`, { cookie: creator.cookie });
    assert.equal(details.status, 200);
    assert.equal((await request(`/api/workspaces/${workspace._id}/tasks/${task.body.task._id}`, { cookie: outsider.cookie })).status, 404);

    const invalidTransition = await request(`/api/workspaces/${workspace._id}/tasks/${task.body.task._id}`, {
        method: 'PATCH', cookie: creator.cookie, body: { status: 'COMPLETED' },
    });
    assert.equal(invalidTransition.status, 400);

    let updated = await request(`/api/workspaces/${workspace._id}/tasks/${task.body.task._id}`, {
        method: 'PATCH', cookie: creator.cookie, body: { status: 'IN_PROGRESS', priority: 'MEDIUM' },
    });
    assert.equal(updated.status, 200);
    updated = await request(`/api/workspaces/${workspace._id}/tasks/${task.body.task._id}`, {
        method: 'PATCH', cookie: creator.cookie, body: { status: 'IN_REVIEW' },
    });
    assert.equal(updated.status, 200);
    updated = await request(`/api/workspaces/${workspace._id}/tasks/${task.body.task._id}`, {
        method: 'PATCH', cookie: creator.cookie, body: { status: 'COMPLETED' },
    });
    assert.equal(updated.status, 200);
    assert.equal((await request(`/api/workspaces/${workspace._id}/tasks/${task.body.task._id}`, {
        method: 'PATCH', cookie: creator.cookie, body: { status: 'IN_PROGRESS' },
    })).status, 400);

    const deniedDelete = await request(`/api/workspaces/${workspace._id}/tasks/${task.body.task._id}`, {
        method: 'DELETE', cookie: otherMember.cookie,
    });
    assert.equal(deniedDelete.status, 403);
    assert.equal((await request(`/api/workspaces/${workspace._id}/tasks/${task.body.task._id}`, {
        method: 'DELETE', cookie: owner.cookie,
    })).status, 200);
    assert.equal((await request(`/api/workspaces/${workspace._id}/tasks/${task.body.task._id}`, { cookie: creator.cookie })).status, 404);
});

test('My Tasks returns current memberships only across workspaces, filters results, and removes tasks after membership removal', async () => {
    const target = await register('Assigned User', 'assigned-user@example.com');
    const ownerOne = await register('Workspace One Owner', 'workspace-one-owner@example.com');
    const ownerTwo = await register('Workspace Two Owner', 'workspace-two-owner@example.com');
    const ownerThree = await register('Workspace Three Owner', 'workspace-three-owner@example.com');
    const workspaceOne = await createWorkspace(ownerOne.cookie, 'Workspace One');
    const workspaceTwo = await createWorkspace(ownerTwo.cookie, 'Workspace Two');
    const workspaceThree = await createWorkspace(ownerThree.cookie, 'Workspace Three');
    await addMember(ownerOne.cookie, workspaceOne._id, target.user.email);
    await addMember(ownerTwo.cookie, workspaceTwo._id, target.user.email);

    const firstTask = await createTask(ownerOne.cookie, workspaceOne._id, {
        title: 'Due soon', assignee: target.user.id, dueDate: '2027-01-05T00:00:00.000Z',
    });
    const secondTask = await createTask(ownerTwo.cookie, workspaceTwo._id, {
        title: 'Review across team', assignee: target.user.id, status: undefined, priority: 'HIGH',
    });
    const otherAssignedTask = await createTask(ownerOne.cookie, workspaceOne._id, {
        title: 'Not assigned to target', assignee: ownerOne.user.id,
    });
    const unassignedTask = await createTask(ownerOne.cookie, workspaceOne._id, { title: 'Unassigned' });
    assert.equal(firstTask.status, 201);
    assert.equal(secondTask.status, 201);
    assert.equal(otherAssignedTask.status, 201);
    assert.equal(unassignedTask.status, 201);

    // Exercise the membership check against an assignment that could remain after an external/stale write.
    const staleTask = await Task.create({
        title: 'Stale membership assignment',
        workspace: workspaceThree._id,
        createdBy: ownerThree.user.id,
        assignee: target.user.id,
    });

    const allTasks = await request('/api/tasks/me', { cookie: target.cookie });
    assert.equal(allTasks.status, 200);
    assert.equal(allTasks.body.count, 2);
    assert.deepEqual(new Set(allTasks.body.tasks.map((task) => task.title)), new Set(['Due soon', 'Review across team']));
    assert.deepEqual(new Set(allTasks.body.tasks.map((task) => task.workspace.name)), new Set(['Workspace One', 'Workspace Two']));

    const highPriority = await request('/api/tasks/me?priority=HIGH', { cookie: target.cookie });
    assert.equal(highPriority.body.count, 1);
    assert.equal(highPriority.body.tasks[0].title, 'Review across team');
    const oneWorkspace = await request(`/api/tasks/me?workspaceId=${workspaceOne._id}`, { cookie: target.cookie });
    assert.equal(oneWorkspace.body.count, 1);
    assert.equal(oneWorkspace.body.tasks[0].workspace._id, workspaceOne._id);
    const invalidFilter = await request('/api/tasks/me?status=INVALID', { cookie: target.cookie });
    assert.equal(invalidFilter.status, 400);
    assert.equal((await request(`/api/tasks/me?userId=${ownerOne.user.id}`, { cookie: target.cookie })).status, 400);

    const memberList = await request(`/api/workspaces/${workspaceTwo._id}/members`, { cookie: ownerTwo.cookie });
    const membership = memberList.body.members.find((item) => item.user.id === target.user.id);
    assert.ok(membership);
    const removal = await request(`/api/workspaces/${workspaceTwo._id}/members/${membership.id}`, {
        method: 'DELETE', cookie: ownerTwo.cookie,
    });
    assert.equal(removal.status, 200);
    const taskAfterRemoval = await Task.findById(secondTask.body.task._id).lean();
    assert.equal(taskAfterRemoval.assignee, undefined);

    const remainingTasks = await request('/api/tasks/me', { cookie: target.cookie });
    assert.equal(remainingTasks.status, 200);
    assert.equal(remainingTasks.body.count, 1);
    assert.equal(remainingTasks.body.tasks[0].workspace._id, workspaceOne._id);
    assert.equal((await Task.findById(staleTask._id)).assignee.toString(), target.user.id);
});

test('owner role protection and workspace deletion clean database records transactionally', async () => {
    const owner = await register('Delete Owner', 'delete-owner@example.com');
    const member = await register('Delete Member', 'delete-member@example.com');
    const workspace = await createWorkspace(owner.cookie, 'Cleanup space');
    await addMember(owner.cookie, workspace._id, member.user.email);

    const members = await request(`/api/workspaces/${workspace._id}/members`, { cookie: owner.cookie });
    const membership = members.body.members.find((item) => item.user.id === member.user.id);
    const task = await createTask(owner.cookie, workspace._id, { title: 'Cleanup task', assignee: member.user.id });

    const ownerMembership = members.body.members.find((item) => item.role === 'OWNER');
    assert.ok(ownerMembership);
    const demotion = await request(`/api/workspaces/${workspace._id}/members/${ownerMembership.id}`, {
        method: 'PATCH', cookie: owner.cookie, body: { role: 'MEMBER' },
    });
    assert.equal(demotion.status, 400);
    assert.ok(membership);

    const deletion = await request(`/api/workspaces/${workspace._id}`, { method: 'DELETE', cookie: owner.cookie });
    assert.equal(deletion.status, 200);
    assert.equal(await Membership.countDocuments({ workspace: workspace._id }), 0);
    assert.equal(await Task.countDocuments({ workspace: workspace._id }), 0);
    assert.equal((await request(`/api/workspaces/${workspace._id}/tasks`, { cookie: owner.cookie })).status, 404);
    assert.ok(task.body.task._id);
});
