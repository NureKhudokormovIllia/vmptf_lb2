import { useEffect, useState } from 'react';

export default function GenreFilter({ selected, onChange }) {
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5000/api/genres')
      .then(r => r.json()).then(setGenres);
  }, []);

  return (
    <div className='genre-filter'>
      <h3>Жанри</h3>
      <button
        className={!selected ? 'active' : ''}
        onClick={() => onChange('')}>Всі</button>
      {genres.map(g => (
        <button
          key={g.id}
          className={selected === g.slug ? 'active' : ''}
          onClick={() => onChange(g.slug)}>
          {g.name}
        </button>
      ))}
    </div>
  );
}
