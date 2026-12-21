
import mongoose from 'mongoose';
import Workspace from '../models/workspace.model.js';
import Membership from '../models/membership.model.js';
import Task from '../models/task.model.js';

export const createWorkspace = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { name, description } = req.body;

        session.startTransaction();

        // Create workspace
        const [workspace] = await Workspace.create(
            [{
                name,
                description,
                owner: req.user.id,
            }],
            { session }
        );

        // Create OWNER membership
        await Membership.create(
            [{
                user: req.user.id,
                workspace: workspace._id,
                role: 'OWNER',
            }],
            { session }
        );

        // Commit transaction
        await session.commitTransaction();

        return res.status(201).json({
            success: true,
            message: 'Workspace created successfully',
            workspace,
        });

    } catch (error) {
        await session.abortTransaction();

        console.error('Workspace creation error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to create workspace',
        });

    } finally {
        await session.endSession();
    }
};
export const getWorkspaces = async (req, res) => {
    try {
        const memberships = await Membership.find({
            user: req.user.id,
        }).populate('workspace');

        const workspaces = memberships
            .filter((membership) => membership.workspace)
            .map((membership) => ({
                ...membership.workspace.toObject(),
                role: membership.role,
            }));

        return res.status(200).json({
            success: true,
            count: workspaces.length,
            workspaces,
        });

    } catch (error) {
        console.error('Fetch workspaces error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch workspaces',
        });
    }
};


export const getWorkspaceById = async (req, res) => {
    try {
        const { workspaceId } = req.params;

        const membership = await Membership.findOne({
            user: req.user.id,
            workspace: workspaceId,
        }).populate('workspace');

        if (!membership || !membership.workspace) {
            return res.status(404).json({
                success: false,
                message: 'Workspace not found',
            });
        }

        return res.status(200).json({
            success: true,
            workspace: {
                ...membership.workspace.toObject(),
                role: membership.role,
            },
        });

    } catch (error) {
        console.error('Fetch workspace error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch workspace',
        });
    }
};

export const updateWorkspace = async (req, res) => {
    try {
        const workspace = await Workspace.findById(req.params.workspaceId);
        if (!workspace) {
            return res.status(404).json({
                success: false,
                message: 'Workspace not found',
            });
        }

        const { name, description } = req.body;
        if (name !== undefined) workspace.name = name;
        if (description !== undefined) workspace.description = description;

        await workspace.save();

        return res.status(200).json({
            success: true,
            message: 'Workspace updated successfully',
            workspace: {
                ...workspace.toObject(),
                role: req.workspaceMembership.role,
            },
        });
    } catch (error) {
        console.error('Update workspace error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to update workspace',
        });
    }
};

export const deleteWorkspace = async (req, res) => {
    let session;

    try {
        session = await mongoose.startSession();
        await session.withTransaction(async () => {
            const deletion = await Workspace.deleteOne(
                { _id: req.params.workspaceId },
                { session }
            );

            if (deletion.deletedCount === 0) {
                const error = new Error('Workspace not found');
                error.status = 404;
                throw error;
            }

            await Membership.deleteMany(
                { workspace: req.params.workspaceId },
                { session }
            );
            await Task.deleteMany(
                { workspace: req.params.workspaceId },
                { session }
            );
        });

        return res.status(200).json({
            success: true,
            message: 'Workspace deleted successfully',
        });
    } catch (error) {
        if (error.status === 404) {
            return res.status(404).json({ success: false, message: error.message });
        }

        console.error('Delete workspace error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to delete workspace',
        });
    } finally {
        if (session) await session.endSession();
    }
};
