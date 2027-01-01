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

async function removeImage(imagePath) {
  const used = await db.query('SELECT 1 FROM hotels WHERE image_path = $1', [imagePath]);
  if (used.rowCount === 0) fs.rm(path.join('.', imagePath), { force: true }, () => {});
}

app.get('/api/cities', async (req, res) => {
  const r = await db.query('SELECT city, COUNT(*) FROM hotels GROUP BY city ORDER BY city');
  res.json(r.rows);
});

app.get('/api/hotels', async (req, res) => {
  const q = req.query;
  const sorts = { new: 'id DESC', low: 'price ASC', high: 'price DESC', rating: 'rating DESC' };
  const where = `WHERE title ILIKE $1 AND price BETWEEN $2 AND $3
    AND ($4::int[] IS NULL OR FLOOR(rating)::int = ANY($4::int[]))
    AND ($5::text[] IS NULL OR city = ANY($5::text[]))`;
  const values = [
    `%${q.title || ''}%`, Number(q.minPrice) || 0, Number(q.maxPrice) || 99999999,
    q.ratings ? q.ratings.split(',').map(Number) : null,
    q.cities ? q.cities.split(',') : null,
  ];
  const list = await db.query(
    `SELECT * FROM hotels ${where} ORDER BY ${sorts[q.sort] || sorts.new} LIMIT $6 OFFSET $7`,
    [...values, parseInt(q.limit) || 5, parseInt(q.offset) || 0]
  );
  const count = await db.query(`SELECT COUNT(*) FROM hotels ${where}`, values);
  res.json({ hotels: list.rows, total: Number(count.rows[0].count) });
});

app.get('/api/hotels/:id', async (req, res) => {
  const result = await db.query('SELECT * FROM hotels WHERE id = $1', [req.params.id]);
  if (!result.rows[0]) return res.status(404).json({ error: 'Hotel not found' });
  res.json(result.rows[0]);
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

app.put('/api/hotels/:id', upload.single('image'), async (req, res) => {
  const body = req.body || {};
  const found = await db.query('SELECT * FROM hotels WHERE id = $1', [req.params.id]);
  const old = found.rows[0];
  const error = !old ? 'Hotel not found' : validate(body);
  if (error) {
    if (req.file) fs.unlinkSync(req.file.path);
    return res.status(old ? 400 : 404).json({ error });
  }
  const image = req.file ? '/uploads/' + req.file.filename : old.image_path;
  const { title, description, latitude, longitude, price } = body;
  const result = await db.query(
    `UPDATE hotels SET title=$1, description=$2, latitude=$3, longitude=$4,
     price=$5, image_path=$6 WHERE id=$7 RETURNING *`,
    [title, description, latitude, longitude, price, image, req.params.id]
  );
  if (req.file) await removeImage(old.image_path);
  res.json(result.rows[0]);
});

app.delete('/api/hotels/:id', async (req, res) => {
  const result = await db.query('DELETE FROM hotels WHERE id = $1 RETURNING *', [req.params.id]);
  if (!result.rows[0]) return res.status(404).json({ error: 'Hotel not found' });
  if (req.query.deleteImage === 'true') await removeImage(result.rows[0].image_path);
  res.json({ message: 'Hotel deleted' });
});

app.use((err, req, res, next) => {
  console.log(err.message);
  res.status(400).json({ error: err.message });
});

app.listen(5000, () => console.log('Server running'));