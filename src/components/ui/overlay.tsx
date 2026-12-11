"use client";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";

type Props = { open: boolean; onClose: () => void; title?: string; children: ReactNode };

function useEsc(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
}

const Backdrop = ({ onClose }: { onClose: () => void }) => (
  <motion.div
    className="fixed inset-0 z-40 bg-ink/50 backdrop-blur-sm"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    onClick={onClose}
  />
);

const CloseBtn = ({ onClose }: { onClose: () => void }) => (
  <button onClick={onClose} aria-label="Close" className="rounded-full p-2 hover:bg-black/5">
    <X className="size-5" />
  </button>
);

/** Centered dialog */
export function Modal({ open, onClose, title, children }: Props) {
  useEsc(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <>
          <Backdrop onClose={onClose} />
          <motion.div
            role="dialog"
            aria-modal
            className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-card bg-white p-5 shadow-2xl"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-xl font-extrabold">{title}</h2>
              <CloseBtn onClose={onClose} />
            </div>
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/** Bottom sheet on mobile, centred panel on desktop */
export function Sheet({ open, onClose, title, children }: Props) {
  useEsc(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <>
          <Backdrop onClose={onClose} />
          <motion.div
            role="dialog"
            aria-modal
            className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-card bg-white p-5 shadow-2xl sm:bottom-6 sm:rounded-card"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
          >
            <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-black/10 sm:hidden" />
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-display text-xl font-extrabold">{title}</h2>
              <CloseBtn onClose={onClose} />
            </div>
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
