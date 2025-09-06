import { useEffect, useState } from 'react';
import './styles.css';
import SearchBar from './components/SearchBar.jsx';
import WeatherCard from './components/WeatherCard.jsx';
import ForecastList from './components/ForecastList.jsx';
import Favorites from './components/Favorites.jsx';
import History from './components/History.jsx';
import {
  getWeatherByCity,
  getWeatherByCoords,
  getFavorites,
  addFavorite,
  deleteFavorite,
  getHistory,
} from './api.js';

export default function App() {
  const [data, setData] = useState(null);
  const [unit, setUnit] = useState('C');
  const [favorites, setFavorites] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    refreshLists();
  }, []);

  const refreshLists = async () => {
    try {
      const [fav, hist] = await Promise.all([getFavorites(), getHistory()]);
      setFavorites(fav);
      setHistory(hist);
    } catch {}
  };

  const searchCity = async (city) => {
    try {
      setLoading(true);
      setError('');
      const r = await getWeatherByCity(city);
      setData(r);
      refreshLists();
    } catch (e) {
      setError(e?.response?.data?.error || 'Failed to load weather');
    } finally {
      setLoading(false);
    }
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) return setError('Geolocation not supported');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          setLoading(true);
          setError('');
          const { latitude: lat, longitude: lon } = pos.coords;
          const r = await getWeatherByCoords(lat, lon);
          setData(r);
          refreshLists();
        } catch (e) {
          setError(e?.response?.data?.error || 'Failed to load weather');
        } finally {
          setLoading(false);
        }
      },
      () => setError('Location permission denied')
    );
  };

  const saveFavorite = async () => {
    if (!data?.location) return;
    const label = prompt('Favorite name (e.g., Home)');
    if (!label) return;

    const { name, country_code, lat, lon } = data.location;
    const payload = { label, city: name, country_code, lat, lon };
    await addFavorite(payload);
    refreshLists();
  };

  const deleteFav = async (id) => {
    await deleteFavorite(id);
    refreshLists();
  };

  const fromHistory = async (h) => {
    if (h.query.city) {
      searchCity(h.query.city);
    } else {
      setLoading(true);
      setError('');
      try {
        setData(await getWeatherByCoords(h.query.lat, h.query.lon));
      } catch (e) {
        setError('Failed to load');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="container">
      <div className="header">
        <div className="title">Weather Today</div>
        <div className="flex"></div>
        <button
          className="btn secondary"
          onClick={() => setUnit(unit === 'C' ? 'F' : 'C')}
        >
          Units: °{unit}
        </button>
      </div>

      <SearchBar onSearch={searchCity} onUseMyLocation={useMyLocation} />

      {loading && <div className="card">Loading…</div>}

      {error && (
        <div
          className="card"
          style={{ borderColor: '#ffffffff', background: '#ff0000ff' }}
        >
          {error}
        </div>
      )}

      {data && (
        <div className="row row-2">
          <div className="row">
            <WeatherCard
              data={data}
              unit={unit}
              onSaveFavorite={saveFavorite}
            />
            <ForecastList data={data} unit={unit} />
          </div>

          <div className="row">
            <Favorites
              items={favorites}
              onSelect={(f) =>
                getWeatherByCoords(f.lat, f.lon).then(setData)
              }
              onDelete={deleteFav}
            />
            <History items={history} onSelect={fromHistory} />
          </div>
        </div>
      )}

      {!data && (
        <div className="card empty">
          Search for a city or use your location to begin.
        </div>
      )}
    </div>
  );
}
