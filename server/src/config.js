// Fail at startup with a clear message instead of running half-configured.
const REQUIRED = [
  'BOT_TOKEN',
  'DATABASE_URL',
  'ADMIN_USERNAMES',
  'DASHBOARD_USERNAME',
  'DASHBOARD_PASSWORD',
  'SESSION_SECRET',
];

function checkConfig() {
  const missing = REQUIRED.filter((name) => !process.env[name]?.trim());
  if (missing.length > 0) {
    console.error(`Missing environment variables: ${missing.join(', ')}`);
    process.exit(1);
  }
  if (process.env.SESSION_SECRET.length < 32) {
    console.error('SESSION_SECRET must be at least 32 characters');
    process.exit(1);
  }
}

module.exports = { checkConfig };
