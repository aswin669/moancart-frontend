"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState, type InputHTMLAttributes } from "react";

/** A password that can be shown while typing, with the eye button. */
export function PasswordField({
  label,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "id"> & { label: string }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}
      </label>
      <div className="relative mt-1.5">
        <input
          {...props}
          id={id}
          type={visible ? "text" : "password"}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          // Edge draws an eye of its own.
          className="block h-11 w-full rounded-xl border border-line bg-field pl-3.5 pr-12 text-base font-medium focus:border-link focus:bg-white focus:outline-none [&::-ms-reveal]:hidden"
        />
        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-controls={id}
          onClick={() => setVisible(!visible)}
          className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-xl text-muted hover:text-brand"
        >
          <Icon aria-hidden className="size-5" />
        </button>
      </div>
    </div>
  );
}
