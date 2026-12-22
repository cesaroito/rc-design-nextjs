"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { expenses, formatReais, months, REAIS_PER_POINT, totalOf, type GroupFilter } from "@/lib/open-data/expenses";
import type { HoveredColumn } from "./ColumnTargets";
import { useCanRender3d } from "./environment";
import { ExpenseBars } from "./ExpenseBars";
import { GroupFilterControl } from "./GroupFilterControl";

const ParticleScene = dynamic(() => import("./ParticleScene"), { ssr: false });

const LAST_STAGE = 2;
const ROTATION_PER_PIXEL = 0.006;

// Mantém cada etapa parada enquanto o texto dela está no centro da tela.
function settle(progress: number) {
  const stage = Math.min(Math.floor(progress), LAST_STAGE);
  const mix = Math.min(Math.max((progress - stage - 0.2) / 0.6, 0), 1);
  return Math.min(stage + mix * mix * (3 - 2 * mix), LAST_STAGE);
}

function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-7xl items-end px-4 pb-14 md:px-6 lg:items-center lg:pb-0 ${className}`}>
      <div className="pointer-events-auto max-w-xl">{children}</div>
    </div>
  );
}

const headingClass = "mb-5 text-4xl font-semibold leading-[1.05] tracking-tight text-(--ink) text-balance md:text-6xl";
const textClass = "mb-7 text-lg leading-relaxed text-(--ink-80)";
const eyebrowClass = "mb-4 font-mono text-sm text-(--story-eyebrow)";

export function DataStory() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef(0);
  const rotation = useRef(0);
  const dragStart = useRef<number | null>(null);
  const canRender3d = useCanRender3d();
  const [idle, setIdle] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);
  const [filter, setFilter] = useState<GroupFilter>(null);
  const [hovered, setHovered] = useState<HoveredColumn | null>(null);

  // O 3D só começa a baixar depois que a página já está pronta para uso.
  useEffect(() => {
    if (typeof requestIdleCallback === "undefined") {
      const timer = setTimeout(() => setIdle(true), 600);
      return () => clearTimeout(timer);
    }
    const request = requestIdleCallback(() => setIdle(true), { timeout: 2500 });
    return () => cancelIdleCallback(request);
  }, []);

  useEffect(() => {
    const element = track.current;
    if (!element) return;

    const update = () => {
      const { top, height } = element.getBoundingClientRect();
      const panelHeight = height / (LAST_STAGE + 1);
      stage.current = settle(Math.max(0, -top / panelHeight));
    };
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));

    update();
    observer.observe(element);
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      observer.disconnect();
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);

  function handleDrag(event: PointerEvent) {
    if (dragStart.current === null) return;
    rotation.current += (event.clientX - dragStart.current) * ROTATION_PER_PIXEL;
    dragStart.current = event.clientX;
  }

  return (
    <div className="bg-(--story-bg) text-(--ink)">
      <div
        ref={track}
        className="relative touch-pan-y"
        onPointerDown={(event) => { dragStart.current = event.clientX; }}
        onPointerMove={handleDrag}
        onPointerUp={() => { dragStart.current = null; }}
        onPointerLeave={() => { dragStart.current = null; setHovered(null); }}
      >
        <div className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden">
          {canRender3d === false && (
            <div aria-hidden="true" className="absolute inset-0 bg-(image:--story-poster) bg-cover bg-center" />
          )}
          {canRender3d && idle && (
            <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}>
              <ParticleScene
                stage={stage}
                rotation={rotation}
                filter={filter}
                active={visible}
                eventSource={track}
                onHover={setHovered}
                onReady={() => setReady(true)}
              />
            </div>
          )}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-t from-(--story-bg) via-(--story-bg)/70 via-40% to-60% lg:bg-linear-to-r lg:from-(--story-bg) lg:via-(--story-bg)/70 lg:via-35% lg:to-55%" />
        </div>

        <div className="pointer-events-none relative -mt-[calc(100svh-4rem)]">
          <Panel>
            <p className={eyebrowClass}>Software, dados e automação</p>
            <h1 className={headingClass}>Do dado disperso à decisão</h1>
            <p className={textClass}>
              Informação espalhada não ajuda ninguém. A Rino conecta sistemas, organiza dados e constrói o software que coloca tudo para trabalhar.
            </p>
            <Link href="/contato" className="inline-flex items-center gap-2 rounded-xl bg-[#c62d3a] px-6 py-4 font-semibold text-white hover:bg-[#a8212e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--accent)">
              Conte seu desafio <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Panel>

          <Panel>
            <p className={eyebrowClass}>Software sob medida</p>
            <h2 className={headingClass}>Cada sistema no seu lugar, todos conversando</h2>
            <p className={textClass}>
              Planilhas, ERP, CRM e WhatsApp passam a alimentar um só fluxo, feito para o jeito como a sua equipe trabalha.
            </p>
          </Panel>

          <Panel>
            <p className={eyebrowClass}>Dados e painéis</p>
            <h2 className={headingClass}>{formatReais(totalOf(filter))} para explorar</h2>
            <p className={textClass}>
              Estes pontos são dados reais: a cota parlamentar da Câmara em {expenses.year}, por estado e mês. Cada ponto vale R$ {REAIS_PER_POINT / 1000} mil.
              {canRender3d && " Arraste para girar e aponte uma coluna para ver o valor."}
            </p>
            <GroupFilterControl value={filter} onChange={setFilter} />
          </Panel>
        </div>

        {hovered && (
          <div
            role="status"
            className="pointer-events-none fixed z-40 rounded-lg border border-(--line) bg-(--surface) px-3 py-2 text-sm shadow-xl"
            style={{ left: hovered.x, top: hovered.y, transform: "translate(-50%, calc(-100% - 16px))" }}
          >
            <span className="text-(--ink-75)">{expenses.states[hovered.state]} · {months[hovered.month]}</span>{" "}
            <strong className="font-mono font-medium">{formatReais(hovered.value)}</strong>
          </div>
        )}
      </div>

      <section className="border-t border-(--line) px-4 py-20 md:px-6" aria-labelledby="expense-bars-title">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 id="expense-bars-title" className="mb-4 text-3xl font-semibold text-(--ink)">Os dez estados com maior despesa</h2>
            <p className="mb-6 text-(--ink-80)">O mesmo dado e o mesmo filtro, em uma leitura direta.</p>
            <GroupFilterControl value={filter} onChange={setFilter} />
            <p className="mt-8 text-sm leading-relaxed text-(--ink-75)">
              Fonte: <a className="underline underline-offset-4" href="https://dadosabertos.camara.leg.br/">Dados Abertos da Câmara dos Deputados</a>, arquivo de {expenses.updatedAt.split("-").reverse().join("/")}. Valores líquidos, com estornos descontados e sem as lideranças partidárias. Os meses recentes ainda podem receber lançamentos.
            </p>
          </div>
          <ExpenseBars filter={filter} />
        </div>
      </section>
    </div>
  );
}
