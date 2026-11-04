import { useState } from 'react';
import axios from 'axios';
import './UserForm.css';

export default function RegForm() {
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setIsError(false);
    setIsSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = formData.get('name').trim();
    const email = formData.get('email').trim();
    const password = formData.get('password');

    try {
      await axios.post('http://localhost:3000/users', { name, email, password });
      form.reset();
      setMessage('Sikeres regisztráció.');
    } catch (error) {
      console.error('Hiba a regisztráció során:', error);
      setIsError(true);
      setMessage(
        error.response?.data?.error ||
          'Nem sikerült a regisztráció. Ellenőrizd, hogy fut-e a backend.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="user-form">
      <h1>Regisztráció</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="register-name">Név</label>
        <input id="register-name" name="name" type="text" autoComplete="name" required />

        <label htmlFor="register-email">E-mail-cím</label>
        <input id="register-email" name="email" type="email" autoComplete="email" required />

        <label htmlFor="register-password">Jelszó</label>
        <input
          id="register-password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Regisztráció...' : 'Regisztráció'}
        </button>
        {message && (
          <p
            className={isError ? 'user-form__request-error' : 'user-form__status'}
            role={isError ? 'alert' : 'status'}
          >
            {message}
          </p>
        )}
      </form>
    </section>
  );
}
