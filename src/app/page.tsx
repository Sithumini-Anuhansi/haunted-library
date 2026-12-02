import FeatureSection from "@/components/Entrance/FeatureSection";
import HeroSection from "@/components/Entrance/HeroSection";
import Navbar from "@/components/Entrance/Navbar";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-hl-black">
        <HeroSection />
        <FeatureSection />
      </main>
      <footer className="border-t border-hl-gold/20 bg-hl-black px-4 py-6 text-center text-sm text-hl-text-muted">
        Haunted Library
      </footer>
    </>
  );
}
