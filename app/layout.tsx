import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Discover Petra – The Rose-Red City | Jordan",
  description:
    "Explore Petra, Jordan's Rose-Red City and one of the New Seven Wonders of the World. Experience Al-Khazneh, the Siq, audio narration, photography, and video.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FBF6F0] text-[#261610] selection:bg-[#B85038]/20 selection:text-[#261610]">
        {children}
      </body>
    </html>
  );
}
