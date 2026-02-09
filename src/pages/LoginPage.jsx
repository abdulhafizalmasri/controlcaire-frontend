import { useState } from 'react';
import api from '../api/api';
import { useAuth } from '../auth/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);

  const submit = async e => {
    e.preventDefault();
    setError(null);

    try {
      const res = await api.post('/auth/login', { username, password });

      const token = res.data.token;
      const payload = JSON.parse(atob(token.split('.')[1]));

      login(token, payload);
      navigate('/');
    } catch (err) {
      setError('Invalid credentials or not approved');
    }
  };

  return (
    <form onSubmit={submit}>
      <h2>Controlcaire Login</h2>

      <input
        placeholder="Username"
        value={username}
        onChange={e => setUsername(e.target.value)}
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={e => setPassword(e.target.value)}
      />

      {error && <p style={{ color: 'red' }}>{error}</p>}
      <button type="submit">Login</button>
    </form>
  );
}
