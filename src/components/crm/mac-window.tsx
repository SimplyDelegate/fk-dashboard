"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * A modal macOS window on top of the list. It lives in the URL (?lead=…),
 * so it survives a reload, can be shared and closes with the back button.
 * The red light and Escape close it; the green light opens the full page.
 */
export function MacWindow({
  title,
  subtitle,
  closeHref,
  expandHref,
  toolbar,
  children,
}: {
  title: string;
  subtitle?: string;
  closeHref: string;
  expandHref?: string;
  toolbar?: ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
      // Focus the window itself, not the close button, so no ring flashes on open.
      dialog.focus();
    }
  }, []);

  function close() {
    router.push(closeHref, { scroll: false });
  }

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        // A click on the backdrop (the dialog element itself) closes the window.
        if (event.target === ref.current) close();
      }}
      className="fixed inset-0 m-0 hidden outline-none h-dvh max-h-none w-screen max-w-none flex-col overflow-hidden bg-paper p-0 text-ink shadow-window backdrop:bg-black/25 backdrop:backdrop-blur-[1px] sm:m-auto sm:h-[min(52rem,calc(100dvh-3rem))] sm:w-[min(72rem,calc(100vw-3rem))] sm:rounded-[var(--radius-window)] open:flex open:animate-[window-in_160ms_ease-out]"
    >
      <header className="glass relative z-10 shrink-0 border-b border-line">
        <div className="flex h-11 items-center px-4">
          <div className="group flex items-center gap-2">
            <button
              type="button"
              onClick={close}
              aria-label="Fenster schließen"
              className="grid size-3 place-items-center rounded-full bg-[#ff5f57] shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.15)]"
            >
              <svg aria-hidden="true" viewBox="0 0 12 12" className="size-2 opacity-0 transition-opacity group-hover:opacity-100">
                <path d="M3.5 3.5l5 5M8.5 3.5l-5 5" stroke="#4d0000" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
            </button>
            <span aria-hidden="true" className="size-3 rounded-full bg-[#febc2e] shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.15)]" />
            {expandHref ? (
              <Link
                href={expandHref}
                aria-label="Als ganze Seite öffnen"
                className="grid size-3 place-items-center rounded-full bg-[#28c840] shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.15)]"
              >
                <svg aria-hidden="true" viewBox="0 0 12 12" className="size-2 opacity-0 transition-opacity group-hover:opacity-100">
                  <path d="M3.5 6.8V3.5h3.3M8.5 5.2v3.3H5.2" fill="none" stroke="#003d00" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            ) : (
              <span aria-hidden="true" className="size-3 rounded-full bg-[#28c840] shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.15)]" />
            )}
          </div>
          <div className="pointer-events-none absolute inset-x-24 text-center">
            <p className="truncate text-[0.8125rem] font-semibold">{title}</p>
            {subtitle ? <p className="truncate text-[0.6875rem] text-muted">{subtitle}</p> : null}
          </div>
        </div>
        {toolbar ? <div className="flex flex-wrap items-center gap-2 px-4 pb-2.5">{toolbar}</div> : null}
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </dialog>
  );
}
