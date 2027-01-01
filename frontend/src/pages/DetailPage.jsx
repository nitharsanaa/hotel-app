import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { API } from '../store';

function distance(a, b, c, d) {
  const r = Math.PI / 180;
  const x = Math.sin(((c - a) * r) / 2) ** 2 +
    Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2;
  return (12742 * Math.asin(Math.sqrt(x))).toFixed(0);
}

export default function DetailPage() {
  const { id } = useParams();
  const [hotel, setHotel] = useState(null);
  const [me, setMe] = useState(null);

  useEffect(() => {
    fetch(`${API}/api/hotels/${id}`).then((res) => res.json()).then(setHotel)
      .catch(() => setHotel({ error: 'Could not load hotel' }));
    navigator.geolocation?.getCurrentPosition((p) => setMe(p.coords));
  }, [id]);

  if (!hotel) return <p className="box">Loading...</p>;
  if (hotel.error) return <p className="box">{hotel.error}</p>;

  const lat = Number(hotel.latitude);
  const lon = Number(hotel.longitude);
  const map = `https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.02},${lat - 0.02},${lon + 0.02},${lat + 0.02}&layer=mapnik&marker=${lat},${lon}`;

  return (
    <div className="box">
      <Helmet>
        <title>{hotel.title}</title>
        <meta name="description" content={hotel.description.slice(0, 150)} />
      </Helmet>
      <Link to="/">Back</Link>
      <h2>{hotel.title}</h2>
      <img src={API + hotel.image_path} alt={hotel.title} />
      <p>{hotel.description}</p>
      <h3>₹{hotel.price}</h3>
      <p>Location: {lat}, {lon}</p>
      {me && <p>{distance(me.latitude, me.longitude, lat, lon)} km from you (straight line)</p>}
      <iframe title={`Map of ${hotel.title}`} src={map} />
    </div>
  );
}