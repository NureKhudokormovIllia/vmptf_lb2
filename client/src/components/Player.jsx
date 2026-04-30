import { useEffect, useRef, useState } from 'react';

const BASE = 'http://localhost:5000';


function fmt(sec) {
  const s = Math.floor(sec);
  return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
}

export default function Player({ track }) {
  const audioRef = useRef(null);
  const [playing,  setPlaying]  = useState(false);
  const [progress, setProgress] = useState(0);
  const [current,  setCurrent]  = useState(0);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.src = `http://localhost:5000/audio/${track.file}`;
      audioRef.current.play().catch(() => {});
      setPlaying(true);
      setProgress(0);
    }
  }, [track]);

  const toggle = () => {
    if (playing) { audioRef.current.pause(); setPlaying(false); }
    else         { audioRef.current.play();  setPlaying(true);  }
  };

  const onTimeUpdate = () => {
    const a = audioRef.current;
    if (a.duration) {
      setProgress((a.currentTime / a.duration) * 100);
      setCurrent(a.currentTime);
    }
  };

  const seek = e => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    audioRef.current.currentTime = ratio * audioRef.current.duration;
  };

  const download = () => {
    const a = document.createElement('a');
    a.href = `http://localhost:5000/audio/${track.file}`;
    a.download = track.file;
    a.click();
  };

  return (
    <div className='player'>
      <audio ref={audioRef} onTimeUpdate={onTimeUpdate} />
      <img src={BASE + track.cover} alt='' className='player-cover' />
      <div className='player-info'>
        <span className='player-title'>{track.title}</span>
        <span className='player-artist'>{track.artist}</span>
      </div>
      <div className='player-controls'>
        <button onClick={toggle} className='play-btn'>
          {playing ? '⏸' : '▶'}
        </button>
        <div className='progress-bar' onClick={seek}>
          <div className='progress-fill' style={{ width: `${progress}%` }} />
        </div>
        <span className='time'>{fmt(current)} / {fmt(track.duration)}</span>
        <button onClick={download} className='dl-btn' title='Завантажити'>⬇</button>
      </div>
    </div>
  );
}
