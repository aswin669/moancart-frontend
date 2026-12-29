import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

import { ProductView } from "@/components/ProductView";
import { ApiError } from "@/lib/apiError";
import { getPublicProductBySlug } from "@/lib/publicApi";

type Props = { params: Promise<{ slug: string }> };

const loadProduct = cache(async (slug: string) => {
  try {
    return await getPublicProductBySlug(slug);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await loadProduct((await params).slug);
  return { title: product.name, description: product.description ?? undefined };
}

export default async function ProductPage({ params }: Props) {
  const product = await loadProduct((await params).slug);
  return <ProductView product={product} />;
}
