import { format } from 'date-fns';
const codeToEmoji = (code) => {
// Simplified WMO code mapping
if (code === 0) return ' ';
if ([1,2,3].includes(code)) return ' ';
if ([45,48].includes(code)) return ' ';
if ([51,53,55].includes(code)) return ' ';
if ([61,63,65,80,81,82].includes(code)) return ' ';
if ([66,67].includes(code)) return ' ';
if ([71,73,75,77,85,86].includes(code)) return ' ';
if ([95,96,99].includes(code)) return ' ';
return ' ';
};
export default function WeatherCard({ data, unit, onSaveFavorite }) {
if (!data) return null;
const { location, current } = data;
const toF = (c) => (c * 9) / 5 + 32;
const t = (n) => unit === 'F' ? Math.round(toF(n)) : Math.round(n);
const u = unit === 'F' ? '°F' : '°C';
return (
<div className="card">
<div className="header">
<div>
<div className="title">{location?.name || 'Selected location'}</div>
<div className="small">{location?.country_code || ''} ·
{location?.lat?.toFixed(2)}, {location?.lon?.toFixed(2)} ·
{location?.timezone}</div>
</div>
<div className="flex">
<span className="badge">{new Date().toLocaleString()}</span>
<button className="btn" onClick={onSaveFavorite}>Save to Favorites</
button>
</div>
</div>
{current && (
<div className="spread" style={{ marginTop: 10 }}>
<div className="flex">
<span className="icon" aria-hidden>{codeToEmoji(current.code)}</
span>
<div style={{ fontSize: 36, fontWeight: 800 }}
>{t(current.temperature)}{u}</div>
</div>
<div className="flex small">
<div>Feels {t(current.apparent_temperature)}{u}</div>
<div>· Humidity {current.humidity}%</div>
<div>· Wind {Math.round(current.wind_speed)} km/h</div>
11
</div>
</div>
)}
<hr />
<div className="grid-forecast">
{data.daily?.map(d => (
<div key={d.date} className="card" style={{ padding:12 }}>
<div className="small">{format(new Date(d.date), 'EEE dd MMM')}</
div>
<div style={{ fontSize: 24 }}>{codeToEmoji(d.code)}</div>
<div className="small">{t(d.tMax)}{u} / {t(d.tMin)}{u}</div>
<div className="small"> {new
Date(d.sunrise).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
· {new Date(d.sunset).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
</div>
))}
</div>
</div>
);
}