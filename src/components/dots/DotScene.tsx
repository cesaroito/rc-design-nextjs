"use client";

import { useEffect, useRef } from "react";
import { subscribeToTheme } from "@/lib/theme";
import { createDots, placeDot, toneVariables, type FormationName } from "./formations";

const SMALL_WIDTH = 520;
const VIEW_WIDTH = 3.5;
const VIEW_HEIGHT = 2.3;
const CAMERA = 4.2;
const DEPTH_LEVELS = 4;
const INTRO_SECONDS = 1.4;
const TURN = Math.PI * 2;

interface DotSceneProps {
  formation: FormationName;
  // Ocupa toda a largura, mesmo que a cena seja cortada em cima e embaixo.
  fullWidth?: boolean;
}

// A mesma linguagem de pontos da home em um canvas 2D, sem carregar a biblioteca 3D.
export function DotScene({ formation, fullWidth = false }: DotSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const isStatic = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dots = createDots(0);
    let tones: string[] = [];
    let size = { width: 0, height: 0 };
    let turn = 0;
    let targetTurn = 0;
    let elapsed = isStatic ? INTRO_SECONDS : 0;
    let lastFrame = 0;
    let request = 0;

    const draw = () => {
      const { width, height } = size;
      const scale = fullWidth ? width / VIEW_WIDTH : Math.min(width / VIEW_WIDTH, height / VIEW_HEIGHT);
      const intro = 1 - (1 - Math.min(elapsed / INTRO_SECONDS, 1)) ** 3;
      const angle = turn - 0.32 + Math.sin(elapsed * 0.25) * 0.12;
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      const dotSize = Math.min(Math.max(scale * 0.0075, 1), 2.4);

      // Agrupa por cor e profundidade: um só traçado por grupo mantém o desenho rápido.
      const paths = tones.map(() => Array.from({ length: DEPTH_LEVELS }, () => new Path2D()));
      for (const dot of dots) {
        const [x, y, z, tone] = placeDot(formation, dot, elapsed);
        const spreadX = x + ((dot.b - 0.5) * 4 - x) * (1 - intro);
        const spreadY = y + ((dot.c - 0.5) * 2.4 - y) * (1 - intro);
        const depth = spreadX * sin + z * cos;
        const perspective = CAMERA / (CAMERA - depth);
        const screenX = width / 2 + (spreadX * cos - z * sin) * perspective * scale;
        const screenY = height / 2 - (spreadY - depth * 0.12) * perspective * scale;
        const level = Math.min(Math.max(Math.floor(((depth + 1.2) / 2.4) * DEPTH_LEVELS), 0), DEPTH_LEVELS - 1);
        const radius = dotSize * perspective * (0.8 + dot.a * 0.6);
        const path = paths[tone][level];
        path.moveTo(screenX + radius, screenY);
        path.arc(screenX, screenY, radius, 0, TURN);
      }

      context.clearRect(0, 0, width, height);
      paths.forEach((levels, tone) => {
        context.fillStyle = tones[tone];
        levels.forEach((path, level) => {
          context.globalAlpha = 0.4 + (0.6 * level) / (DEPTH_LEVELS - 1);
          context.fill(path);
        });
      });
    };

    const animate = (now: number) => {
      const delta = Math.min((now - lastFrame) / 1000, 0.05);
      lastFrame = now;
      elapsed += delta;
      turn += (targetTurn - turn) * Math.min(delta * 4, 1);
      draw();
      request = requestAnimationFrame(animate);
    };

    const readTones = () => {
      const styles = getComputedStyle(canvas);
      tones = toneVariables.map((name) => styles.getPropertyValue(name).trim());
      draw();
    };

    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const ratio = Math.min(devicePixelRatio, 2);
      size = { width, height };
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      dots = createDots(width < SMALL_WIDTH ? 900 : 1900);
      draw();
    });

    // Só anima enquanto está na tela.
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(request);
      if (isStatic || !entry.isIntersecting) return;
      lastFrame = performance.now();
      request = requestAnimationFrame(animate);
    });

    const followPointer = (event: PointerEvent) => {
      if (event.pointerType === "mouse") targetTurn = (event.clientX / innerWidth - 0.5) * 0.5;
    };

    readTones();
    const unsubscribe = subscribeToTheme(readTones);
    resize.observe(canvas);
    visibility.observe(canvas);
    addEventListener("pointermove", followPointer, { passive: true });
    return () => {
      cancelAnimationFrame(request);
      unsubscribe();
      resize.disconnect();
      visibility.disconnect();
      removeEventListener("pointermove", followPointer);
    };
  }, [formation, fullWidth]);

  return <canvas ref={canvasRef} aria-hidden="true" className="block size-full" />;
}
