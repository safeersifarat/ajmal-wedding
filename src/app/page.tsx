"use client";

import { useState } from "react";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { InvitationGate } from "@/components/InvitationGate";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { CountdownSection } from "@/components/CountdownSection";
import { StorySection } from "@/components/StorySection";
import { EventsSection } from "@/components/EventsSection";
import { GallerySection } from "@/components/GallerySection";
import { RsvpSection } from "@/components/RsvpSection";
import { Footer } from "@/components/Footer";

export default function Home() {
  const [gateOpened, setGateOpened] = useState(false);
  const [gateKey, setGateKey] = useState(0);

  const handleReplayGate = () => {
    setGateKey((prev) => prev + 1);
    setGateOpened(false);
  };

  return (
    <SmoothScrollProvider>
      <InvitationGate
        key={gateKey}
        isOpen={gateOpened}
        onOpen={() => setGateOpened(true)}
      />

      <Navbar onReplayGate={handleReplayGate} />

      <main className="relative overflow-x-clip">
        <HeroSection gateOpened={gateOpened} />
        <CountdownSection />
        <StorySection />
        <EventsSection />
        <GallerySection />
        <RsvpSection />
      </main>

      <Footer />
    </SmoothScrollProvider>
  );
}
