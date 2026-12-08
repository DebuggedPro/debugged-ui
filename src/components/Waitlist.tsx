"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const Ctx = createContext<{ open: () => void }>({ open: () => {} });
export const useWaitlist = () => useContext(Ctx);

/** "Get early access" overlay: a glass sheet with an email field and a pill button. */
export function WaitlistProvider({ children }: { children: React.ReactNode }) {
  const [shown, setShown] = useState(false);
  const [done, setDone] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const open = useCallback(() => { setDone(false); setShown(true); }, []);
  useEffect(() => {
    if (!shown) return;
    const t = setTimeout(() => input.current?.focus(), 250);
    const k = (e: KeyboardEvent) => e.key === "Escape" && setShown(false);
    addEventListener("keydown", k);
    return () => { clearTimeout(t); removeEventListener("keydown", k); };
  }, [shown]);
  return (
    <Ctx.Provider value={{ open }}>
      {children}
      <AnimatePresence>
        {shown && (
          <motion.div className="wl-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onClick={() => setShown(false)}>
            <motion.div role="dialog" aria-modal="true" aria-labelledby="wl-title" className="wl-sheet" onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.94, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}>
              <div className="wl-head">
                <div>
                  <h2 id="wl-title">Get early access</h2>
                  <p>Join to hear first when new components land. Every component is free.</p>
                </div>
                <button className="wl-close" onClick={() => setShown(false)}>Close</button>
              </div>
              {done ? (
                <p className="wl-done">You are on the list. We will email you when your invite is ready.</p>
              ) : (
                <form className="wl-form" onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
                  <input ref={input} type="email" required placeholder="you@studio.com" aria-label="Email" />
                  <button type="submit">Join the waitlist</button>
                </form>
              )}
              <p className="wl-note">One email when your invite is ready. No spam.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
}
