'use client';
// Formularz wydarzenia – wspólny dla dodawania i edycji.
// Walidacja po stronie interfejsu: komunikaty przy polach (klasy Bootstrap
// is-invalid / invalid-feedback) i blokada wysłania niepoprawnych danych.
// Błędy zwrócone przez API (400/409) również pokazujemy przy polach.
import { useState } from 'react';
import { LIMITS, validateEvent } from '@/lib/validation';

const EMPTY = { title: '', description: '', location: '', date: '', capacity: '' };

export default function EventForm({ initialValues = EMPTY, submitLabel = 'Zapisz', onSubmit, onCancel }) {
  const [values, setValues] = useState({ ...EMPTY, ...initialValues });
  const [errors, setErrors] = useState({});
  // Błędy pokazujemy po pierwszej próbie wysłania, a potem na bieżąco.
  // (Pokazywanie ich już przy opuszczeniu pola przesuwało przycisk "Zapisz"
  // w trakcie klikania i kliknięcie trafiało obok).
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    const next = { ...values, [name]: value };
    setValues(next);
    if (submitted) setErrors(validateEvent(next).errors);
  }

  async function handleSubmit(e) {
    e.preventDefault(); // zamiast przeładowania strony – obsługujemy wysyłkę sami
    setServerError('');
    const result = validateEvent(values);
    setErrors(result.errors);
    setSubmitted(true);
    if (!result.valid) return; // blokada wysłania niepoprawnych danych

    setSubmitting(true);
    try {
      await onSubmit(result.value);
    } catch (error) {
      setServerError(error.message);
      if (error.details) setErrors(error.details);
      setSubmitting(false);
    }
  }

  // Pomocnik: klasy i komunikat błędu dla pola.
  const fieldClass = (name) => `form-control ${errors[name] ? 'is-invalid' : ''}`;
  const fieldError = (name) =>
    errors[name] ? <div className="invalid-feedback">{errors[name]}</div> : null;

  return (
    <form onSubmit={handleSubmit} noValidate className="card shadow-sm">
      <div className="card-body">
        {serverError && <div className="alert alert-danger" role="alert">{serverError}</div>}

        <div className="row g-3">
          <div className="col-12">
            <label htmlFor="title" className="form-label">Tytuł</label>
            <input id="title" name="title" type="text" className={fieldClass('title')}
              value={values.title} onChange={handleChange}
              maxLength={LIMITS.titleMax} />
            {fieldError('title')}
          </div>

          <div className="col-12">
            <label htmlFor="description" className="form-label">Opis</label>
            <textarea id="description" name="description" rows={4} className={fieldClass('description')}
              value={values.description} onChange={handleChange} />
            <div className="form-text">Opcjonalnie, maks. {LIMITS.descriptionMax} znaków.</div>
            {fieldError('description')}
          </div>

          <div className="col-12 col-md-6">
            <label htmlFor="location" className="form-label">Miejsce</label>
            <input id="location" name="location" type="text" className={fieldClass('location')}
              value={values.location} onChange={handleChange}
              maxLength={LIMITS.locationMax} />
            {fieldError('location')}
          </div>

          <div className="col-12 col-sm-6 col-md-3">
            <label htmlFor="date" className="form-label">Data i godzina</label>
            <input id="date" name="date" type="datetime-local" className={fieldClass('date')}
              value={values.date} onChange={handleChange} />
            {fieldError('date')}
          </div>

          <div className="col-12 col-sm-6 col-md-3">
            <label htmlFor="capacity" className="form-label">Liczba miejsc</label>
            <input id="capacity" name="capacity" type="number" className={fieldClass('capacity')}
              value={values.capacity} onChange={handleChange}
              min={LIMITS.capacityMin} max={LIMITS.capacityMax} />
            {fieldError('capacity')}
          </div>
        </div>
      </div>

      <div className="card-footer bg-transparent d-flex gap-2 justify-content-end">
        {onCancel && (
          <button type="button" className="btn btn-outline-secondary" onClick={onCancel} disabled={submitting}>
            Anuluj
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
