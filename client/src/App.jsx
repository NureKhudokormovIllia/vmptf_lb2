import { useState, useEffect } from 'react';
import TrackList from './components/TrackList';
import Player from './components/Player';
import GenreFilter from './components/GenreFilter';
import PlaylistPanel from './components/PlaylistPanel';
import UserProfile from './components/UserProfile';
import ReviewSection from './components/ReviewSection';
import './App.css';

export default function App() {
  const [tracks, setTracks] = useState([]);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [genre, setGenre] = useState('');
  const [view, setView] = useState('tracks'); // tracks|profile

  useEffect(() => {
    const url = genre
      ? `http://localhost:5000/api/tracks?genre=${genre}`
      : 'http://localhost:5000/api/tracks';
    fetch(url).then(r => r.json()).then(setTracks);
  }, [genre]);

  return (
    <div className='app'>
      <header className='header'>
        <h1>  MusicStream</h1>
        <nav>
          <button onClick={() => setView('tracks')}
            className={view === 'tracks' ? 'active' : ''}>Треки</button>
          <button onClick={() => setView('profile')}
            className={view === 'profile' ? 'active' : ''}>Профіль</button>
        </nav>
      </header>

      <main className='main'>
        {view === 'tracks' && (
          <>
            <aside className='sidebar'>
              <GenreFilter selected={genre} onChange={setGenre} />
              <PlaylistPanel
                currentTrackId={currentTrack?.id}
                onSelectTrack={setCurrentTrack}
              />
            </aside>
            <section className='content'>
              <TrackList
                tracks={tracks}
                onSelect={setCurrentTrack}
                current={currentTrack}
              />
              {currentTrack && (
                <ReviewSection trackId={currentTrack.id} />
              )}
            </section>
          </>
        )}
        {view === 'profile' && <UserProfile />}
      </main>

      {currentTrack && (
        <Player track={currentTrack} />
      )}
    </div>
  );
}
