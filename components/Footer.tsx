import { NAV_LINKS } from "@/lib/petra-data";

export function Footer() {
  return (
    <footer className="bg-[#180D09] text-[#EAD9C8] border-t border-[#E6B87D]/15">
      <div className="mx-auto max-w-6xl px-4 sm:px-8 py-10 sm:py-14">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 md:gap-8">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#C8634B] to-[#8E3824] text-[#FBF6F0] font-serif font-semibold">
                P
              </span>
              <div>
                <p className="font-serif text-lg sm:text-xl font-semibold tracking-wider text-[#FBF6F0]">
                  PETRA · JORDAN
                </p>
                <p className="text-[11px] sm:text-xs text-[#E6B87D]">
                  The Rose-Red City · New Seven Wonders of the World
                </p>
              </div>
            </div>
            <p className="mt-3.5 sm:mt-4 max-w-md text-xs sm:text-sm leading-relaxed text-[#EAD9C8]/75">
              Carved into the rose-tinted cliffs of southern Jordan, Petra
              stands as a timeless monument to Nabataean ingenuity and Jordanian
              cultural heritage.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap gap-x-5 gap-y-2.5 sm:gap-6"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={link.href}
                className="text-sm font-medium text-[#EAD9C8]/85 transition-colors hover:text-[#E6B87D]"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-8 pt-5 sm:mt-10 sm:pt-6 border-t border-[#FBF6F0]/10 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-center sm:text-left text-xs text-[#EAD9C8]/65">
          <p>Discover Petra, Jordan · UNESCO World Heritage Site</p>
          <a
            href="#home"
            className="inline-flex items-center gap-1.5 text-[#E6B87D] hover:text-[#FBF6F0] transition-colors"
          >
            <span>Back to top</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-3.5 w-3.5"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 15l7-7 7 7"
              />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  );
}
