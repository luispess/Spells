"use client";

import { dynamic } from "next/dynamic";

const BlogClient = dynamic(
  () => import("@/app/blog/BlogClient").then((mod) => mod.BlogClient),
  { ssr: false }
);

export default function BlogPage() {
  return <BlogClient />;
}
