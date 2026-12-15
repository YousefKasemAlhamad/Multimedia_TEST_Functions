"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { PETRA_GALLERY_PHOTOS } from "@/lib/petra-data";
import { ScrollReveal } from "@/components/ScrollReveal";

export function GallerySection() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const closeLightbox = useCallback(() => {
    setSelectedIndex(null);
  }, []);

  const showPrevious = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null
        ? null
        : (prev - 1 + PETRA_GALLERY_PHOTOS.length) % PETRA_GALLERY_PHOTOS.length
    );
  }, []);

  const showNext = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev + 1) % PETRA_GALLERY_PHOTOS.length
    );
  }, []);

  useEffect(() => {
    if (selectedIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedIndex, closeLightbox, showPrevious, showNext]);

  const activePhoto =
    selectedIndex !== null ? PETRA_GALLERY_PHOTOS[selectedIndex] : null;

  return (
    <section
      id="gallery"
      className="relative py-14 sm:py-24 bg-gradient-to-b from-[#F4EAE0] to-[#EAD9C8]/75 text-[#261610]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <ScrollReveal>
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] sm:tracking-[0.26em] text-[#B85038]">
              <span className="h-px w-5 sm:w-6 bg-[#B85038]/60" />
              Visual Journey
              <span className="h-px w-5 sm:w-6 bg-[#B85038]/60" />
            </span>

            <h2 className="mt-3 sm:mt-4 font-serif text-[1.9rem] sm:text-4xl md:text-5xl font-semibold text-[#23140F] tracking-tight leading-tight">
              Petra Photo Gallery
            </h2>
            <p className="mt-3 sm:mt-4 text-sm sm:text-lg text-[#5A382A] leading-relaxed">
              Explore the dramatic sandstone canyons and monumental facades of
              Jordan’s Rose-Red City. Tap any photograph to inspect it in full
              detail.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-8 sm:mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 lg:gap-10 items-start">
          {PETRA_GALLERY_PHOTOS.map((photo, index) => (
            <ScrollReveal key={photo.id} delayMs={index * 120}>
              <figure className="group rounded-2xl sm:rounded-3xl border border-[#5A382A]/15 bg-[#FBF6F0] p-3.5 sm:p-5 shadow-lg shadow-[#5A382A]/8 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-[#5A382A]/15">
                <button
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  aria-label={`Open larger view of ${photo.title}`}
                  className="relative block w-full overflow-hidden rounded-xl sm:rounded-2xl bg-[#23140F]/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85038] cursor-zoom-in"
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    unoptimized
                    className="w-full h-auto block transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />

                  {/* Subtle warm vignette and hover/tap zoom badge */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A0E0A]/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <span className="pointer-events-none absolute bottom-3 right-3 sm:bottom-4 sm:right-4 inline-flex items-center gap-1.5 rounded-full bg-[#23140F]/85 px-3 py-1 sm:px-3.5 sm:py-1.5 text-[11px] sm:text-xs font-medium text-[#FBF6F0] backdrop-blur-md opacity-90 sm:opacity-0 sm:translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-3.5 w-3.5 text-[#E6B87D]"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"
                      />
                    </svg>
                    Enlarge
                  </span>
                </button>

                <figcaption className="mt-5 px-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B85038]">
                      {photo.subtitle}
                    </span>
                    <span className="text-xs text-[#7D4B37]">
                      0{index + 1} / 0{PETRA_GALLERY_PHOTOS.length}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-serif text-2xl font-semibold text-[#23140F]">
                    {photo.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5A382A]">
                    {photo.caption}
                  </p>
                </figcaption>
              </figure>
            </ScrollReveal>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={closeLightbox}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#140A07]/90 backdrop-blur-md p-3 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex flex-col items-center max-w-4xl w-full rounded-2xl sm:rounded-3xl border border-[#D49A58]/25 bg-[#23140F] p-3.5 sm:p-6 shadow-2xl"
          >
            {/* Top bar */}
            <div className="w-full flex items-center justify-between gap-4 pb-3 mb-3 border-b border-[#FBF6F0]/10">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#E6B87D]">
                  {activePhoto.subtitle}
                </p>
                <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#FBF6F0]">
                  {activePhoto.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close lightbox"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#FBF6F0]/10 text-[#FBF6F0] transition-colors hover:bg-[#B85038] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6B87D] cursor-pointer"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Image viewport preserving exact aspect ratio */}
            <div className="relative flex items-center justify-center w-full overflow-hidden rounded-xl sm:rounded-2xl bg-[#160B08]">
              <Image
                src={activePhoto.src}
                alt={activePhoto.alt}
                width={activePhoto.width}
                height={activePhoto.height}
                unoptimized
                className="max-h-[62vh] sm:max-h-[70vh] w-auto max-w-full object-contain rounded-xl"
              />

              {/* Prev / Next Controls */}
              <button
                type="button"
                onClick={showPrevious}
                aria-label="Previous image"
                className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-[#23140F]/80 text-[#FBF6F0] border border-[#E6B87D]/30 backdrop-blur-sm transition-all hover:bg-[#B85038] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6B87D] cursor-pointer"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>

              <button
                type="button"
                onClick={showNext}
                aria-label="Next image"
                className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-[#23140F]/80 text-[#FBF6F0] border border-[#E6B87D]/30 backdrop-blur-sm transition-all hover:bg-[#B85038] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6B87D] cursor-pointer"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            </div>

            <p className="mt-3 sm:mt-4 text-center text-xs sm:text-sm text-[#EAD9C8]/90 max-w-2xl">
              {activePhoto.caption}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
