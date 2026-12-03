import app from './app.js';
import { env } from './config/env.js';
import connectDB from './config/database.js'

await connectDB();

app.listen(env.PORT, () => {
    console.log(`NEXORA server running on port ${env.PORT}`);
    console.log(`Environment: ${env.NODE_ENV}`);
});