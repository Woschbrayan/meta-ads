// PM2 process definition (used on the server)
module.exports = {
  apps: [{
    name: 'meta-ads',
    script: 'server.js',
    cwd: __dirname,
    instances: 1,
    exec_mode: 'fork',
    max_memory_restart: '300M',
    env: { NODE_ENV: 'production' },
    out_file: '/root/projects/logs/meta-ads.out.log',
    error_file: '/root/projects/logs/meta-ads.err.log',
    time: true,
  }],
};
