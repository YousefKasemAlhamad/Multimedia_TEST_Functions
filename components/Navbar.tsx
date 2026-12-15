"use client";

import { useEffect, useState } from "react";
import { NAV_LINKS } from "@/lib/petra-data";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("home");

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);

      const sectionIds = NAV_LINKS.map((link) => link.id);
      const scrollPosition = window.scrollY + 140;

      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSection(sectionIds[i]);
          break;
        }
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();
    const targetId = href.replace("#", "");
    const target = document.getElementById(targetId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setMobileOpen(false);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled
          ? "bg-[#23140F]/92 backdrop-blur-md border-b border-[#D49A58]/20 shadow-lg shadow-[#23140F]/15 py-3"
          : "bg-gradient-to-b from-[#1A0E0A]/80 to-transparent py-5"
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto max-w-6xl px-5 sm:px-8 flex items-center justify-between"
      >
        <a
          href="#home"
          onClick={(e) => handleLinkClick(e, "#home")}
          className="group flex items-center gap-3 text-[#FBF6F0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D49A58] rounded-lg px-1 py-0.5"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#C8634B] to-[#8E3824] border border-[#E6B87D]/30 shadow-inner transition-transform duration-300 group-hover:scale-105">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              className="h-5 w-5 text-[#FBF6F0]"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 20h16M6 20V9l6-5 6 5v11M9 20v-7a3 3 0 0 1 6 0v7M3 9h18"
              />
            </svg>
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-serif text-xl font-semibold tracking-wider text-[#FBF6F0]">
              PETRA
            </span>
            <span className="text-[10px] uppercase tracking-[0.26em] text-[#E6B87D]">
              Jordan
            </span>
          </div>
        </a>

        {/* Desktop links */}
        <ul className="hidden md:flex items-center gap-1.5 rounded-full bg-[#FBF6F0]/10 px-2 py-1.5 backdrop-blur-sm border border-[#FBF6F0]/15">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <li key={link.id}>
                <a
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className={`relative rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D49A58] ${
                    isActive
                      ? "bg-[#B85038] text-[#FBF6F0] shadow-sm"
                      : "text-[#F4EAE0]/85 hover:text-[#FBF6F0] hover:bg-[#FBF6F0]/10"
                  }`}
                >
                  {link.label}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-menu"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="md:hidden inline-flex items-center justify-center rounded-xl p-2.5 text-[#FBF6F0] bg-[#FBF6F0]/10 border border-[#FBF6F0]/15 hover:bg-[#FBF6F0]/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D49A58]"
        >
          {mobileOpen ? (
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
          ) : (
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
                d="M4 7h16M4 12h16M4 17h16"
              />
            </svg>
          )}
        </button>
      </nav>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          className="md:hidden mx-4 mt-3 rounded-2xl bg-[#23140F]/95 backdrop-blur-lg border border-[#D49A58]/25 p-3 shadow-2xl"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <li key={link.id}>
                  <a
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link.href)}
                    className={`block rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-[#B85038] text-[#FBF6F0]"
                        : "text-[#F4EAE0]/90 hover:bg-[#FBF6F0]/10 hover:text-[#FBF6F0]"
                    }`}
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </header>
  );
}
