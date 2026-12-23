const express = require('express');
const router = express.Router();
const { createToken, safeEqual } = require('../session');

const MAX_FAILURES = 10;
const WINDOW_MS = 15 * 60 * 1000;
let failures = [];

// POST /api/login. The limit is global because the dashboard has a single admin.
router.post('/', (req, res) => {
  const now = Date.now();
  failures = failures.filter((t) => now - t < WINDOW_MS);
  if (failures.length >= MAX_FAILURES) {
    return res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' });
  }

  const { username = '', password = '' } = req.body || {};
  const userOk = safeEqual(username, process.env.DASHBOARD_USERNAME);
  const passOk = safeEqual(password, process.env.DASHBOARD_PASSWORD);
  if (!userOk || !passOk) {
    failures.push(now);
    return res.status(401).json({ error: 'Wrong username or password' });
  }

  res.json({ token: createToken(username) });
});

module.exports = router;
