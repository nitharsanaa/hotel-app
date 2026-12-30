require('dotenv').config();  
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();       
const db = new Pool();       
app.use(cors());             
app.use('/uploads', express.static('uploads')); 


app.get('/api/hotels', async (req, res) => {
  const result = await db.query('SELECT * FROM hotels ORDER BY id');
  res.json(result.rows);
});

app.listen(5000, () => console.log('Server running'));