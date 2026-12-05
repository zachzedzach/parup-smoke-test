const { execFileSync } = require('node:child_process');
const path = require('node:path');
execFileSync('python3', [path.join(__dirname, 'build-smoke-test-2026.py')], { stdio: 'inherit' });
