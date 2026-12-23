"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { localizedPath, type LocaleProps } from "@/lib/i18n/routes";
import { expenses, formatReais, months, totalOf, type GroupFilter } from "@/lib/open-data/expenses";
import type { HoveredColumn } from "./ColumnTargets";
import { storyCopy } from "./copy";
import { useCanRender3d } from "./environment";
import { ExpenseBars } from "./ExpenseBars";
import { GroupFilterControl } from "./GroupFilterControl";
import { loadScene } from "./load-scene";
import { SceneBoundary } from "./SceneBoundary";
import { STAGES } from "./stages";

const ParticleScene = dynamic(loadScene, { ssr: false });

const HEADER_HEIGHT = 64;
const ROTATION_PER_PIXEL = 0.006;

const linkClass = "inline-flex items-center gap-2 rounded font-semibold text-(--accent) underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--accent)";

// A etapa muda enquanto a divisa entre dois blocos cruza o meio da tela, e fica parada fora disso.
function stageAt(sections: HTMLElement[]) {
  const viewport = innerHeight - HEADER_HEIGHT;
  return sections.slice(1).reduce((stage, section) => {
    const boundary = (section.getBoundingClientRect().top - HEADER_HEIGHT) / viewport;
    const mix = Math.min(Math.max((0.8 - boundary) / 0.6, 0), 1);
    return stage + mix * mix * (3 - 2 * mix);
  }, 0);
}

interface PanelProps {
  id?: string;
  eyebrow: string;
  title: string;
  text: string;
  main?: boolean;
  children: ReactNode;
}

function Panel({ id, eyebrow, title, text, main, children }: PanelProps) {
  const Heading = main ? "h1" : "h2";
  // No celular a nuvem ocupa a tela toda e precisa de um fundo sob o texto.
  const veil = main ? "max-lg:bg-linear-to-t max-lg:from-(--page-bg) max-lg:via-(--page-bg)/85 max-lg:via-60% max-lg:to-75%" : "";
  return (
    <div id={id} className={`container-rc flex min-h-[calc(100svh-4rem)] items-end pb-14 lg:items-center lg:pb-0 ${veil}`}>
      <div className="pointer-events-auto max-w-lg lg:max-w-[38vw] xl:max-w-lg">
        <p className="mb-4 font-mono text-sm text-(--story-eyebrow)">{eyebrow}</p>
        <Heading className="mb-5 text-4xl font-semibold leading-[1.05] tracking-tight text-balance md:text-6xl lg:text-5xl xl:text-6xl">{title}</Heading>
        <p className="mb-7 text-lg leading-relaxed text-(--ink-80)">{text}</p>
        {children}
      </div>
    </div>
  );
}

interface DataStoryProps extends LocaleProps {
  cases: ReactNode;
  contact: ReactNode;
}

export function DataStory({ cases, contact, locale = "pt" }: DataStoryProps) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef(0);
  const rotation = useRef(0);
  const dragStart = useRef<number | null>(null);
  const [failed, setFailed] = useState(false);
  const canRender3d = useCanRender3d() && !failed;
  const [idle, setIdle] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);
  const [filter, setFilter] = useState<GroupFilter>(null);
  const [hovered, setHovered] = useState<HoveredColumn | null>(null);

  const copy = storyCopy[locale];
  const serviceLink = (anchor: string, label: string) => (
    <Link href={localizedPath(`/servicos#${anchor}`, locale)} className={linkClass}>
      {label} <ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  );

  // O 3D só começa a baixar depois que a página terminou de carregar.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const start = () => { timer = setTimeout(() => setIdle(true), 200); };
    if (document.readyState === "complete") start();
    else addEventListener("load", start, { once: true });
    return () => {
      clearTimeout(timer);
      removeEventListener("load", start);
    };
  }, []);

  useEffect(() => {
    const element = track.current;
    if (!element) return;

    const sections = [...element.querySelectorAll<HTMLElement>("[data-stage]")];
    const update = () => {
      stage.current = stageAt(sections);
      setHovered(null);
    };
    const visibility = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));

    update();
    visibility.observe(element);
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      visibility.disconnect();
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);

  function handleDrag(event: PointerEvent) {
    if (dragStart.current === null) return;
    if (Math.round(stage.current) === STAGES.data) {
      rotation.current += (event.clientX - dragStart.current) * ROTATION_PER_PIXEL;
    }
    dragStart.current = event.clientX;
  }

  return (
    <div
      ref={track}
      className="relative touch-pan-y bg-(--page-bg) text-(--ink)"
      onPointerDown={(event) => { dragStart.current = event.clientX; }}
      onPointerMove={handleDrag}
      onPointerUp={() => { dragStart.current = null; }}
      onPointerCancel={() => { dragStart.current = null; }}
      onPointerLeave={() => { dragStart.current = null; setHovered(null); }}
    >
      <div className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden">
        {/* Mostra a nuvem desde o primeiro instante e se dissolve quando o 3D fica pronto. */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 bg-(image:--story-poster) bg-cover bg-position-[64%_50%] transition-opacity duration-1000 ${ready && !failed ? "opacity-0" : "opacity-100"}`}
        />
        {canRender3d && idle && (
          <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}>
            <SceneBoundary onError={() => setFailed(true)}>
              <ParticleScene
                locale={locale}
                stage={stage}
                rotation={rotation}
                filter={filter}
                active={visible}
                eventSource={track}
                onHover={setHovered}
                onReady={() => setReady(true)}
              />
            </SceneBoundary>
          </div>
        )}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-t from-(--page-bg) via-(--page-bg)/70 via-40% to-60% lg:bg-linear-to-r lg:from-(--page-bg) lg:via-(--page-bg)/70 lg:via-35% lg:to-55%" />
      </div>

      <div className="pointer-events-none relative -mt-[calc(100svh-4rem)]">
        <div data-stage={STAGES.opening}>
          <Panel {...copy.opening} main>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
              <Link href={localizedPath("/contato", locale)} className="inline-flex items-center gap-2 rounded-xl bg-[#c62d3a] px-6 py-4 font-semibold text-white hover:bg-[#a8212e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--accent)">
                {copy.opening.link} <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <a href="#dados" className={linkClass}>{copy.opening.explore}</a>
            </div>
          </Panel>
        </div>

        <div data-stage={STAGES.software}>
          <Panel {...copy.software}>{serviceLink("software-sob-medida", copy.software.link)}</Panel>
        </div>

        <div data-stage={STAGES.data}>
          <Panel
            id="dados"
            eyebrow={copy.data.eyebrow}
            title={copy.data.title(formatReais(totalOf(filter), locale))}
            text={canRender3d === false ? copy.data.staticText : copy.data.text}
          >
            <GroupFilterControl value={filter} onChange={setFilter} locale={locale} />
          </Panel>

          <section className="pointer-events-auto border-y border-(--line) bg-(--page-bg) py-20" aria-labelledby="expense-bars-title">
            <div className="container-rc grid gap-10 lg:grid-cols-[1fr_1.6fr]">
              <div>
                <h2 id="expense-bars-title" className="mb-4 text-3xl font-semibold">{copy.bars.title(expenses.year)}</h2>
                <p className="mb-6 text-(--ink-80)">{copy.bars.text}</p>
                <GroupFilterControl value={filter} onChange={setFilter} locale={locale} />
                <p className="mb-6 mt-8 text-sm leading-relaxed text-(--ink-75)">
                  {copy.bars.source} <a className="underline underline-offset-4" href="https://dadosabertos.camara.leg.br/">{copy.bars.sourceName}</a>
                  {copy.bars.sourceNotes(locale === "en" ? expenses.updatedAt : expenses.updatedAt.split("-").reverse().join("/"))}
                </p>
                {serviceLink("dados-e-paineis", copy.data.link)}
              </div>
              <ExpenseBars filter={filter} locale={locale} />
            </div>
          </section>
        </div>

        <div data-stage={STAGES.automation}>
          <Panel {...copy.automation}>{serviceLink("automacao-e-ia", copy.automation.link)}</Panel>
        </div>

        <div data-stage={STAGES.cases}>{cases}</div>
        <div data-stage={STAGES.contact}>{contact}</div>
      </div>

      {hovered && (
        <div
          role="status"
          className="pointer-events-none fixed z-40 rounded-lg border border-(--line) bg-(--surface) px-3 py-2 text-sm shadow-xl"
          style={{ left: hovered.x, top: hovered.y, transform: "translate(-50%, calc(-100% - 16px))" }}
        >
          <span className="text-(--ink-75)">{expenses.states[hovered.state]} · {months[locale][hovered.month]}</span>{" "}
          <strong className="font-mono font-normal">{formatReais(hovered.value, locale)}</strong>
        </div>
      )}
    </div>
  );
}
