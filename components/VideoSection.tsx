import { PETRA_YOUTUBE_EMBED_URL } from "@/lib/petra-data";
import { ScrollReveal } from "@/components/ScrollReveal";

export function VideoSection() {
  return (
    <section
      id="video"
      className="relative py-14 sm:py-24 bg-[#23140F] text-[#FBF6F0] overflow-hidden"
    >
      {/* Subtle warm radial canyon glow */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[500px] rounded-full bg-[#B85038]/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-5xl px-4 sm:px-8">
        <ScrollReveal>
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] sm:tracking-[0.26em] text-[#E6B87D]">
              <span className="h-px w-5 sm:w-6 bg-[#E6B87D]/60" />
              Cinematic Tour
              <span className="h-px w-5 sm:w-6 bg-[#E6B87D]/60" />
            </span>

            <h2 className="mt-3 sm:mt-4 font-serif text-[1.9rem] sm:text-4xl md:text-5xl font-semibold text-[#FBF6F0] tracking-tight leading-tight">
              Experience the Beauty of Petra
            </h2>

            <p className="mt-3 sm:mt-4 text-sm sm:text-lg text-[#EAD9C8]/85 leading-relaxed">
              Step inside southern Jordan’s ancient canyon passages and witness
              sunlight sweeping across Petra’s carved sandstone monuments.
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal delayMs={120} className="mt-8 sm:mt-12">
          <div className="rounded-2xl sm:rounded-3xl border border-[#E6B87D]/25 bg-gradient-to-b from-[#3A2118]/70 to-[#1A0E0A]/90 p-2.5 sm:p-5 shadow-2xl shadow-black/50">
            <div className="relative aspect-video w-full overflow-hidden rounded-xl sm:rounded-2xl bg-[#140A07]">
              <iframe
                src={PETRA_YOUTUBE_EMBED_URL}
                title="Experience the Beauty of Petra"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                loading="lazy"
                className="absolute inset-0 h-full w-full border-0"
              />
            </div>

            <div className="mt-3 sm:mt-4 px-1.5 sm:px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 text-[11px] sm:text-sm text-[#EAD9C8]/80">
              <span>Petra Archaeological Park · Ma’an Governorate, Jordan</span>
              <span className="text-[#E6B87D]">16:9 HD Tour</span>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
