import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './UserForm.css';

export default function LoginForm() {
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setIsSubmitting(true);
    const formData = new FormData(event.currentTarget);

    try {
      await axios.post(
        'http://localhost:3000/users/login',
        {
          email: formData.get('email').trim(),
          password: formData.get('password'),
        },
        { withCredentials: true },
      );
      navigate('/');
    } catch (error) {
      console.error('Hiba a bejelentkezés során:', error);
      setMessage(
        error.response?.status === 401
          ? 'Hibás e-mail-cím vagy jelszó.'
          : error.response?.data?.error || 'Nem sikerült bejelentkezni. Ellenőrizd, hogy fut-e a backend.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="user-form">
      <h1>Bejelentkezés</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="login-email">E-mail-cím</label>
        <input id="login-email" name="email" type="email" autoComplete="email" required />

        <label htmlFor="login-password">Jelszó</label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Bejelentkezés...' : 'Bejelentkezés'}
        </button>
        {message && (
          <p className="user-form__request-error" role="alert">
            {message}
          </p>
        )}
      </form>
    </section>
  );
}
