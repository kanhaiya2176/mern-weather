import express from 'express';
import axios from 'axios';
import Search from '../models/Search.js';
import Favorite from '../models/favorite.js';

const router = express.Router();

const roundCoord = (n) => Math.round(n * 100) / 100;
const keyFromQuery = ({ city, lat, lon }) =>
  city ? `city:${city.trim().toLowerCase()}` : `coords:${roundCoord(lat)},${roundCoord(lon)}`;

// --- Helpers ---
async function geocodeCity(city) {
  const url = 'https://geocoding-api.open-meteo.com/v1/search';
  const { data } = await axios.get(url, {
    params: { name: city, count: 1, language: 'en', format: 'json' }
  });
  if (!data?.results?.length) return null;
  const r = data.results[0];
  return { name: r.name, country_code: r.country_code, lat: r.latitude, lon: r.longitude, timezone: r.timezone };
}

async function fetchWeather(lat, lon, timezone = 'auto') {
  const url = 'https://api.open-meteo.com/v1/forecast';
  const params = {
    latitude: lat,
    longitude: lon,
    timezone,
    current: [
      'temperature_2m','relative_humidity_2m','apparent_temperature','wind_speed_10m','weather_code'
    ].join(','),
    hourly: ['temperature_2m','weather_code'].join(','),
    daily: [
      'weather_code','temperature_2m_max','temperature_2m_min',
      'apparent_temperature_max','apparent_temperature_min',
      'sunrise','sunset','precipitation_sum'
    ].join(',')
  };
  const { data } = await axios.get(url, { params });
  return data;
}

function normalizePayload(geo, data) {
  const { current, daily, hourly, timezone } = data;

  const days = (daily?.time || []).map((date, i) => ({
    date,
    code: daily.weather_code?.[i],
    tMax: daily.temperature_2m_max?.[i],
    tMin: daily.temperature_2m_min?.[i],
    feelsMax: daily.apparent_temperature_max?.[i],
    feelsMin: daily.apparent_temperature_min?.[i],
    sunrise: daily.sunrise?.[i],
    sunset: daily.sunset?.[i],
    precip: daily.precipitation_sum?.[i]
  }));

  return {
    location: {
      name: geo?.name || null,
      country_code: geo?.country_code || null,
      lat: geo?.lat,
      lon: geo?.lon,
      timezone: timezone || geo?.timezone || 'auto'
    },
    current: current ? {
      temperature: current.temperature_2m,
      humidity: current.relative_humidity_2m,
      apparent_temperature: current.apparent_temperature,
      wind_speed: current.wind_speed_10m,
      code: current.weather_code
    } : null,
    daily: days,
    hourly: hourly?.time?.map((t, i) => ({
      time: t, temp: hourly.temperature_2m?.[i], code: hourly.weather_code?.[i]
    })).filter((_, i) => i % 3 === 0) || []
  };
}

// --- Routes ---

// Weather API
router.get('/weather', async (req, res) => {
  try {
    const { city, lat, lon } = req.query;
    if (!city && (lat === undefined || lon === undefined)) {
      return res.status(400).json({ error: 'Provide ?city=NAME or ?lat=..&lon=..' });
    }

    let geo = null;
    if (city) {
      geo = await geocodeCity(city);
      if (!geo) return res.status(404).json({ error: 'City not found' });
    } else {
      geo = { lat: Number(lat), lon: Number(lon), name: null, country_code: null, timezone: 'auto' };
    }

    const key = keyFromQuery({ city, lat: geo.lat, lon: geo.lon });
    const cached = await Search.findOne({ key }).lean();
    if (cached?.data) return res.json({ cached: true, ...cached.data });

    const raw = await fetchWeather(geo.lat, geo.lon, geo.timezone || 'auto');
    const payload = normalizePayload(geo, raw);

    await Search.create({ key, query: { city: city || null, lat: geo.lat, lon: geo.lon }, data: payload });

    res.json({ cached: false, ...payload });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch weather' });
  }
});

// Favorites
router.get('/favorites', async (_req, res) => {
  const items = await Favorite.find().sort({ createdAt: -1 }).lean();
  res.json(items);
});

router.post('/favorites', async (req, res) => {
  const { label, city, country_code, lat, lon } = req.body || {};
  if (!label || typeof lat !== 'number' || typeof lon !== 'number') {
    return res.status(400).json({ error: 'label, lat, lon are required' });
  }
  const item = await Favorite.create({ label, city: city || null, country_code: country_code || null, lat, lon });
  res.status(201).json(item);
});

router.delete('/favorites/:id', async (req, res) => {
  await Favorite.findByIdAndDelete(req.params.id);
  res.status(204).end();
});

// History
router.get('/history', async (_req, res) => {
  const items = await Search.find({}, { key: 1, query: 1, createdAt: 1 })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  const seen = new Set();
  const unique = [];
  for (const i of items) {
    if (!seen.has(i.key)) {
      seen.add(i.key);
      unique.push(i);
    }
    if (unique.length >= 10) break;
  }

  res.json(unique);
});

export default router;
