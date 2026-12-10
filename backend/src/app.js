import express from "express";
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth.routes.js';
import workspaceRoutes from './routes/workspace.routes.js'
const app=express();

app.use(express.json())
app.use(cookieParser())
app.use('/api/auth',authRoutes);
app.use('/api/workspaces', workspaceRoutes);

app.get('/',(req,res)=>{
    res.status(200).json({
        success:true,
        message:"NEXORA API is running"
    });
});

export default app;