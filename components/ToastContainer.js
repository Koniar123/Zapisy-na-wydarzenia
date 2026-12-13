'use client';
// Powiadomienia o powodzeniu operacji (komponent Bootstrap "toast").
// Nasłuchuje zdarzenia wysyłanego przez showToast() z lib/toast.js.
import { useEffect, useState } from 'react';

let nextId = 1;

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    function handle(e) {
      const toast = { id: nextId++, ...e.detail };
      setToasts((list) => [...list, toast]);
      setTimeout(() => setToasts((list) => list.filter((t) => t.id !== toast.id)), 4000);
    }
    window.addEventListener('app:toast', handle);
    return () => window.removeEventListener('app:toast', handle);
  }, []);

  return (
    <div className="toast-container position-fixed bottom-0 end-0 p-3">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`toast show align-items-center text-bg-${t.variant} border-0`}
          role="status"
          aria-live="polite"
        >
          <div className="d-flex">
            <div className="toast-body">{t.message}</div>
            <button
              type="button"
              className="btn-close btn-close-white me-2 m-auto"
              aria-label="Zamknij"
              onClick={() => setToasts((list) => list.filter((x) => x.id !== t.id))}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
