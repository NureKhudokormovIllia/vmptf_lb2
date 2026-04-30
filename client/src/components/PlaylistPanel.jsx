import { useEffect, useState } from 'react';

export default function PlaylistPanel({ currentTrackId, onSelectTrack }) {
  const [playlists,  setPlaylists]  = useState([]);
  const [name,       setName]       = useState('');
  const [openId,     setOpenId]     = useState(null);
  const [plTracks,   setPlTracks]   = useState([]);

  const load = () =>
    fetch('http://localhost:5000/api/playlists')
      .then(r => r.json()).then(setPlaylists);

  useEffect(() => { load(); }, []);

  const openPlaylist = async (pl) => {
    if (openId === pl.id) { setOpenId(null); setPlTracks([]); return; }
    setOpenId(pl.id);
    if (!pl.tracks.length) { setPlTracks([]); return; }

    const allTracks = await fetch('http://localhost:5000/api/tracks')
      .then(r => r.json());
    setPlTracks(allTracks.filter(t => pl.tracks.includes(t.id)));
  };

  const create = async () => {
    if (!name.trim()) return;
    await fetch('http://localhost:5000/api/playlists', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    setName('');
    load();
  };

  const addTrack = async (plId) => {
    if (!currentTrackId) return alert('Оберіть трек!');
    const r = await fetch(`http://localhost:5000/api/playlists/${plId}/tracks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trackId: currentTrackId }),
    });
    const updated = await r.json();
    setPlaylists(prev => prev.map(p => p.id === plId ? updated : p));
    if (openId === plId) {
      const allTracks = await fetch('http://localhost:5000/api/tracks').then(r => r.json());
      setPlTracks(allTracks.filter(t => updated.tracks.includes(t.id)));
    }
  };

  const removeTrack = async (plId, trackId) => {
    const r = await fetch(`http://localhost:5000/api/playlists/${plId}/tracks/${trackId}`, {
      method: 'DELETE',
    });
    const updated = await r.json();
    setPlaylists(prev => prev.map(p => p.id === plId ? updated : p));
    setPlTracks(prev => prev.filter(t => t.id !== trackId));
  };

  const removePlaylist = async (plId) => {
    await fetch(`http://localhost:5000/api/playlists/${plId}`, { method: 'DELETE' });
    if (openId === plId) { setOpenId(null); setPlTracks([]); }
    load();
  };

  function fmt(sec) {
    return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  }

  return (
    <div className='playlist-panel'>
      <h3>Плейлисти</h3>

      <div className='pl-create'>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder='Назва плейлиста'
          onKeyDown={e => e.key === 'Enter' && create()}
        />
        <button onClick={create}>+</button>
      </div>

      {playlists.map(pl => (
        <div key={pl.id} className='pl-group'>
          {}
          <div className='pl-item'>
            <span
              className='pl-name'
              onClick={() => openPlaylist(pl)}
              title='Відкрити плейлист'
            >
              {openId === pl.id ? '▾' : '▸'} {pl.name}
              <em className='pl-count'>{pl.tracks.length}</em>
            </span>
            <button onClick={() => addTrack(pl.id)} title='Додати поточний трек'>＋</button>
            <button onClick={() => removePlaylist(pl.id)} title='Видалити плейлист'>✕</button>
          </div>

          {}
          {openId === pl.id && (
            <div className='pl-tracks'>
              {plTracks.length === 0
                ? <p className='pl-empty'>Порожньо</p>
                : plTracks.map(t => (
                  <div key={t.id} className='pl-track-item'>
                    <img
                      src={'http://localhost:5000' + t.cover}
                      alt=''
                      className='pl-track-cover'
                    />
                    <div className='pl-track-info' onClick={() => onSelectTrack?.(t)}>
                      <span className='pl-track-title'>{t.title}</span>
                      <span className='pl-track-artist'>{t.artist} · {fmt(t.duration)}</span>
                    </div>
                    <button
                      className='pl-track-remove'
                      onClick={() => removeTrack(pl.id, t.id)}
                      title='Видалити з плейлиста'
                    >✕</button>
                  </div>
                ))
              }
            </div>
          )}
        </div>
      ))}
    </div>
  );
}