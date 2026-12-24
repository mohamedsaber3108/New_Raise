import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import StatsStrip from "@/components/StatsStrip";
import ExperienceSection from "@/components/ExperienceSection";
import SpeakersPreview from "@/components/SpeakersPreview";
import CTASection from "@/components/CTASection";
import Footer from "@/components/Footer";
import NileJourneyEngine from "@/components/nile/NileJourneyEngine";
import NileProgressNav from "@/components/nile/NileProgressNav";
import NileWaveDivider from "@/components/nile/NileWaveDivider";
import NileDockSection from "@/components/nile/NileDockSection";
import DealFlowMoment from "@/components/nile/DealFlowMoment";
import SmoothScrollProvider from "@/components/nile/SmoothScrollProvider";
import RippleReveal from "@/components/nile/RippleReveal";
import { useLanguage } from "@/i18n";

const docks = [
  { id: "hero", label: "Arrival", progress: 0 },
  { id: "stats", label: "Impact", progress: 0.15 },
  { id: "experience", label: "Discovery", progress: 0.35 },
  { id: "speakers", label: "Voices", progress: 0.6 },
  { id: "tickets", label: "Book", progress: 0.85 },
];

const Index = () => {
  const { t } = useLanguage();

  return (
    <SmoothScrollProvider>
      <NileJourneyEngine docks={docks}>
        <div className="min-h-screen">
          <Navbar />
          <NileProgressNav />

          {/* Beat 1: Arrival */}
          <div id="hero">
            <HeroSection />
          </div>

          <NileWaveDivider variant="mixed" />

          {/* Beat 2: Momentum — stats as city light reflections */}
          <div id="stats">
            <RippleReveal>
              <StatsStrip />
            </RippleReveal>
          </div>

          <NileWaveDivider variant="teal" />

          {/* Beat 3: Discovery — dock stops */}
          <div id="experience">
            <RippleReveal>
              <ExperienceSection />
            </RippleReveal>
          </div>

          <NileWaveDivider variant="coral" />

          {/* Beat 4: Scale — speakers */}
          <div id="speakers">
            <RippleReveal>
              <SpeakersPreview />
            </RippleReveal>
          </div>

          <NileWaveDivider variant="mixed" />

          {/* Beat 5: Conversion Peak — boat docks */}
          <div id="tickets">
            <DealFlowMoment>
              <RippleReveal>
                <CTASection />
              </RippleReveal>
            </DealFlowMoment>
          </div>

          <Footer />
        </div>
      </NileJourneyEngine>
    </SmoothScrollProvider>
  );
};

export default Index;
