const BASE = 'http://localhost:5000';

function fmt(sec) {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

export default function TrackCard({ track, isActive, onClick }) {
  return (
    <div className={`track-card ${isActive ? 'active' : ''}`} onClick={onClick}>
      <img
        src={BASE + track.cover}
        alt={track.title}
        className='cover'
      />
      <div className='info'>
        <span className='title'>{track.title}</span>
        <span className='artist'>{track.artist}</span>
      </div>
      <span className='genre-tag'>{track.genre}</span>
      <span className='dur'>{fmt(track.duration)}</span>
      {isActive && <span className='playing'>▶</span>}
    </div>
  );
}