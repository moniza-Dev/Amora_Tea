"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal, useFormStatus } from "react-dom";

/**
 * "Cancel order" button with a friendly popup instead of the browser's grey confirm box.
 * It sits inside the cancel <form>: the popup's "Yes, cancel order" button submits that form.
 */
export function CancelOrderButton({ orderNumber }: { orderNumber?: string }) {
  const [open, setOpen] = useState(false);
  const { pending } = useFormStatus(); // true while the cancel is being saved
  const trigger = useRef<HTMLButtonElement>(null);
  const keep = useRef<HTMLButtonElement>(null);

  // Escape closes the popup; focus starts on the safe choice ("Keep my order").
  useEffect(() => {
    if (!open) return;
    keep.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function confirmCancel() {
    setOpen(false);
    trigger.current?.form?.requestSubmit(); // submits the cancel form
  }

  return (
    <>
      <button
        ref={trigger}
        type="button"
        disabled={pending}
        onClick={() => setOpen(true)}
        className="rounded-full border border-black/10 px-4 py-1.5 text-xs font-medium transition hover:border-danger hover:text-danger disabled:opacity-50"
      >
        {pending ? "Cancelling…" : "Cancel order"}
      </button>

      {open && createPortal(
        <div className="fixed inset-0 z-[100] grid place-items-center bg-black/50 p-4" onClick={() => setOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-order-title"
            onClick={(e) => e.stopPropagation()}
            className="animate-rise w-full max-w-sm rounded-panel bg-card p-6 text-center shadow-soft"
          >
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-danger/10 text-2xl" aria-hidden>🍵</span>
            <h2 id="cancel-order-title" className="mt-4 font-display text-xl font-semibold text-forest">Cancel this order?</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              {orderNumber ? <>Order <span className="font-medium text-ink">{orderNumber}</span> will be cancelled</> : "Your order will be cancelled"}
              {" "}and your teas go back on the shelf. This can&apos;t be undone.
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <button
                ref={keep}
                type="button"
                onClick={() => setOpen(false)}
                className="btn-press rounded-full bg-forest px-6 py-3 text-sm font-medium text-white hover:bg-forest-dark"
              >
                Keep my order
              </button>
              <button
                type="button"
                onClick={confirmCancel}
                className="btn-press rounded-full border border-danger px-6 py-3 text-sm font-medium text-danger hover:bg-danger hover:text-white"
              >
                Yes, cancel order
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}