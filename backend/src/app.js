import express from "express";
import cookieParser from 'cookie-parser';
import corsMiddleware from './middleware/cors.middleware.js';
import authRoutes from './routes/auth.routes.js';
import workspaceRoutes from './routes/workspace.routes.js'
import taskRoutes from './routes/task.routes.js'
const app=express();

app.use(corsMiddleware);
app.use(express.json())
app.use(cookieParser())
app.use('/api/auth',authRoutes);
app.use('/api/workspaces', workspaceRoutes);
app.use('/api/tasks', taskRoutes);

app.get('/',(req,res)=>{
    res.status(200).json({
        success:true,
        message:"NEXORA API is running"
    });
});

app.use((req, res) => {
    return res.status(404).json({
        success: false,
        message: 'Route not found',
    });
});

app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);

    const status = Number.isInteger(error.status) ? error.status : 500;
    if (status >= 500) {
        console.error('Unhandled API error:', error.name || 'Error');
    }

    return res.status(status).json({
        success: false,
        message: error.type === 'entity.parse.failed'
            ? 'Invalid JSON request body'
            : status >= 500
                ? 'Internal server error'
                : error.message || 'Request failed',
    });
});

export default app;
