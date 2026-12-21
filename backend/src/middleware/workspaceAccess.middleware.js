import Membership from '../models/membership.model.js';

const loadWorkspaceMembership = async (req, res, next, requiredRole) => {
    try {
        const membership = await Membership.findOne({
            user: req.user.id,
            workspace: req.params.workspaceId,
        });

        if (!membership) {
            return res.status(404).json({
                success: false,
                message: 'Workspace not found',
            });
        }

        if (requiredRole && membership.role !== requiredRole) {
            return res.status(403).json({
                success: false,
                message: `Only workspace ${requiredRole.toLowerCase()}s can perform this action`,
            });
        }

        req.workspaceMembership = membership;
        return next();
    } catch (error) {
        return next(error);
    }
};

export const requireWorkspaceMember = (req, res, next) =>
    loadWorkspaceMembership(req, res, next);

export const requireWorkspaceOwner = (req, res, next) =>
    loadWorkspaceMembership(req, res, next, 'OWNER');
