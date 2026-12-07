const { spawn } = require('node:child_process');
const path = require('node:path');

const projectRoot = path.resolve(__dirname, '..');
const processes = [
    {
        name: 'frontend',
        cwd: path.join(projectRoot, 'frontend'),
        script: path.join(projectRoot, 'frontend', 'node_modules', 'vite', 'bin', 'vite.js'),
        args: ['--host', '127.0.0.1'],
    },
    {
        name: 'backend',
        cwd: path.join(projectRoot, 'backend'),
        script: path.join(projectRoot, 'backend', 'node_modules', 'nodemon', 'bin', 'nodemon.js'),
        args: ['src/server.js'],
    },
].map((entry) => ({
    ...entry,
    child: spawn(process.execPath, [entry.script, ...entry.args], {
        cwd: entry.cwd,
        env: process.env,
        stdio: 'inherit',
    }),
}));

let stopping = false;

function shutdown(exitCode) {
    if (stopping) return;
    stopping = true;
    const active = processes.filter(({ child }) => child.exitCode === null && child.signalCode === null);
    if (!active.length) {
        process.exitCode = exitCode;
        return;
    }

    for (const { child } of active) child.kill('SIGTERM');
    const forceExit = setTimeout(() => {
        for (const { child } of processes) {
            if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
        }
        process.exit(exitCode);
    }, 3000);
    forceExit.unref();

    Promise.all(processes.map(({ child }) => new Promise((resolve) => {
        if (child.exitCode !== null || child.signalCode !== null) resolve();
        else child.once('close', resolve);
    }))).then(() => {
        clearTimeout(forceExit);
        process.exitCode = exitCode;
    });
}

for (const { name, child } of processes) {
    child.on('error', (error) => {
        console.error(`[${name}] No se pudo iniciar: ${error.message}`);
        shutdown(1);
    });
    child.on('exit', (code, signal) => {
        if (!stopping) {
            console.error(`[${name}] Se detuvo${signal ? ` por ${signal}` : ` con código ${code}`}.`);
            shutdown(code || 1);
        }
    });
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
