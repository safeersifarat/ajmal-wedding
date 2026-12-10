"use client";

import { InvitationGate } from "@/components/InvitationGate";

export default function InviteCardOnlyPage() {
  return (
    <main className="relative min-h-[100dvh] bg-[var(--emerald-deep)] overflow-hidden">
      <InvitationGate
        isOpen={false}
        onOpen={() => {}}
        showEnterButton={false}
      />
    </main>
  );
}
