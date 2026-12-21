import app from './app.js';
import { env, validateEnv } from './config/env.js';
import connectDB from './config/database.js'

try {
    validateEnv();
    await connectDB();

    app.listen(env.PORT, () => {
        console.log(`NEXORA server running on port ${env.PORT}`);
        console.log(`Environment: ${env.NODE_ENV}`);
    });
} catch (error) {
    console.error(error.message);
    process.exit(1);
}
