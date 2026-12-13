"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";

const SPLASH_DURATION_MS = 5000;

export function SplashScreen() {
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const exitTimer = window.setTimeout(() => setExiting(true), SPLASH_DURATION_MS);
    const hideTimer = window.setTimeout(() => setVisible(false), SPLASH_DURATION_MS + 500);
    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`splash-screen ${exiting ? "splash-screen--exit" : ""}`}
      aria-label="Empire Drop Taxi loading"
      role="status"
    >
      <div className="splash-lockup">
        {!logoFailed ? (
          <span className="splash-logo-wrap splash-animate-in">
            <Image
              src="/images/empire-drop-taxi-logo.png"
              alt="Empire Drop Taxi"
              width={2112}
              height={744}
              sizes="(max-width: 640px) 78vw, 320px"
              className="splash-logo h-auto w-full"
              priority
              onError={() => setLogoFailed(true)}
            />
          </span>
        ) : (
          <div className="splash-text-brand splash-animate-in" aria-label="Empire Drop Taxi">
            <span className="splash-text-empire">EMPIRE</span>
            <span className="splash-text-drop-taxi">DROP TAXI</span>
          </div>
        )}

        <span className="splash-rule splash-animate-rule" aria-hidden="true">
          <span />
        </span>

        {/* Always-visible text branding fallback/companion */}
        <div className="splash-wordmark splash-animate-in-delay">EMPIRE DROP TAXI</div>

        <span className="splash-tagline splash-animate-in-delay-2">{site.tagline}</span>

        <div className="splash-loader splash-animate-in-delay-2" aria-hidden="true">
          <span className="splash-loader-dot" />
          <span className="splash-loader-dot" />
          <span className="splash-loader-dot" />
        </div>
        <span className="splash-loading-text splash-animate-in-delay-2">Loading your ride...</span>
      </div>
    </div>
  );
}
