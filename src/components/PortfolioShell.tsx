"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useAudio } from "./AudioProvider";
import { IntroGate } from "./IntroGate";
import { HeroSection } from "./HeroSection";
import { MarqueeDivider } from "./MarqueeDivider";

const NowSection = dynamic(() =>
  import("./NowSection").then((m) => m.NowSection)
);
const WorkSection = dynamic(() =>
  import("./WorkSection").then((m) => m.WorkSection)
);
const StackSection = dynamic(() =>
  import("./StackSection").then((m) => m.StackSection)
);
const GuestbookSection = dynamic(() =>
  import("./GuestbookSection").then((m) => m.GuestbookSection)
);
const FooterSection = dynamic(() =>
  import("./FooterSection").then((m) => m.FooterSection)
);

export function PortfolioShell() {
  const { entered } = useAudio();
  const [mountBelowFold, setMountBelowFold] = useState(entered);
  const [discordStatus, setDiscordStatus] = useState<
    "online" | "idle" | "dnd" | "offline"
  >("offline");

  useEffect(() => {
    if (entered) {
      setMountBelowFold(true);
      return;
    }
    const timer = window.setTimeout(() => setMountBelowFold(true), 4500);
    return () => window.clearTimeout(timer);
  }, [entered]);

  return (
    <>
      <IntroGate />
      <main id="main-content" className="relative z-20">
        <HeroSection discordStatus={discordStatus} />
        <MarqueeDivider />
        {mountBelowFold && (
          <>
            <NowSection onDiscordStatus={setDiscordStatus} />
            <WorkSection />
            <StackSection />
            <GuestbookSection />
            <FooterSection />
          </>
        )}
      </main>
    </>
  );
}
