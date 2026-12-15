"use client";

import Image from "next/image";
import { useState } from "react";
import {
  PETRA_DESCRIPTION_PARAGRAPHS,
  PETRA_LANDMARKS,
} from "@/lib/petra-data";
import { ScrollReveal } from "@/components/ScrollReveal";
import { TextToSpeechPlayer } from "@/components/TextToSpeechPlayer";

export function AboutSection() {
  const [activeParagraph, setActiveParagraph] = useState<number | null>(null);

  return (
    <section
      id="about"
      className="relative pt-8 pb-14 sm:pt-14 sm:pb-24 bg-[#FBF6F0] text-[#261610] overflow-hidden"
    >
      {/* Subtle decorative sandstone aura */}
      <div
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[780px] h-[340px] rounded-full bg-[#D49A58]/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-4xl px-4 sm:px-8">
        <ScrollReveal>
          <div className="text-center">
            <span className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] sm:tracking-[0.26em] text-[#B85038]">
              <span className="h-px w-5 sm:w-6 bg-[#B85038]/60" />
              Ancient Nabataean Heritage
              <span className="h-px w-5 sm:w-6 bg-[#B85038]/60" />
            </span>

            <h2 className="mt-3 sm:mt-4 font-serif text-[1.9rem] sm:text-4xl md:text-5xl font-semibold text-[#23140F] tracking-tight leading-tight">
              The Story Carved in Stone
            </h2>
          </div>
        </ScrollReveal>

        {/* TTS Audio Player */}
        <ScrollReveal delayMs={100} className="mt-7 sm:mt-10 relative z-20">
          <TextToSpeechPlayer
            paragraphs={PETRA_DESCRIPTION_PARAGRAPHS}
            onActiveParagraphChange={setActiveParagraph}
          />
        </ScrollReveal>

        {/* Editorial description prose */}
        <ScrollReveal delayMs={180} className="mt-7 sm:mt-10">
          <article className="rounded-2xl sm:rounded-3xl border border-[#5A382A]/12 bg-white/75 backdrop-blur-sm p-5 sm:p-11 shadow-xl shadow-[#5A382A]/5">
            <div className="space-y-4 sm:space-y-6 text-[0.98rem] sm:text-[1.125rem] leading-[1.78] sm:leading-[1.85] text-[#3A2118]">
              {PETRA_DESCRIPTION_PARAGRAPHS.map((paragraph, index) => {
                const isSpoken = activeParagraph === index;
                const isFirst = index === 0;
                return (
                  <p
                    key={index}
                    className={`rounded-xl transition-all duration-300 ${
                      isSpoken
                        ? "bg-[#F4EAE0]/90 -mx-2 px-2 py-1.5 sm:-mx-3 sm:px-3 sm:py-2 ring-1 ring-[#B85038]/30 text-[#23140F]"
                        : ""
                    } ${
                      isFirst
                        ? "first-letter:float-left first-letter:mr-2.5 sm:first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-4xl sm:first-letter:text-5xl first-letter:font-semibold first-letter:leading-none first-letter:text-[#B85038]"
                        : ""
                    }`}
                  >
                    {paragraph}
                  </p>
                );
              })}
            </div>

            {/* Architectural highlights bar */}
            <div className="mt-8 pt-6 sm:mt-10 sm:pt-8 border-t border-[#5A382A]/12 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-center">
              {PETRA_LANDMARKS.map((landmark) => (
                <div
                  key={landmark.label}
                  className="group overflow-hidden rounded-xl sm:rounded-2xl bg-[#F4EAE0]/75 border border-[#D49A58]/25 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#23140F]/10">
                    <Image
                      src={landmark.image}
                      alt={landmark.alt}
                      width={landmark.width}
                      height={landmark.height}
                      unoptimized
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="px-2.5 py-2.5 sm:px-3 sm:py-3">
                    <p className="font-serif text-base sm:text-lg font-semibold text-[#23140F]">
                      {landmark.label}
                    </p>
                    <p className="mt-0.5 text-[11px] sm:text-xs text-[#7D4B37] font-medium">
                      {landmark.sub}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </article>
        </ScrollReveal>
      </div>
    </section>
  );
}
