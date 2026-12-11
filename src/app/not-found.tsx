import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="relative z-20 flex min-h-screen flex-col items-center justify-center px-6 text-center"
    >
      <div className="shoji-card max-w-md rounded-3xl p-8 sm:p-10">
        <p className="font-mono-label text-xs tracking-[0.2em] text-[#B83E64] uppercase">
          404 · 迷子
        </p>
        <h1 className="font-display mt-2 text-4xl font-extrabold tracking-tight text-[#1A1517] sm:text-5xl">
          lost among petals<span className="text-[#E06C8E]">.</span>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#5C4F54]">
          this route does not exist — head back to the main page to explore projects and live telemetry.
        </p>
        <Link
          href="/"
          className="font-mono-label mt-6 inline-flex items-center gap-2 rounded-full bg-[#1A1517] px-5 py-2.5 text-xs text-white transition hover:bg-[#B83E64]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>back home</span>
        </Link>
      </div>
    </main>
  );
}
