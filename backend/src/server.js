import app from './app.js';
import mongoose from 'mongoose';
import { env, validateEnv } from './config/env.js';
import connectDB from './config/database.js'

try {
    validateEnv();
    await connectDB();

    const server = app.listen(env.PORT, () => {
        console.log(`NEXORA server running on port ${env.PORT}`);
        console.log(`Environment: ${env.NODE_ENV}`);
    });
    let shuttingDown = false;
    const shutdown = (signal) => {
        if (shuttingDown) return;
        shuttingDown = true;
        console.log(`Received ${signal}; closing server`);
        server.close(async (error) => {
            try {
                await mongoose.disconnect();
            } catch {
                console.error('MongoDB disconnect failed during shutdown');
            }
            if (error) {
                console.error('HTTP server shutdown failed');
                process.exitCode = 1;
            }
        });
    };
    process.once('SIGINT', () => shutdown('SIGINT'));
    process.once('SIGTERM', () => shutdown('SIGTERM'));
} catch (error) {
    console.error(error.message);
    process.exit(1);
}
