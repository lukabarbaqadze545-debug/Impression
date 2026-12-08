"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { createSculptureScene, View } from "./sculptureScene";

type Props = { rotation?: number; interactive?: boolean; color?: string };
type Scene = ReturnType<typeof createSculptureScene>;

export default function Sculpture({
  rotation,
  color,
  interactive = true,
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const poster = useRef<HTMLDivElement>(null);
  const values = useRef({ rotation, color });
  const updateControls = useRef<(() => void) | null>(null);
  useEffect(() => {
    values.current = { rotation, color };
    updateControls.current?.();
  }, [rotation, color]);

  useEffect(() => {
    const root = host.current,
      layer = stage.current,
      image = poster.current;
    if (!root || !layer || !image) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(pointer: fine)");
    const { connection } = navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    };
    const lowPower = (navigator.hardwareConcurrency || 4) < 4 ||
      connection?.saveData || ["slow-2g", "2g", "3g"].includes(connection?.effectiveType ?? "");
    let active = true,
      visible = false,
      loading = false,
      unavailable = false,
      liveRequested = false;
    let scene: Scene | undefined;
    let pointerX = 0,
      pointerY = 0,
      scroll = 0;
    const reveal = (enabled: boolean) => {
      image.style.opacity = enabled ? "0" : "1";
      layer.style.opacity = enabled ? "1" : "0";
    };
    function view(): View {
      return {
        pitch: pointerY * 0.16,
        yaw:
          ((values.current.rotation ?? 0) * Math.PI) / 180 +
          pointerX * 0.23 +
          scroll,
        color: values.current.color,
      };
    }
    function fallback() {
      const angle = ((values.current.rotation ?? 0) * Math.PI) / 180;
      // In the lab a real render from the nearest camera angle stays available
      // to devices where a graphics context cannot be created.
      const frame = ((Math.round((angle * 24) / (Math.PI * 2)) % 24) + 24) % 24;
      const element = image!.querySelector("img");
      if (element && values.current.rotation !== undefined) {
        const src =
          frame === 0
            ? "/sculpture.webp"
            : "/sculpture-turn-" + frame + ".webp";
        const source = image!.querySelector("source");
        const small = frame === 0 ? "/sculpture-small.webp" : src;
        if (source && source.srcset !== small) source.srcset = small;
        if (element.getAttribute("src") !== src)
          element.setAttribute("src", src);
      }
      image!.style.transform =
        interactive && !media.matches
          ? "perspective(800px) rotateY(" +
            pointerX * 4 +
            "deg) rotateX(" +
            pointerY * 3 +
            "deg)"
          : "";
      reveal(false);
    }
    function lost() {
      unavailable = true;
      scene?.dispose();
      scene = undefined;
      fallback();
    }
    async function update(manual = false) {
      if (!active || !visible) return;
      liveRequested = !!values.current.rotation || manual;
      if (lowPower || media.matches || unavailable) {
        fallback();
        return;
      }
      if (!liveRequested) {
        reveal(false);
        return;
      }
      if (!scene) {
        if (loading) return;
        loading = true;
        try {
          const { createSculptureScene } = await import("./sculptureScene");
          if (!active) return;
          scene = createSculptureScene(layer!, lost);
        } catch {
          if (active) lost();
          return;
        } finally {
          loading = false;
        }
      }
      if (!visible || !active || !liveRequested) return;
      scene.update(view(), media.matches);
      reveal(true);
    }
    const move = (e: PointerEvent) => {
      if (!interactive || media.matches || e.pointerType === "touch") return;
      const bounds = root.getBoundingClientRect();
      pointerX = ((e.clientX - bounds.left) / bounds.width) * 2 - 1;
      pointerY = ((e.clientY - bounds.top) / bounds.height) * 2 - 1;
      void update(true);
    };
    const leave = () => {
      pointerX = 0;
      pointerY = 0;
      void update();
    };
    const onScroll = () => {
      if (!interactive || !visible || media.matches || !finePointer.matches) return;
      scroll = Math.min(
        0.32,
        Math.max(
          0,
          (-root.getBoundingClientRect().top / window.innerHeight) * 0.45,
        ),
      );
      void update(scroll > 0.008 || pointerX !== 0 || pointerY !== 0);
    };
    const refresh = () => {
      void update();
    };
    updateControls.current = refresh;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && values.current.rotation) void update();
    });
    observer.observe(root);
    media.addEventListener("change", refresh);
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", leave);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      active = false;
      observer.disconnect();
      media.removeEventListener("change", refresh);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", onScroll);
      updateControls.current = null;
      scene?.dispose();
    };
  }, [interactive]);

  const surface = {
    position: "absolute",
    inset: 0,
    transition: "opacity 180ms ease-out",
  } as const;
  return (
    <div
      ref={host}
      aria-hidden="true"
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        isolation: "isolate",
      }}
    >
      <div ref={poster} style={surface}>
        <picture style={{ display: "block", height: "100%" }}>
          <source media="(max-width: 840px)" srcSet="/sculpture-small.webp" />
          <Image
            src="/sculpture.webp"
            alt=""
            width={1120}
            height={1000}
            loading={interactive ? "eager" : "lazy"}
            fetchPriority={interactive ? "high" : "auto"}
            unoptimized
            draggable={false}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              display: "block",
              userSelect: "none",
            }}
          />
        </picture>
      </div>
      <div ref={stage} style={{ ...surface, opacity: 0 }} />
    </div>
  );
}
