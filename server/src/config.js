const isSet = (name) => Boolean(process.env[name]?.trim());

const DASHBOARD_SETTINGS = ['DASHBOARD_USERNAME', 'DASHBOARD_PASSWORD', 'SESSION_SECRET'];

// The dashboard stays locked until its own login is configured; the bot runs either way.
function dashboardEnabled() {
  return DASHBOARD_SETTINGS.every(isSet) && process.env.SESSION_SECRET.length >= 32;
}

function checkConfig() {
  const missing = ['BOT_TOKEN', 'DATABASE_URL'].filter((name) => !isSet(name));
  if (missing.length > 0) {
    console.error(`Missing environment variables: ${missing.join(', ')}`);
    process.exit(1);
  }
  if (!isSet('ADMIN_USERNAMES')) {
    console.warn('ADMIN_USERNAMES is not set: nobody has admin access in the bot');
  }
  if (!dashboardEnabled()) {
    console.warn(
      `Dashboard LOCKED: set ${DASHBOARD_SETTINGS.join(', ')} (SESSION_SECRET needs 32+ characters)`
    );
  }
}

module.exports = { checkConfig, dashboardEnabled };
