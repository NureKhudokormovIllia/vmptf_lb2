import { useEffect, useState } from 'react';

export default function ReviewSection({ trackId }) {
  const [reviews, setReviews] = useState([]);
  const [rating,  setRating]  = useState(5);
  const [comment, setComment] = useState('');
  const [user]                = useState(() => {
    const s = localStorage.getItem('user');
    return s ? JSON.parse(s) : null;
  });

  const load = () =>
    fetch(`http://localhost:5000/api/reviews?trackId=${trackId}`)
      .then(r => r.json()).then(setReviews);

  useEffect(() => { load(); }, [trackId]);

  const submit = async () => {
    if (!user) return alert('Спочатку увійдіть до системи');
    await fetch('http://localhost:5000/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        trackId, userId: user.id, username: user.username, rating, comment
      }),
    });
    setComment(''); setRating(5); load();
  };

  const remove = async (id) => {
    await fetch(`http://localhost:5000/api/reviews/${id}`, { method: 'DELETE' });
    load();
  };

  const avg = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : '—';

  return (
    <div className='reviews'>
      <h3>Відгуки
        <span className='avg'>★ {avg}</span>
      </h3>
      <div className='review-form'>
        <label>Оцінка:
          <select value={rating} onChange={e => setRating(+e.target.value)}>
            {[5,4,3,2,1].map(n => <option key={n}>{n}</option>)}
          </select>
        </label>
        <textarea value={comment} onChange={e => setComment(e.target.value)}
          placeholder='Ваш відгук...' rows={2} />
        <button onClick={submit}>Залишити відгук</button>
      </div>
      {reviews.map(r => (
        <div key={r.id} className='review-item'>
          <div className='review-header'>
            <strong>{r.username}</strong>
            <span>{'★'.repeat(r.rating)}</span>
            <time>{new Date(r.createdAt).toLocaleDateString('uk-UA')}</time>
            {user?.id === r.userId && (
              <button onClick={() => remove(r.id)} className='del'>✕</button>
            )}
          </div>
          <p>{r.comment}</p>
        </div>
      ))}
    </div>
  );
}
