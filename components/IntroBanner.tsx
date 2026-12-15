import Image from "next/image";
import { PETRA_GALLERY_PHOTOS } from "@/lib/petra-data";

export function IntroBanner() {
  const thumbnail = PETRA_GALLERY_PHOTOS[1];

  return (
    <section
      aria-label="Petra Introduction"
      className="bg-gradient-to-b from-[#EDE0D1] via-[#F5ECE2] to-[#FBF6F0] border-b border-[#D49A58]/25 py-6 sm:py-11 px-4 sm:px-8"
    >
      <div className="mx-auto max-w-4xl flex items-center justify-center gap-4 sm:gap-7">
        <Image
          src={thumbnail.src}
          alt={thumbnail.alt}
          width={thumbnail.width}
          height={thumbnail.height}
          priority
          unoptimized
          className="h-20 w-16 sm:h-28 sm:w-24 shrink-0 rounded-xl sm:rounded-2xl object-cover shadow-lg shadow-[#5A382A]/20"
        />

        <span
          className="h-12 sm:h-14 w-px shrink-0 bg-gradient-to-b from-transparent via-[#B85038]/40 to-transparent"
          aria-hidden="true"
        />

        <h1 className="font-serif text-[1.35rem] sm:text-3xl md:text-4xl font-semibold tracking-tight text-[#23140F] text-left leading-snug">
          Discover the timeless magic of{" "}
          <span className="text-[#B85038] italic font-normal">Petra.</span>
        </h1>
      </div>
    </section>
  );
}
