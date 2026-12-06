
import mongoose from 'mongoose';
import Workspace from '../models/workspace.model.js';
import Membership from '../models/membership.model.js';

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
