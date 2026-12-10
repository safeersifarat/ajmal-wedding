"use client";

import { useState } from "react";
import { InvitationGate } from "@/components/InvitationGate";
import { AutoJourneyExperience } from "@/components/AutoJourneyExperience";

export default function Home() {
  const [gateOpened, setGateOpened] = useState(false);
  const [gateKey, setGateKey] = useState(0);

  const handleReplayGate = () => {
    setGateKey((prev) => prev + 1);
    setGateOpened(false);
  };

  return (
    <main className="relative min-h-[100dvh] bg-[var(--emerald-deep)] overflow-hidden">
      <InvitationGate
        key={gateKey}
        isOpen={gateOpened}
        onOpen={() => setGateOpened(true)}
      />

      <AutoJourneyExperience
        active={gateOpened}
        onReplayGate={handleReplayGate}
      />
    </main>
  );
}
