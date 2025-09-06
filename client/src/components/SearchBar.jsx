import { useState } from 'react';
export default function SearchBar({ onSearch, onUseMyLocation }) {
    const [q, setQ] = useState('');
    const doSearch = () => {
        if (q.trim()) onSearch(q.trim());
    };
    const onKey = (e) => { if (e.key === 'Enter') doSearch(); };
return (
    <div className="card" style={{ display:'flex', gap:10 }}>
    <input placeholder="Search city…" value={q}onChange={e=>setQ(e.target.value)} onKeyDown={onKey} />
    <button className="btn" onClick={doSearch}>Search</button>
    <button className="btn secondary" onClick={onUseMyLocation}>Use mylocation</button>
    </div>
);
}