const allowedTransitions = {
    TODO: ['IN_PROGRESS'],
    IN_PROGRESS: ['IN_REVIEW'],
    IN_REVIEW: ['IN_PROGRESS', 'COMPLETED'],
    COMPLETED: [],
};

export const isAllowedTaskStatusTransition = (currentStatus, nextStatus) =>
    currentStatus === nextStatus || allowedTransitions[currentStatus]?.includes(nextStatus) === true;
