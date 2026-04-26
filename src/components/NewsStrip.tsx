"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { NewsArticle } from "@/lib/news";

export default function NewsStrip() {
  const [articles, setArticles] = useState<NewsArticle[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/news")
      .then(async (r) => {
        const data = (await r.json()) as
          | { articles: NewsArticle[] }
          | { error: string };
        if (!r.ok || "error" in data) {
          throw new Error("error" in data ? data.error : "Request failed");
        }
        if (!cancelled) setArticles(data.articles);
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const updateThumb = useCallback(() => {
    const scroller = scrollerRef.current;
    const thumb = thumbRef.current;
    const track = trackRef.current;
    if (!scroller || !thumb || !track) return;

    const maxScroll = scroller.scrollWidth - scroller.clientWidth;
    if (maxScroll <= 0) {
      thumb.style.width = "100%";
      thumb.style.transform = "translateX(0)";
      return;
    }

    const trackWidth = track.clientWidth;
    const thumbWidth = Math.max(
      54,
      trackWidth * (scroller.clientWidth / scroller.scrollWidth)
    );
    const maxTravel = trackWidth - thumbWidth;
    const offset = (scroller.scrollLeft / maxScroll) * maxTravel;
    thumb.style.width = `${thumbWidth}px`;
    thumb.style.transform = `translateX(${offset}px)`;
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const thumb = thumbRef.current;
    const track = trackRef.current;
    if (!scroller || !thumb || !track) return;

    updateThumb();
    scroller.addEventListener("scroll", updateThumb, { passive: true });
    window.addEventListener("resize", updateThumb);

    let dragging = false;
    let dragStartX = 0;
    let startScrollLeft = 0;

    const onPointerDown = (e: PointerEvent) => {
      e.preventDefault();
      dragging = true;
      dragStartX = e.clientX;
      startScrollLeft = scroller.scrollLeft;
      thumb.setPointerCapture(e.pointerId);
    };
    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      try {
        thumb.releasePointerCapture(e.pointerId);
      } catch {}
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const maxScroll = scroller.scrollWidth - scroller.clientWidth;
      if (maxScroll <= 0) return;
      const trackWidth = track.clientWidth;
      const thumbWidth = Math.max(
        54,
        trackWidth * (scroller.clientWidth / scroller.scrollWidth)
      );
      const maxTravel = trackWidth - thumbWidth;
      if (maxTravel <= 0) return;
      const deltaX = e.clientX - dragStartX;
      scroller.scrollLeft = startScrollLeft + deltaX * (maxScroll / maxTravel);
    };
    const onTrackClick = (e: PointerEvent) => {
      if (e.target === thumb) return;
      const maxScroll = scroller.scrollWidth - scroller.clientWidth;
      if (maxScroll <= 0) return;
      const rect = track.getBoundingClientRect();
      const trackWidth = rect.width;
      const thumbWidth = Math.max(
        54,
        trackWidth * (scroller.clientWidth / scroller.scrollWidth)
      );
      const maxTravel = trackWidth - thumbWidth;
      if (maxTravel <= 0) return;
      const clickX = e.clientX - rect.left - thumbWidth / 2;
      const clamped = Math.max(0, Math.min(maxTravel, clickX));
      scroller.scrollTo({
        left: (clamped / maxTravel) * maxScroll,
        behavior: "smooth",
      });
    };

    thumb.addEventListener("pointerdown", onPointerDown);
    thumb.addEventListener("pointerup", onPointerUp);
    thumb.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("pointermove", onPointerMove);
    track.addEventListener("pointerdown", onTrackClick);

    return () => {
      scroller.removeEventListener("scroll", updateThumb);
      window.removeEventListener("resize", updateThumb);
      thumb.removeEventListener("pointerdown", onPointerDown);
      thumb.removeEventListener("pointerup", onPointerUp);
      thumb.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("pointermove", onPointerMove);
      track.removeEventListener("pointerdown", onTrackClick);
    };
  }, [articles, updateThumb]);

  return (
    <section className="px-6 py-12">
      <h2 className="mb-4 text-3xl font-bold text-on-secondary">Latest Tech News</h2>

      {error && (
        <p className="text-sm text-red-600">Unable to load tech news: {error}</p>
      )}

      <div className="grid gap-3">
        <div
          ref={scrollerRef}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {articles?.map((a, i) => (
            <article
              key={a.url ?? i}
              className="flex w-[min(360px,85vw)] flex-none snap-start flex-col overflow-hidden rounded-2xl bg-white shadow-card transition-transform transition-shadow duration-200 hover:-translate-y-1 hover:shadow-card-hover"
            >
              <div className="h-[190px] bg-[#dde7f3]">
                {a.urlToImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={a.urlToImage}
                    alt={a.title ?? "News image"}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-semibold text-[#5a6a7f]">
                    No image available
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col gap-3 p-4">
                <h3 className="text-lg font-semibold leading-snug">
                  {a.title ?? "Untitled article"}
                </h3>
                <p className="leading-relaxed text-slate-700">
                  {a.description ?? ""}
                </p>
                {a.url && (
                  <a
                    href={a.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-glass self-start"
                  >
                    Read more
                  </a>
                )}
              </div>
            </article>
          )) ??
            (!error && (
              <p className="text-slate-600">Loading tech news…</p>
            ))}
        </div>

        <div
          ref={trackRef}
          aria-hidden
          className="relative h-[14px] cursor-pointer overflow-hidden rounded-full border"
          style={{
            background: "var(--glass-blue)",
            borderColor: "var(--glass-border)",
            boxShadow: "inset 0 0 7px rgba(88, 192, 234, 0.18)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
          }}
        >
          <div
            ref={thumbRef}
            className="h-full min-w-[54px] cursor-grab rounded-full border active:cursor-grabbing"
            style={{
              background: "var(--glass-blue-hover)",
              borderColor: "rgba(159, 231, 255, 0.65)",
              boxShadow:
                "0 0 6px var(--glow-blue), 0 0 14px rgba(88, 192, 234, 0.45), inset 0 0 6px rgba(125, 217, 247, 0.25)",
              transition:
                "width 0.12s ease-out, transform 0.12s ease-out, box-shadow 0.2s ease",
            }}
          />
        </div>
      </div>
    </section>
  );
}
