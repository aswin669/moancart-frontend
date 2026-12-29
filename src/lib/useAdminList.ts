"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { adminFetch } from "@/lib/adminHttp";
import { errorMessage } from "@/lib/utils";
import type { PageMeta } from "@/types/admin";

/**
 * A searchable, paged list. Search, filters and page live in the address bar,
 * so going back from an item returns to the same place in the list.
 */
export function useAdminList<T>(path: string) {
  const router = useRouter();
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const [items, setItems] = useState<T[] | null>(null);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [error, setError] = useState<string | null>(null);
  const newest = useRef(0);

  const setParam = useCallback(
    (name: string, value: string) => {
      const next = new URLSearchParams(window.location.search);
      if (value) next.set(name, value);
      else next.delete(name);
      if (name !== "page") next.delete("page");
      router.replace(`${pathname}?${next}`, { scroll: name === "page" });
    },
    [pathname, router]
  );

  const reload = useCallback(async () => {
    const request = ++newest.current;
    setError(null);
    try {
      const res = await adminFetch<T[]>(`${path}?${query}`);
      // A slow answer to an earlier search must not replace a newer one.
      if (request !== newest.current) return;
      const pages = res.meta?.totalPages ?? 0;
      // The last item of the last page was deleted, or moved out of the filter.
      if (res.data.length === 0 && pages > 0) return setParam("page", String(pages));
      setItems(res.data);
      setMeta(res.meta ?? null);
    } catch (err) {
      if (request === newest.current) setError(errorMessage(err));
    }
  }, [path, query, setParam]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { items, meta, error, reload, params: new URLSearchParams(query), setParam };
}
