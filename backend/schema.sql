CREATE TABLE IF NOT EXISTS hotels (
  id SERIAL PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  latitude DECIMAL(9,6) NOT NULL,
  longitude DECIMAL(9,6) NOT NULL,
  price DECIMAL(10,2) NOT NULL CHECK (price > 0),
  image_path TEXT NOT NULL
);
ALTER TABLE hotels ADD COLUMN IF NOT EXISTS city VARCHAR(50) NOT NULL DEFAULT 'Other';
ALTER TABLE hotels ADD COLUMN IF NOT EXISTS rating DECIMAL(2,1) NOT NULL DEFAULT 0;
ALTER TABLE hotels ADD COLUMN IF NOT EXISTS reviews INT NOT NULL DEFAULT 0;

INSERT INTO hotels (title, description, latitude, longitude, price, image_path)
SELECT * FROM (VALUES
 ('Mountain Stay','Hill view rooms in Ooty.',11.4102,76.6950,2500,'/uploads/mountain.jpg'),
 ('Grand Palace','Royal rooms in Mysore.',12.3052,76.6552,5500,'/uploads/palace.jpg'),
 ('Beach Resort','Sea facing resort.',12.6269,80.1927,4800,'/uploads/beach.jpg'),
 ('Lake View Inn','Stay near Kodaikanal lake.',10.2381,77.4892,3200,'/uploads/lake.jpg'),
 ('City Comfort','Budget rooms in Chennai.',13.0827,80.2707,1500,'/uploads/city.jpg'),
 ('Tea Garden Retreat','Tea estate stay in Munnar.',10.0889,77.0595,3900,'/uploads/tea.jpg'),
 ('Sunrise Residency','Sunrise view at Kanyakumari.',8.0883,77.5385,2200,'/uploads/sunrise.jpg'),
 ('Forest Nest','Cottages in Yercaud.',11.7748,78.2097,2800,'/uploads/forest.jpg')
) AS v WHERE NOT EXISTS (SELECT 1 FROM hotels);

UPDATE hotels SET city = CASE title
  WHEN 'Mountain Stay' THEN 'Ooty' WHEN 'Grand Palace' THEN 'Mysore'
  WHEN 'Beach Resort' THEN 'Mahabalipuram' WHEN 'Lake View Inn' THEN 'Kodaikanal'
  WHEN 'City Comfort' THEN 'Chennai' WHEN 'Tea Garden Retreat' THEN 'Munnar'
  WHEN 'Sunrise Residency' THEN 'Kanyakumari' WHEN 'Forest Nest' THEN 'Yercaud'
  ELSE city END,
  rating = 3 + (id % 3) * 0.8, reviews = 40 + id * 17
WHERE city = 'Other' AND title IN ('Mountain Stay','Grand Palace','Beach Resort',
  'Lake View Inn','City Comfort','Tea Garden Retreat','Sunrise Residency','Forest Nest');