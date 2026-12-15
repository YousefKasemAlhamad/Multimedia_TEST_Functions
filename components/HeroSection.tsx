import Image from "next/image";
import { PETRA_HERO_IMAGE } from "@/lib/petra-data";

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative min-h-[92vh] sm:min-h-screen flex items-center justify-center overflow-hidden bg-[#1D100C] py-16 sm:py-20"
    >
      {/* Full-bleed atmospheric background image */}
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <Image
          src={PETRA_HERO_IMAGE}
          alt=""
          fill
          priority
          unoptimized
          sizes="100vw"
          className="object-cover object-center animate-hero-zoom opacity-55"
        />
        {/* Warm canyon gradient overlays for depth and readable contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#190D09]/95 via-[#25130E]/78 to-[#190D09]/70" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#190D09] via-transparent to-[#190D09]/65" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(212,154,88,0.18),transparent_55%)]" />
      </div>

      {/* Foreground content */}
      <div className="relative z-10 mx-auto max-w-6xl w-full px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-7 text-center lg:text-left">
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-[4.25rem] font-semibold tracking-tight text-[#FBF6F0] leading-[1.08] drop-shadow-sm">
            Discover Petra –{" "}
            <span className="text-[#E6B87D] italic font-normal">
              The Rose-Red City
            </span>
          </h1>

          <p className="mt-6 max-w-2xl mx-auto lg:mx-0 text-base sm:text-lg md:text-xl leading-relaxed text-[#EAD9C8]/95 font-normal">
            Journey through the towering sandstone canyons of southern Jordan to
            witness the ancient Nabataean capital—where timeless facades glow in
            rose, ochre, and desert gold.
          </p>

          {/* Subtle heritage metrics strip */}
          <dl className="mt-12 pt-8 border-t border-[#FBF6F0]/15 grid grid-cols-3 gap-4 max-w-lg mx-auto lg:mx-0">
            <div>
              <dt className="text-[11px] uppercase tracking-[0.18em] text-[#E6B87D]/85">
                Founded
              </dt>
              <dd className="mt-1 font-serif text-xl sm:text-2xl font-semibold text-[#FBF6F0]">
                c. 300 BCE
              </dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.18em] text-[#E6B87D]/85">
                Recognition
              </dt>
              <dd className="mt-1 font-serif text-xl sm:text-2xl font-semibold text-[#FBF6F0]">
                New 7 Wonders
              </dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.18em] text-[#E6B87D]/85">
                Icon
              </dt>
              <dd className="mt-1 font-serif text-xl sm:text-2xl font-semibold text-[#FBF6F0]">
                Al-Khazneh
              </dd>
            </div>
          </dl>
        </div>

        {/* Editorial framed portrait card on desktop to showcase the Siq composition cleanly */}
        <div className="hidden lg:flex lg:col-span-5 justify-end">
          <div className="relative w-full max-w-[340px] rounded-3xl border border-[#E6B87D]/30 bg-[#2A1711]/60 p-3 backdrop-blur-md shadow-2xl shadow-black/50">
            <div className="overflow-hidden rounded-2xl">
              <Image
                src={PETRA_HERO_IMAGE}
                alt="Sunlit glimpse of Al-Khazneh through the narrow canyon walls of The Siq in Petra"
                width={452}
                height={678}
                priority
                unoptimized
                className="w-full h-auto object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>
            <div className="mt-3 px-1 flex items-center justify-between text-xs text-[#EAD9C8]/90">
              <span className="font-medium tracking-wide">
                The Siq · Al-Khazneh
              </span>
              <span className="text-[#E6B87D]">30.3285° N, 35.4444° E</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom scroll cue */}
      <div className="hidden sm:flex absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex-col items-center gap-1.5 text-[#EAD9C8]/70">
        <span className="text-[10px] uppercase tracking-[0.28em]">Scroll</span>
        <span className="h-6 w-px bg-gradient-to-b from-[#E6B87D]/70 to-transparent" />
      </div>
    </section>
  );
}
