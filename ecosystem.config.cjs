const path = require('node:path');

try {
  require('dotenv').config({ path: path.join(__dirname, '.env') });
} catch {
  // Next.js also loads .env directly at runtime
}

module.exports = {
  apps: [
    {
      name: 'kaptai',
      cwd: __dirname,
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3009 -H 0.0.0.0',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '768M',
      env: {
        NODE_ENV: 'production',
        PORT: '3009',
        HOSTNAME: '0.0.0.0',
      },
    },
  ],
};
