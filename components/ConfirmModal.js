'use client';
// Okno potwierdzenia (komponent Bootstrap "modal"), np. przed usunięciem.
// Widocznością steruje rodzic przez właściwość `show`.
export default function ConfirmModal({
  show,
  title,
  message,
  confirmLabel = 'Tak, usuń',
  busy = false,
  onConfirm,
  onCancel,
}) {
  if (!show) return null;
  return (
    <>
      <div
        className="modal d-block"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title fs-5" id="confirm-modal-title">{title}</h2>
              <button type="button" className="btn-close" aria-label="Zamknij" onClick={onCancel} />
            </div>
            <div className="modal-body">{message}</div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline-secondary" onClick={onCancel} disabled={busy}>
                Anuluj
              </button>
              <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={busy}>
                {busy ? 'Usuwanie…' : confirmLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop show" />
    </>
  );
}
