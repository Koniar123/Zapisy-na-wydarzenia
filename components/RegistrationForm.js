'use client';
// Formularz zapisu uczestnika na wydarzenie (drugi zasób API).
import { useState } from 'react';
import { validateRegistration } from '@/lib/validation';

export default function RegistrationForm({ onSubmit }) {
  const [values, setValues] = useState({ name: '', email: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setValues({ ...values, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');
    const result = validateRegistration(values);
    setErrors(result.errors);
    if (!result.valid) return;

    setSubmitting(true);
    try {
      await onSubmit(result.value);
      setValues({ name: '', email: '' });
    } catch (error) {
      setServerError(error.message);
      if (error.details) setErrors(error.details);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {serverError && <div className="alert alert-danger" role="alert">{serverError}</div>}
      <div className="row g-2 align-items-start">
        <div className="col-12 col-md-5">
          <label htmlFor="reg-name" className="form-label">Imię i nazwisko</label>
          <input id="reg-name" name="name" type="text"
            className={`form-control ${errors.name ? 'is-invalid' : ''}`}
            value={values.name} onChange={handleChange} />
          {errors.name && <div className="invalid-feedback">{errors.name}</div>}
        </div>
        <div className="col-12 col-md-5">
          <label htmlFor="reg-email" className="form-label">E-mail</label>
          <input id="reg-email" name="email" type="email"
            className={`form-control ${errors.email ? 'is-invalid' : ''}`}
            value={values.email} onChange={handleChange} />
          {errors.email && <div className="invalid-feedback">{errors.email}</div>}
        </div>
        <div className="col-12 col-md-2 d-grid form-submit-offset">
          <button type="submit" className="btn btn-success" disabled={submitting}>
            {submitting ? 'Zapisywanie…' : 'Zapisz się'}
          </button>
        </div>
      </div>
    </form>
  );
}
