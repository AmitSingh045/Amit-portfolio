"use client";

import { useRef, useState, type ReactNode } from "react";
import { copy } from "@/data/profile";
import type { RequestStep } from "@/data/requestSteps";
import { gsap, PINNED_QUERY, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/scroll";
import { scrollStore } from "@/lib/scrollStore";
import Heading from "@/components/ui/Heading";
import StackFallback from "@/components/canvas/StackFallback";
import styles from "./RequestJourney.module.scss";

interface Props {
  steps: readonly Pick<RequestStep, "id" | "layer" | "title" | "body">[];
  code: readonly ReactNode[];
}

export default function JourneyStage({ steps, code }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const [step, setStep] = useState(0);
  const [pinned, setPinned] = useState(false);
  const last = steps.length - 1;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(PINNED_QUERY, () => {
        setPinned(true);

        // Hero to journey: the stack crosses over and opens.
        gsap.fromTo(
          scrollStore,
          { travel: 0 },
          {
            travel: 1,
            ease: "none",
            immediateRender: false,
            scrollTrigger: { trigger: sectionRef.current, start: "top bottom", end: "top top", scrub: true },
          }
        );

        // One unit of time per step. Each move lands as the text changes, then holds.
        const timeline = gsap.timeline({
          defaults: { ease: "power2.inOut", duration: 0.45 },
          scrollTrigger: {
            trigger: stageRef.current,
            start: "top top",
            end: () => `+=${window.innerHeight * 3.5}`,
            pin: true,
            scrub: 0.3,
            invalidateOnRefresh: true,
            onUpdate: (self) => setStep(Math.min(last, Math.floor(self.progress * steps.length))),
          },
        });
        for (let i = 1; i <= last; i++) timeline.to(scrollStore, { drop: i }, i - 0.35);
        timeline
          .to(scrollStore, { phase: 1, duration: 0.15, ease: "none" }, last + 0.3)
          .to(scrollStore, { rise: 1, duration: 0.45 }, last + 0.4)
          .to({}, { duration: 0.15 }, last + 0.85);
        triggerRef.current = timeline.scrollTrigger ?? null;

        return () => {
          triggerRef.current = null;
          Object.assign(scrollStore, { travel: 0, drop: 0, rise: 0, phase: 0 });
          setPinned(false);
          setStep(0);
        };
      });
    },
    { scope: sectionRef }
  );

  const goTo = (index: number) => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    // The last step ends with the light back at the top.
    const progress = (index + (index === last ? 0.95 : 0.5)) / steps.length;
    scrollToTarget(trigger.start + (trigger.end - trigger.start) * progress);
  };

  return (
    <section ref={sectionRef} className={styles.section} aria-labelledby="journey-title">
      <div ref={stageRef} className={styles.stage}>
        <div className={styles.copy}>
          <Heading id="journey-title" className={styles.title}>
            {copy.journey.title}
          </Heading>
          <p className={styles.intro}>{copy.journey.intro}</p>
          <ol className={styles.steps}>
            {steps.map((item, i) => {
              const label = (
                <>
                  <span className={styles.number} aria-hidden="true">
                    {i + 1}
                  </span>
                  {item.title}
                </>
              );
              return (
                <li key={item.id} className={styles.step} data-active={i === step || undefined} data-last={i === last || undefined}>
                  <div className={styles.flat}>
                    <StackFallback only={i} light={i === last ? "response" : "request"} />
                  </div>
                  <div className={styles.words}>
                    <h3 className={styles.stepTitle}>
                      {pinned ? (
                        <button
                          type="button"
                          aria-expanded={i === step}
                          aria-controls={`step-${item.id}`}
                          onClick={() => goTo(i)}
                        >
                          {label}
                        </button>
                      ) : (
                        <span>{label}</span>
                      )}
                    </h3>
                    <div id={`step-${item.id}`} className={styles.panel}>
                      <p className={styles.body}>{item.body}</p>
                      {code[i]}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
        <div className={styles.anchor} data-stack-anchor="journey">
          <StackFallback open={1} active={step} light={step === last ? "response" : "request"} standIn />
        </div>
      </div>
    </section>
  );
}
