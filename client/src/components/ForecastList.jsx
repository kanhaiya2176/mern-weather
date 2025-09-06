export default function ForecastList({ data, unit }) {
if (!data?.hourly?.length) return null;
const toF = (c) => (c * 9) / 5 + 32;
const t = (n) => unit === 'F' ? Math.round(toF(n)) : Math.round(n);
const u = unit === 'F' ? '°F' : '°C';
return (
<div className="card">
<div className="title">Next Hours</div>
<div className="grid-forecast">
{data.hourly.slice(0, 16).map((h) => (
<div key={h.time} className="card" style={{ padding:12 }}>
<div className="small">{new Date(h.time).toLocaleTimeString([], {
hour: '2-digit', minute: '2-digit' })}</div>
<div style={{ fontSize: 20 }}>{t(h.temp)}{u}</div>
</div>
))}
</div>
</div>
);
}
