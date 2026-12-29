"use client";

import { useCallback, useEffect, useState } from "react";

import { errorMessage } from "@/lib/utils";

/** Loads once when the component appears; `reload` tries again. */
export function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(() => {
    setError(null);
    load().then(setData, (err) => setError(errorMessage(err)));
  }, [load]);

  useEffect(reload, [reload]);

  return { data, setData, error, reload };
}
