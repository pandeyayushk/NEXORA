import Membership from '../models/membership.model.js';
import Task from '../models/task.model.js';
import { isAllowedTaskStatusTransition } from '../utils/taskStatus.js';

const populateTaskUsers = (query) =>
    query
        .populate('assignee', 'name email')
        .populate('createdBy', 'name email');

const isWorkspaceAssignee = async (userId, workspaceId) =>
    Boolean(await Membership.exists({ user: userId, workspace: workspaceId }));

export const createTask = async (req, res) => {
    try {
        const { title, description, priority, assignee, dueDate } = req.body;

        if (assignee && !(await isWorkspaceAssignee(assignee, req.params.workspaceId))) {
            return res.status(400).json({
                success: false,
                message: 'Assignee must be a member of this workspace',
            });
        }

        const task = await Task.create({
            title,
            description,
            priority,
            assignee: assignee ?? undefined,
            dueDate: dueDate ?? undefined,
            workspace: req.params.workspaceId,
            createdBy: req.user.id,
        });

        await task.populate([
            { path: 'assignee', select: 'name email' },
            { path: 'createdBy', select: 'name email' },
        ]);

        return res.status(201).json({
            success: true,
            message: 'Task created successfully',
            task,
        });
    } catch (error) {
        console.error('Create task error:', error);
        return res.status(500).json({ success: false, message: 'Failed to create task' });
    }
};

export const getWorkspaceTasks = async (req, res) => {
    try {
        const filters = { workspace: req.params.workspaceId };
        for (const field of ['status', 'priority', 'assignee']) {
            if (req.query[field] !== undefined) filters[field] = req.query[field];
        }

        const tasks = await populateTaskUsers(
            Task.find(filters).sort({ createdAt: -1 })
        );

        return res.status(200).json({
            success: true,
            count: tasks.length,
            tasks,
        });
    } catch (error) {
        console.error('Fetch tasks error:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch tasks' });
    }
};

export const getTaskById = async (req, res) => {
    try {
        const task = await populateTaskUsers(
            Task.findOne({
                _id: req.params.taskId,
                workspace: req.params.workspaceId,
            })
        );

        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        return res.status(200).json({ success: true, task });
    } catch (error) {
        console.error('Fetch task error:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch task' });
    }
};

export const updateTask = async (req, res) => {
    try {
        const task = await Task.findOne({
            _id: req.params.taskId,
            workspace: req.params.workspaceId,
        });

        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        const { status, assignee } = req.body;
        if (
            status !== undefined &&
            !isAllowedTaskStatusTransition(task.status, status)
        ) {
            return res.status(400).json({
                success: false,
                message: `Task cannot transition from ${task.status} to ${status}`,
            });
        }

        if (assignee && !(await isWorkspaceAssignee(assignee, req.params.workspaceId))) {
            return res.status(400).json({
                success: false,
                message: 'Assignee must be a member of this workspace',
            });
        }

        const updates = {};
        for (const field of [
            'title',
            'description',
            'priority',
            'status',
            'assignee',
            'dueDate',
        ]) {
            if (Object.hasOwn(req.body, field)) updates[field] = req.body[field];
        }

        const updatedTask = await Task.findOneAndUpdate(
            {
                _id: task._id,
                workspace: req.params.workspaceId,
                status: task.status,
            },
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!updatedTask) {
            return res.status(409).json({
                success: false,
                message: 'Task changed during this update; please retry',
            });
        }

        await updatedTask.populate([
            { path: 'assignee', select: 'name email' },
            { path: 'createdBy', select: 'name email' },
        ]);

        return res.status(200).json({
            success: true,
            message: 'Task updated successfully',
            task: updatedTask,
        });
    } catch (error) {
        console.error('Update task error:', error);
        return res.status(500).json({ success: false, message: 'Failed to update task' });
    }
};

export const deleteTask = async (req, res) => {
    try {
        const task = await Task.findOne({
            _id: req.params.taskId,
            workspace: req.params.workspaceId,
        });

        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        if (
            task.createdBy.toString() !== req.user.id &&
            req.workspaceMembership.role !== 'OWNER'
        ) {
            return res.status(403).json({
                success: false,
                message: 'Only the task creator or a workspace owner can delete this task',
            });
        }

        await task.deleteOne();
        return res.status(200).json({
            success: true,
            message: 'Task deleted successfully',
            taskId: task._id,
        });
    } catch (error) {
        console.error('Delete task error:', error);
        return res.status(500).json({ success: false, message: 'Failed to delete task' });
    }
};
