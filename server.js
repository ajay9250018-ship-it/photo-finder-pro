const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '500mb' }));
app.use(express.urlencoded({ extended: true, limit: '500mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// No file size limit (supports KB to hundreds of MB)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed!'), false);
  }
});

let users = [
  { email: process.env.ADMIN_EMAIL || 'admin@photofinderpro.com', role: 'admin', coins: Infinity },
  { email: 'demo@user.com', role: 'user', coins: 5 }
];

app.post('/api/search', upload.single('photo'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image file uploaded.' });

    const sizeLabel = req.file.size > 1024 * 1024
      ? `${(req.file.size / (1024 * 1024)).toFixed(2)} MB`
      : `${(req.file.size / 1024).toFixed(1)} KB`;

    fs.unlink(req.file.path, () => {});

    return res.json({
      status: 'success',
      uploadedFile: { name: req.file.originalname, size: sizeLabel, mimetype: req.file.mimetype },
      notice: 'Connect an authorized public visual search API in server.js for live public results.',
      results: []
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/payments/razorpay/verify', (req, res) => {
  const { planCoins, email } = req.body;
  const user = users.find(u => u.email === email);
  if (user && user.role !== 'admin') user.coins += Number(planCoins || 0);
  res.json({ verified: true, coinsAdded: planCoins });
});

app.get('/api/admin/stats', (req, res) => {
  res.json({
    totalUsers: users.length,
    adminEmail: process.env.ADMIN_EMAIL || 'admin@photofinderpro.com',
    users
  });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => console.log(`Photo Finder Pro running on http://localhost:${PORT}`));
