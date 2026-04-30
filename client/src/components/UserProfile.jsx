import { useState } from 'react';

// Зчитуємо юзера з localStorage при старті
function getSavedUser() {
  try {
    const s = localStorage.getItem('user');
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
}

export default function UserProfile() {
  const [mode, setMode] = useState(() => getSavedUser() ? 'profile' : 'login');
  const [user, setUser] = useState(getSavedUser);
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [edit, setEdit] = useState(false);
  const [bio,  setBio]  = useState(() => getSavedUser()?.bio || '');
  const [msg,  setMsg]  = useState('');

  const upd = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  // Зберігаємо юзера і в state, і в localStorage
  const saveUser = (data) => {
    setUser(data);
    localStorage.setItem('user', JSON.stringify(data));
  };

  const register = async () => {
    const r = await fetch('http://localhost:5000/api/users/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await r.json();
    if (!r.ok) return setMsg(data.error);
    setMsg('Реєстрація успішна! Увійдіть.');
    setMode('login');
  };

  const login = async () => {
    const r = await fetch('http://localhost:5000/api/users/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: form.email, password: form.password }),
    });
    const data = await r.json();
    if (!r.ok) return setMsg(data.error);
    saveUser(data);
    setBio(data.bio || '');
    setMode('profile');
    setMsg('');
  };

  const saveProfile = async () => {
    const r = await fetch(`http://localhost:5000/api/users/${user.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: form.username || user.username, bio }),
    });
    const data = await r.json();
    saveUser(data);
    setEdit(false);
    setMsg('Профіль оновлено!');
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
    setMode('login');
    setForm({ username: '', email: '', password: '' });
    setMsg('');
  };

  if (mode === 'profile' && user) return (
    <div className='profile'>
      <img src={user.avatar} alt='' className='avatar' />
      <h2>{user.username}</h2>
      <p className='email'>{user.email}</p>
      {!edit ? (
        <>
          <p className='bio'>{user.bio || 'Біо не вказано'}</p>
          <button onClick={() => setEdit(true)}>Редагувати профіль</button>
          <button onClick={logout} className='logout'>Вийти</button>
        </>
      ) : (
        <>
          <input
            name='username'
            defaultValue={user.username}
            onChange={upd}
            placeholder="Ім'я"
          />
          <textarea
            value={bio}
            onChange={e => setBio(e.target.value)}
            placeholder='Про себе'
            rows={3}
          />
          <button onClick={saveProfile}>Зберегти</button>
          <button onClick={() => setEdit(false)}>Скасувати</button>
        </>
      )}
      {msg && <p className='msg'>{msg}</p>}
    </div>
  );

  return (
    <div className='auth'>
      <div className='auth-tabs'>
        <button
          className={mode === 'login' ? 'active' : ''}
          onClick={() => { setMode('login'); setMsg(''); }}>
          Вхід
        </button>
        <button
          className={mode === 'register' ? 'active' : ''}
          onClick={() => { setMode('register'); setMsg(''); }}>
          Реєстрація
        </button>
      </div>
      {mode === 'register' && (
        <input name='username' placeholder="Ім'я" onChange={upd} />
      )}
      <input name='email'    type='email'    placeholder='Email'  onChange={upd} />
      <input name='password' type='password' placeholder='Пароль' onChange={upd} />
      <button onClick={mode === 'login' ? login : register}>
        {mode === 'login' ? 'Увійти' : 'Зареєструватися'}
      </button>
      {msg && <p className='msg'>{msg}</p>}
    </div>
  );
}