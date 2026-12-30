require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
const app = express();
const db = new Pool();
app.use(cors());
app.use('/uploads', express.static('uploads'));
const upload = multer({
  storage: multer.diskStorage({
    destination: 'uploads',
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
  }),
  limits: { fileSize: 2 * 1024 * 1024 }, 
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only images allowed'));
  },
});
function validate({ title, description, latitude, longitude, price }) {
  if (!title?.trim() || title.length > 100) return 'Title required (max 100)';
  if (!description?.trim()) return 'Description required';
  if (!latitude || !(Math.abs(latitude) <= 90)) return 'Invalid latitude';
  if (!longitude || !(Math.abs(longitude) <= 180)) return 'Invalid longitude';
  if (!(price > 0 && price < 100000000)) return 'Invalid price';
  return null;
}

app.get('/api/hotels', async (req, res) => {
  const title = req.query.title || '';
  const min = Number(req.query.minPrice) || 0;
  const max = Number(req.query.maxPrice) || 99999999;
  const limit = parseInt(req.query.limit) || 5;
  const offset = parseInt(req.query.offset) || 0;

  const where = 'WHERE title ILIKE $1 AND price BETWEEN $2 AND $3';
  const values = [`%${title}%`, min, max];

  const list = await db.query(
    `SELECT * FROM hotels ${where} ORDER BY id DESC LIMIT $4 OFFSET $5`,
    [...values, limit, offset]
  );
  const count = await db.query(`SELECT COUNT(*) FROM hotels ${where}`, values);
  res.json({ hotels: list.rows, total: Number(count.rows[0].count) });
});
app.post('/api/hotels', upload.single('image'), async (req, res) => {
  const body = req.body || {};
  const error = !req.file ? 'Image required' : validate(body);
  if (error) {
    if (req.file) fs.unlinkSync(req.file.path); 
    return res.status(400).json({ error });
  }
  const { title, description, latitude, longitude, price } = body;
  const result = await db.query(
    `INSERT INTO hotels (title, description, latitude, longitude, price, image_path)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [title, description, latitude, longitude, price, '/uploads/' + req.file.filename]
  );
  res.status(201).json(result.rows[0]);
});
app.use((err, req, res, next) => {
  res.status(400).json({ error: err.message });
});
app.listen(5000, () => console.log('Server running'));