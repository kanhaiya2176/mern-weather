export default function Favorites({ items, onSelect, onDelete }) {
return (
<div className="card">
<div className="title">Favorites</div>
{items.length === 0 && <div className="empty">No favorites yet</div>}
<div className="row">
{items.map((f) => (
<div key={f._id} className="spread card" style={{ padding:12 }}>
<div>
<div><strong>{f.label}</strong> — {f.city || 'coords'}</div>
<div className="small">{f.lat.toFixed(2)}, {f.lon.toFixed(2)}</div>
</div>
<div className="flex">
<button className="btn" onClick={() => onSelect(f)}>View</button>
<button className="btn secondary" onClick={() => onDelete(f._id)}
>Delete</button>
</div>
</div>
))}
</div>
</div>
);
}