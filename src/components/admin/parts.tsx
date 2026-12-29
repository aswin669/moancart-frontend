"use client";

import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";

import { Button, FormError } from "@/components/ui";
import { cn, errorMessage } from "@/lib/utils";
import type { PageMeta } from "@/types/admin";

const CONTROL =
  "block w-full rounded-xl border border-line bg-field px-3.5 text-base font-medium focus:border-link focus:bg-white focus:outline-none";

export function AdminTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 md:mb-7">
      <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
      {children}
    </div>
  );
}

export function SelectField({
  label,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <select className={cn(CONTROL, "mt-1.5 h-11")} {...props}>
        {children}
      </select>
    </label>
  );
}

export function TextAreaField({
  label,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <textarea className={cn(CONTROL, "mt-1.5 py-2.5")} {...props} />
    </label>
  );
}

export function CheckField({
  label,
  hint,
  name,
  defaultChecked,
}: {
  label: string;
  hint?: string;
  name: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-sm font-semibold">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="mt-0.5 size-5 shrink-0 accent-brand"
      />
      <span>
        {label}
        {hint && <span className="block font-medium text-muted">{hint}</span>}
      </span>
    </label>
  );
}

/** Searches shortly after the last key press. */
export function SearchField({
  label,
  value,
  onSearch,
}: {
  label: string;
  value: string;
  onSearch: (value: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    // The search was changed from elsewhere, such as a menu link.
    if (input.current && document.activeElement !== input.current) input.current.value = value;
  }, [value]);

  return (
    <label className="relative block min-w-0 flex-1 basis-60">
      <span className="sr-only">{label}</span>
      <Search aria-hidden className="absolute left-3.5 top-3 size-5 text-muted" />
      <input
        ref={input}
        type="search"
        placeholder={label}
        maxLength={100}
        defaultValue={value}
        onChange={(e) => {
          const text = e.target.value.trim();
          clearTimeout(timer.current);
          timer.current = setTimeout(() => onSearch(text), 350);
        }}
        className="h-11 w-full rounded-xl border border-line bg-white pl-11 pr-3 text-base font-medium focus:border-link focus:outline-none"
      />
    </label>
  );
}

export function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<[value: string, label: string]>;
  onChange: (value: string) => void;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-11 max-w-full rounded-xl border border-line bg-white px-3 text-sm font-semibold focus:border-link focus:outline-none"
    >
      {options.map(([v, text]) => (
        <option key={v} value={v}>
          {text}
        </option>
      ))}
    </select>
  );
}

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  /** E.g. "hidden md:table-cell" for details phones leave out. */
  className?: string;
}

export function DataTable<T>({
  label,
  rows,
  rowKey,
  columns,
}: {
  label: string;
  rows: T[];
  rowKey: (row: T) => string;
  columns: Column<T>[];
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white shadow-card">
      <table className="w-full text-left text-sm font-medium lining-nums tabular-nums">
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr className="border-b border-line text-xs text-muted">
            {columns.map((column) => (
              <th
                key={column.header}
                scope="col"
                className={cn("whitespace-nowrap px-3 py-3 font-semibold md:px-5", column.className)}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} className="border-b border-line last:border-0 hover:bg-sky/20">
              {columns.map((column) => (
                <td key={column.header} className={cn("px-3 py-3 md:px-5", column.className)}>
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pager({ meta, onPage }: { meta: PageMeta | null; onPage: (page: string) => void }) {
  if (!meta || meta.total === 0) return null;
  const first = (meta.page - 1) * meta.limit + 1;
  return (
    <div className="mt-4 flex items-center justify-between gap-3 text-sm font-medium lining-nums text-muted">
      <p>
        {first}–{Math.min(meta.page * meta.limit, meta.total)} of {meta.total}
      </p>
      {meta.totalPages > 1 && (
        <div className="flex gap-2">
          <Button
            variant="outline"
            aria-label="Previous page"
            className="px-3"
            disabled={meta.page <= 1}
            onClick={() => onPage(String(meta.page - 1))}
          >
            <ChevronLeft aria-hidden className="size-5" />
          </Button>
          <Button
            variant="outline"
            aria-label="Next page"
            className="px-3"
            disabled={meta.page >= meta.totalPages}
            onClick={() => onPage(String(meta.page + 1))}
          >
            <ChevronRight aria-hidden className="size-5" />
          </Button>
        </div>
      )}
    </div>
  );
}

const TONES = {
  good: "bg-emerald-100 text-emerald-900",
  warn: "bg-amber-100 text-amber-900",
  bad: "bg-danger/10 text-danger",
  plain: "bg-field text-muted",
};

export function Badge({ tone, children }: { tone: keyof typeof TONES; children: ReactNode }) {
  return (
    <span className={cn("inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold", TONES[tone])}>
      {children}
    </span>
  );
}

export function StockText({ stock, soldOutSizes = [] }: { stock: number; soldOutSizes?: string[] }) {
  if (stock === 0) return <span className="font-bold text-danger">Sold out</span>;
  return (
    <>
      {stock <= 5 ? <span className="font-bold text-amber-800">{stock} left</span> : stock}
      {soldOutSizes.length > 0 && (
        <span className="block max-w-32 truncate text-xs font-bold text-danger">No {soldOutSizes.join(", ")}</span>
      )}
    </>
  );
}

/** Open for as long as it is on the page. */
export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    return () => el?.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onCancel={(e) => {
        // A file picker inside the dialog sends the same event when it is closed.
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[92dvh] w-[min(34rem,calc(100vw-1.5rem))] rounded-2xl bg-white p-5 text-ink shadow-xl md:p-7"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{title}</h2>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="-mr-2 grid size-10 place-items-center rounded-full hover:bg-field"
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>
      {children}
    </dialog>
  );
}

/** A button that asks first. Stays open and says why when it fails. */
export function ConfirmButton({
  children,
  title,
  text,
  action,
  onConfirm,
  className,
  ...props
}: {
  children: ReactNode;
  title: string;
  text: string;
  action: string;
  onConfirm: () => Promise<unknown>;
  className?: string;
  "aria-label"?: string;
}) {
  const [open, setOpen] = useState(false);
  const { busy, error, run, clear } = useAction();
  const close = () => {
    clear();
    setOpen(false);
  };
  return (
    <>
      <Button variant="outline" className={className} onClick={() => setOpen(true)} {...props}>
        {children}
      </Button>
      {open && (
        <Modal title={title} onClose={close}>
          <p className="text-sm font-medium text-muted">{text}</p>
          {error && (
            <div className="mt-4">
              <FormError>{error}</FormError>
            </div>
          )}
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="outline" onClick={close}>
              Keep it
            </Button>
            <Button
              className="bg-danger hover:bg-danger/90"
              disabled={busy}
              onClick={async () => {
                if (await run(onConfirm)) close();
              }}
            >
              {action}
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}

/** Runs one request at a time and keeps its error. `run` is true when it worked. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = useCallback(async (work: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
      return true;
    } catch (err) {
      setError(errorMessage(err));
      return false;
    } finally {
      setBusy(false);
    }
  }, []);
  const clear = useCallback(() => setError(null), []);
  return { busy, error, run, clear };
}

const ToastContext = createContext<(message: string) => void>(() => {});

/** Shows a short message at the bottom of the screen. */
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = useCallback((text: string) => {
    clearTimeout(timer.current);
    setMessage(text);
    timer.current = setTimeout(() => setMessage(""), 3500);
  }, []);
  return (
    <ToastContext value={show}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
        {message && (
          <p className="rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-white shadow-xl">{message}</p>
        )}
      </div>
    </ToastContext>
  );
}
