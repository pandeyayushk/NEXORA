import mongoose from 'mongoose';
import Membership from '../models/membership.model.js';
import Task from '../models/task.model.js';
import User from '../models/user.model.js';
import Workspace from '../models/workspace.model.js';

const serializeMembership = (membership) => ({
    id: membership._id,
    user: membership.user
        ? {
            id: membership.user._id,
            name: membership.user.name,
            email: membership.user.email,
        }
        : null,
    role: membership.role,
    createdAt: membership.createdAt,
});

export const getWorkspaceMembers = async (req, res) => {
    try {
        const memberships = await Membership.find({
            workspace: req.params.workspaceId,
        }).populate('user', 'name email');

        return res.status(200).json({
            success: true,
            count: memberships.length,
            members: memberships.map(serializeMembership),
        });
    } catch (error) {
        console.error('Fetch workspace members error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch workspace members',
        });
    }
};

export const addWorkspaceMember = async (req, res) => {
    try {
        const user = await User.findOne({ email: req.body.email });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found',
            });
        }

        const membership = await Membership.create({
            user: user._id,
            workspace: req.params.workspaceId,
            role: 'MEMBER',
        });

        return res.status(201).json({
            success: true,
            message: 'Member added successfully',
            member: serializeMembership({ ...membership.toObject(), user }),
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'User is already a workspace member',
            });
        }

        console.error('Add workspace member error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to add workspace member',
        });
    }
};

export const updateWorkspaceMember = async (req, res) => {
    let session;
    let updatedMembership;

    try {
        session = await mongoose.startSession();
        await session.withTransaction(async () => {
            const membership = await Membership.findOne({
                _id: req.params.memberId,
                workspace: req.params.workspaceId,
            }).session(session);

            if (!membership) {
                const error = new Error('Workspace member not found');
                error.status = 404;
                throw error;
            }

            const { role } = req.body;
            if (membership.role === 'OWNER' && role === 'MEMBER') {
                const ownerCount = await Membership.countDocuments({
                    workspace: req.params.workspaceId,
                    role: 'OWNER',
                }).session(session);

                if (ownerCount <= 1) {
                    const error = new Error('A workspace must have at least one owner');
                    error.status = 400;
                    throw error;
                }
            }

            membership.role = role;
            await membership.save({ session });

            const workspace = await Workspace.findById(req.params.workspaceId).session(session);
            if (!workspace) {
                const error = new Error('Workspace not found');
                error.status = 404;
                throw error;
            }

            if (role === 'OWNER') {
                workspace.owner = membership.user;
            } else if (workspace.owner.equals(membership.user)) {
                const nextOwner = await Membership.findOne({
                    workspace: req.params.workspaceId,
                    role: 'OWNER',
                    _id: { $ne: membership._id },
                }).session(session);
                workspace.owner = nextOwner.user;
            }

            // Serializes concurrent owner changes through the workspace document.
            workspace.updatedAt = new Date();
            await workspace.save({ session });
            updatedMembership = membership;
        });

        const member = await Membership.findById(updatedMembership._id)
            .populate('user', 'name email');
        return res.status(200).json({
            success: true,
            message: 'Member role updated successfully',
            member: serializeMembership(member),
        });
    } catch (error) {
        if (error.status) {
            return res.status(error.status).json({
                success: false,
                message: error.message,
            });
        }

        console.error('Update workspace member error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to update workspace member',
        });
    } finally {
        if (session) await session.endSession();
    }
};

export const removeWorkspaceMember = async (req, res) => {
    let session;

    try {
        session = await mongoose.startSession();
        let removedMembership;
        await session.withTransaction(async () => {
            const membership = await Membership.findOne({
                _id: req.params.memberId,
                workspace: req.params.workspaceId,
            }).session(session);

            if (!membership) {
                const error = new Error('Workspace member not found');
                error.status = 404;
                throw error;
            }

            const workspace = await Workspace.findById(req.params.workspaceId).session(session);
            if (!workspace) {
                const error = new Error('Workspace not found');
                error.status = 404;
                throw error;
            }

            if (membership.role === 'OWNER') {
                const ownerCount = await Membership.countDocuments({
                    workspace: req.params.workspaceId,
                    role: 'OWNER',
                }).session(session);

                if (ownerCount <= 1) {
                    const error = new Error('A workspace must have at least one owner');
                    error.status = 400;
                    throw error;
                }

                if (workspace.owner.equals(membership.user)) {
                    const nextOwner = await Membership.findOne({
                        workspace: req.params.workspaceId,
                        role: 'OWNER',
                        _id: { $ne: membership._id },
                    }).session(session);
                    workspace.owner = nextOwner.user;
                }
            }

            workspace.updatedAt = new Date();
            await workspace.save({ session });
            await Task.updateMany(
                {
                    workspace: req.params.workspaceId,
                    assignee: membership.user,
                },
                { $unset: { assignee: 1 } },
                { session }
            );
            removedMembership = membership._id;
            await membership.deleteOne({ session });
        });

        return res.status(200).json({
            success: true,
            message: 'Member removed successfully',
            memberId: removedMembership,
        });
    } catch (error) {
        if (error.status) {
            return res.status(error.status).json({
                success: false,
                message: error.message,
            });
        }

        console.error('Remove workspace member error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to remove workspace member',
        });
    } finally {
        if (session) await session.endSession();
    }
};
