import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { createPortal } from 'react-dom';
import { useSmoothScroll } from '../smoothScrollContext';

const focusableSelector = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export default function Modal({
  isOpen,
  onClose,
  labelledBy,
  describedBy,
  backdropClassName = '',
  dialogClassName = '',
  children,
}) {
  const backdropRef = useRef(null);
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const { startLenis, stopLenis } = useSmoothScroll();
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const backgroundStates = [...document.body.children]
      .filter((element) => element !== backdropRef.current)
      .map((element) => ({ element, inert: element.inert }));

    backgroundStates.forEach(({ element }) => {
      element.inert = true;
    });
    document.body.style.overflow = 'hidden';
    stopLenis();

    const focusableElements = () => [...(dialogRef.current?.querySelectorAll(focusableSelector) ?? [])]
      .filter((element) => element.getClientRects().length > 0);
    const focusInitial = () => {
      const firstControl = focusableElements()[0];
      (firstControl ?? dialogRef.current)?.focus();
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;

      const controls = focusableElements();
      if (!controls.length) {
        event.preventDefault();
        dialogRef.current?.focus();
        return;
      }
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialogRef.current?.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current?.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    const focusFrame = window.requestAnimationFrame(focusInitial);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener('keydown', handleKeyDown);
      backgroundStates.forEach(({ element, inert }) => {
        element.inert = inert;
      });
      document.body.style.overflow = previousOverflow;
      startLenis();
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        window.requestAnimationFrame(() => previousFocus.focus());
      }
    };
  }, [isOpen, startLenis, stopLenis]);

  return createPortal(
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          key="modal"
          ref={backdropRef}
          className={backdropClassName}
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onCloseRef.current();
          }}
        >
          <div
            ref={dialogRef}
            className={dialogClassName}
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            aria-describedby={describedBy}
            tabIndex={-1}
          >
            {children}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
