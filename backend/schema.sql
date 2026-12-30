CREATE TABLE hotels (
  id SERIAL PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  latitude DECIMAL(9,6) NOT NULL,
  longitude DECIMAL(9,6) NOT NULL,
  price DECIMAL(10,2) NOT NULL CHECK (price > 0),
  image_path TEXT NOT NULL
);

INSERT INTO hotels (title, description, latitude, longitude, price, image_path)
SELECT 'Hotel ' || n, 'Clean rooms near city centre', 13.0827, 80.2707,
       1000 + n * 250, '/uploads/sample.jpg'
FROM generate_series(1, 12) AS n;