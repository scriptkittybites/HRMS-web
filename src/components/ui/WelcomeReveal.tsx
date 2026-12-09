"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { DaffodilCat } from "@/components/ui/DaffodilCat";
import { DaffodilCrest } from "@/components/ui/DaffodilCrest";

const WELCOME_SESSION_KEY = "daffodil-welcomed-v1";

export function WelcomeReveal() {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let alreadyWelcomed = false;
    try {
      alreadyWelcomed = sessionStorage.getItem(WELCOME_SESSION_KEY) === "1";
      sessionStorage.setItem(WELCOME_SESSION_KEY, "1");
    } catch {
      // Ignore storage errors
    }

    const delay = prefersReducedMotion ? 120 : alreadyWelcomed ? 350 : 1550;
    const timer = setTimeout(() => {
      setVisible(false);
    }, delay);

    return () => clearTimeout(timer);
  }, [prefersReducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-label="Welcome to THE DAFFODIL"
          onClick={() => setVisible(false)}
          initial={{ opacity: 1 }}
          exit={
            prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -14 }
          }
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          style={{
            backgroundColor: "var(--bg-canvas)",
            backgroundImage: "var(--hero-spotlight)",
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-center cursor-pointer select-none"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="flex flex-col items-center gap-5"
          >
            <div className="flex items-center gap-3.5">
              <span className="h-px w-12 bg-gold/45" />
              <DaffodilCrest className="w-7 h-7 text-gold" />
              <span className="h-px w-12 bg-gold/45" />
            </div>

            <div className="relative flex items-center justify-center p-2">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full blur-2xl opacity-35"
                style={{ background: "var(--brass-metallic)" }}
              />
              <DaffodilCat
                variant="welcome"
                className="relative w-28 h-28 drop-shadow-[0_0_28px_rgba(214,181,120,0.32)]"
              />
            </div>

            <div className="space-y-2">
              <p className="font-mono text-xs uppercase tracking-[0.34em] pl-[0.34em] text-gold">
                Welcome to
              </p>
              <p className="font-serif text-4xl sm:text-5xl font-bold tracking-[0.22em] pl-[0.22em] uppercase text-ink">
                THE DAFFODIL
              </p>
              <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-muted">
                Grand Hotel &amp; Residences · Dhaka
              </p>
            </div>

            {/* Subtle Golden Curtain Sweep Line */}
            <div className="w-36 h-[1.5px] rounded-full bg-border/60 overflow-hidden mt-1">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.45, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  transformOrigin: "left center",
                  background: "var(--brass-metallic)",
                }}
                className="w-full h-full"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
