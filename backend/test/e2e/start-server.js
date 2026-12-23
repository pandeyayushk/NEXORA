import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { MongoMemoryReplSet } from 'mongodb-memory-server';

// This launcher never reads MONGODB_URI from the process environment or .env.
let replicaSet;
let child;
let childExit;
try {
    replicaSet = await MongoMemoryReplSet.create({
        binary: { downloadDir: fileURLToPath(new URL('../../node_modules/.cache/mongodb-memory-server/', import.meta.url)) },
        replSet: { count: 1, storageEngine: 'wiredTiger' },
    });
    const runtimeEnv = Object.fromEntries(
        ['PATH', 'Path', 'SystemRoot', 'WINDIR', 'TEMP', 'TMP', 'PATHEXT']
            .filter((key) => process.env[key] !== undefined)
            .map((key) => [key, process.env[key]]),
    );
    child = spawn(process.execPath, [fileURLToPath(new URL('../../src/server.js', import.meta.url))], {
        // Run outside backend/ so dotenv cannot discover or read backend/.env.
        cwd: fileURLToPath(new URL('./', import.meta.url)),
        stdio: 'inherit',
        env: {
            ...runtimeEnv,
            NODE_ENV: 'test',
            PORT: '5101',
            CLIENT_ORIGINS: 'http://127.0.0.1:5174',
            MONGODB_URI: replicaSet.getUri('nexora_e2e'),
            JWT_SECRET: 'local-playwright-only-secret-not-for-production',
            JWT_ACCESS_EXPIRES_IN: '15m',
            COOKIE_SAME_SITE: 'lax',
        },
    });
    childExit = new Promise((resolve) => {
        child.once('exit', (code) => resolve({ code }));
        child.once('error', (error) => resolve({ error }));
    });
    const stopChild = () => { if (child.exitCode === null) child.kill(); };
    process.once('SIGINT', stopChild);
    process.once('SIGTERM', stopChild);

    for (;;) {
        if (child.exitCode !== null) throw new Error('Isolated E2E API process exited before becoming ready');
        try {
            if ((await fetch('http://127.0.0.1:5101/')).ok) break;
        } catch { /* Poll the explicit local health endpoint until ready. */ }
        await new Promise((resolve) => setTimeout(resolve, 100));
    }
    const exit = await childExit;
    if ('error' in exit) throw exit.error;
    process.exitCode = exit.code ?? 0;
} finally {
    if (child && child.exitCode === null) child.kill();
    if (childExit) await childExit.catch(() => undefined);
    if (replicaSet) await replicaSet.stop();
}
