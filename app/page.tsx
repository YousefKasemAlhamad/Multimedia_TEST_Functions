import { IntroBanner } from "@/components/IntroBanner";
import { AboutSection } from "@/components/AboutSection";
import { VideoSection } from "@/components/VideoSection";
import { GallerySection } from "@/components/GallerySection";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <div id="home" className="flex flex-col min-h-screen">
      <main className="flex-1">
        <IntroBanner />
        <AboutSection />
        <VideoSection />
        <GallerySection />
      </main>
      <Footer />
    </div>
  );
}
