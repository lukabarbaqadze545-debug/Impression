"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
export default function Motion() {
  const path = usePathname();
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = matchMedia("(pointer: fine) and (min-width: 900px)");
    let canceled = false;
    let teardown = () => {};
    async function start() {
      if (media.matches || !desktop.matches) return;
      const [{ default: Lenis }, { gsap }, { ScrollTrigger }] =
        await Promise.all([
          import("lenis"),
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
      if (canceled || media.matches || !desktop.matches) return;
      gsap.registerPlugin(ScrollTrigger);
      const lenis = new Lenis({
        autoRaf: true,
        smoothWheel: true,
        anchors: false,
        duration: 0.8,
      });
      lenis.on("scroll", ScrollTrigger.update);
      const context = gsap.context(() => {
        document
          .querySelectorAll<HTMLElement>(".work-card .project-art")
          .forEach((el) => {
            gsap.fromTo(
              el,
              { scale: 1.035 },
              {
                scale: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: el,
                  start: "top bottom",
                  end: "center center",
                  scrub: true,
                },
              },
            );
          });
        document.querySelectorAll<HTMLElement>(".reveal-line").forEach((el) =>
          gsap.fromTo(
            el,
            { scaleX: 0.08 },
            {
              scaleX: 1,
              transformOrigin: "left",
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top 95%",
                end: "top 56%",
                scrub: true,
              },
            },
          ),
        );
      });
      teardown = () => {
        context.revert();
        lenis.destroy();
      };
    }
    function arm() {
      if (!media.matches && desktop.matches)
        window.addEventListener("scroll", start, { once: true, passive: true });
    }
    arm();
    function change() {
      teardown();
      window.removeEventListener("scroll", start);
      arm();
    }
    media.addEventListener("change", change);
    desktop.addEventListener("change", change);
    return () => {
      canceled = true;
      window.removeEventListener("scroll", start);
      media.removeEventListener("change", change);
      desktop.removeEventListener("change", change);
      teardown();
    };
  }, [path]);
  return null;
}
