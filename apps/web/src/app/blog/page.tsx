import { dynamic } from "next/dynamic";

const BlogClient = dynamic(
  () => import("@/app/blog/BlogClient").then((mod) => mod.BlogClient),
  { ssr: false, loading: () => <div className="min-h-[600px] flex items-center justify-center">Carregando…</div> }
);

export default function BlogPage() {
  return <BlogClient />;
}
