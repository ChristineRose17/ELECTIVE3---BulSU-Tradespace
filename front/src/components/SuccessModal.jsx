import { useEffect, useId, useRef } from 'react';
import { Check, X } from 'lucide-react';

const FOCUSABLE_SELECTOR = [
  'button:not(:disabled)',
  '[href]',
  'input:not(:disabled)',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/**
 * Reusable accessible confirmation modal shown after a listing is published or updated.
 * Locks body scroll, traps keyboard focus, focuses the primary CTA by default,
 * and handles Escape / backdrop / close button consistently.
 */
export default function SuccessModal({
  title,
  message,
  primaryLabel = 'Go to My Listings',
  secondaryLabel = 'View in Marketplace',
  onPrimary,
  onSecondary,
  onClose,
}) {
  const modalRef = useRef(null);
  const primaryBtnRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Move focus to the primary button as soon as the modal mounts
    const rafId = requestAnimationFrame(() => {
      primaryBtnRef.current?.focus();
    });

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current?.();
        return;
      }

      if (e.key !== 'Tab' || !modalRef.current) return;

      const focusables = Array.from(
        modalRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
      );
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (!modalRef.current.contains(document.activeElement)) {
        e.preventDefault();
        (primaryBtnRef.current || first).focus();
        return;
      }

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus();
      }
    };
  }, []);

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descId}
    >
      <div
        ref={modalRef}
        className="modal-card success-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close-btn success-modal-close"
          onClick={onClose}
          aria-label="Close modal"
        >
          <X size={18} />
        </button>

        <div className="modal-body success-modal-body">
          <div className="success-modal-icon" aria-hidden="true">
            <Check size={28} strokeWidth={2.75} />
          </div>

          <h2 id={titleId} className="success-modal-title">
            {title}
          </h2>

          <p id={descId} className="success-modal-message">
            {message}
          </p>

          <div className="success-modal-actions">
            <button
              ref={primaryBtnRef}
              type="button"
              className="btn-primary success-modal-btn"
              onClick={onPrimary}
            >
              {primaryLabel}
            </button>
            <button
              type="button"
              className="btn-outline success-modal-btn"
              onClick={onSecondary}
            >
              {secondaryLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
