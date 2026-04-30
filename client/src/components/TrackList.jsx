import TrackCard from './TrackCard';

export default function TrackList({ tracks, onSelect, current }) {
  return (
    <div className='track-list'>
      <h2>Треки ({tracks.length})</h2>
      {tracks.length === 0 && <p className='empty'>Треків не знайдено.</p>}
      {tracks.map(track => (
        <TrackCard
          key={track.id}
          track={track}
          isActive={current?.id === track.id}
          onClick={() => onSelect(track)}
        />
      ))}
    </div>
  );
}
