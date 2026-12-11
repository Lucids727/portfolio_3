import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { siteConfig, type WorkItem } from "@/config/site";
import { WorkMockup } from "@/components/WorkMockups";

const workItems: WorkItem[] = siteConfig.work;

export function generateStaticParams() {
  return workItems.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = workItems.find((w) => w.slug === slug);
  if (!item) return { title: "not found" };
  return {
    title: item.title,
    description: item.description,
  };
}

export default async function WorkStoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = workItems.find((w) => w.slug === slug);
  if (!item) notFound();

  return (
    <main id="main-content" className="relative z-20 mx-auto max-w-[840px] px-5 pt-8 pb-24 sm:px-8">
      {/* Sticky top nav */}
      <nav
        aria-label="case study navigation"
        className="sticky top-4 z-30 mb-10 flex items-center justify-between gap-3"
      >
        <Link
          href="/#work"
          className="font-mono-label inline-flex items-center gap-2 rounded-full border border-[#E06C8E]/30 bg-white/90 px-4 py-2 text-xs text-[#1A1517] shadow-sm backdrop-blur-md transition hover:border-[#B83E64] hover:text-[#B83E64]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{siteConfig.handle}</span>
        </Link>

        {item.liveUrl && (
          <a
            href={item.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono-label inline-flex items-center gap-1.5 rounded-full bg-[#1A1517] px-4 py-2 text-xs text-white shadow-sm transition hover:bg-[#B83E64]"
          >
            <span>{item.liveLabel || "open link"}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        )}
      </nav>

      {/* Case Study Hero */}
      <header className="shoji-card rounded-3xl p-6 sm:p-9">
        <div className="font-mono-label flex items-center gap-3 text-xs">
          <span className="font-semibold text-[#B83E64]">{item.index}</span>
          <span className="text-[#5C4F54]">·</span>
          <span className="text-[#5C4F54]">{item.role}</span>
        </div>

        <h1 className="font-display mt-3 text-4xl font-extrabold tracking-tight text-[#1A1517] sm:text-6xl">
          {item.title}
          <span style={{ color: item.accent }}>.</span>
        </h1>
        <p className="mt-2 text-base font-medium text-[#B83E64]">{item.tagline}</p>
        <p className="mt-4 text-sm leading-relaxed text-[#5C4F54] sm:text-base">
          {item.story.overview}
        </p>

        <div className="mt-6 grid grid-cols-3 gap-4 border-t border-[#E06C8E]/15 pt-5">
          {item.stats.map((st) => (
            <div key={st.label}>
              <p className="font-display text-2xl font-extrabold text-[#1A1517] sm:text-3xl">
                {st.prefix || ""}
                {st.decimals ? st.value.toFixed(st.decimals) : st.value}
                {st.suffix || ""}
              </p>
              <p className="font-mono-label mt-1 text-[10px] text-[#5C4F54] uppercase">
                {st.label}
              </p>
            </div>
          ))}
        </div>
      </header>

      {/* Interactive Mockup Showcase */}
      <div className="my-8">
        <WorkMockup type={item.mockupType} />
      </div>

      {/* 2-Column Editorial Sections */}
      <div className="shoji-card divide-y divide-[#E06C8E]/15 rounded-3xl px-6 sm:px-9">
        {item.story.sections.map((sec) => (
          <section key={sec.label} className="grid grid-cols-1 gap-4 py-8 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <span className="font-mono-label text-xs tracking-[0.12em] text-[#B83E64] uppercase">
                {sec.label}
              </span>
            </div>
            <div className="sm:col-span-8">
              <h2 className="font-display text-xl font-bold text-[#1A1517]">
                {sec.heading}
              </h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-[#5C4F54]">
                {sec.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              {sec.bullets && sec.bullets.length > 0 && (
                <ul className="mt-4 space-y-2 border-l-2 border-[#E06C8E]/40 pl-4 text-sm text-[#1A1517]">
                  {sec.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        ))}

        {/* Tags row */}
        <section className="grid grid-cols-1 gap-4 py-7 sm:grid-cols-12">
          <div className="sm:col-span-4">
            <span className="font-mono-label text-xs tracking-[0.12em] text-[#B83E64] uppercase">
              tags
            </span>
          </div>
          <div className="flex flex-wrap gap-2 sm:col-span-8">
            {item.tags.map((t) => (
              <span
                key={t}
                className="font-mono-label rounded-full border border-[#E06C8E]/25 bg-[#FDEFF3] px-3 py-1 text-xs text-[#B83E64]"
              >
                {t}
              </span>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
