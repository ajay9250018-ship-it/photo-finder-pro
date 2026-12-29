const crypto = require('crypto');

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'Ajay9250018@gmail.com').trim().toLowerCase();
const ADMIN_PIN = String(process.env.ADMIN_PIN || 'Ajay//93894-=/').trim();

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

let users = [
  { email: ADMIN_EMAIL, role: 'admin', coins: Infinity },
  { email: 'demo@user.com', role: 'user', coins: 5 }
];

// Gmail + Secret PIN check for Owner Unlimited Free mode
app.post('/api/auth/owner-unlock', (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const pin = String(req.body.pin || '').trim();

  if (email !== ADMIN_EMAIL || !safeEqual(pin, ADMIN_PIN)) {
    return res.status(403).json({
      ok: false,
      error: 'Invalid Gmail or Owner PIN.'
    });
  }

  return res.json({
    ok: true,
    role: 'admin',
    coins: 'unlimited',
    email: ADMIN_EMAIL
  });
});
