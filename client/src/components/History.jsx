export default function History({ items, onSelect }) {
return (
<div className="card">
<div className="title">Recent searches</div>
{items.length === 0 && <div className="empty">No recent searches</div>}
<div className="row">
{items.map((h) => (
<button key={h._id} className="card" style={{ textAlign:'left' }}
onClick={() => onSelect(h)}>
<div><strong>{h.query.city || `${h.query.lat.toFixed(2)}, $
{h.query.lon.toFixed(2)}`}</strong></div>
<div className="small">{new Date(h.createdAt).toLocaleString()}</div>
</button>
))}
</div>
</div>
);
}
