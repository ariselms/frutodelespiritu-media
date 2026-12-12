interface LearningPillar {
  readonly id: string;
  readonly badge: string;
  readonly title: string;
  readonly description: string;
}

const LEARNING_PILLARS: readonly LearningPillar[] = [
  {
    id: "ten-languages",
    badge: "10 Languages",
    title: "Language-First Bible Discovery",
    description:
      "Start immediately in English, Español, Português, Français, Deutsch, Italiano, Tagalog, 한국어, 繁體中文, or 简体中文.",
  },
  {
    id: "audio-video-modes",
    badge: "Audio & 4 LUMO Gospels",
    title: "Direct CDN Audio & Gospel Film Streaming",
    description:
      "Filter translations by Audio only, Video only (Matthew, Mark, Luke, and John), or Both with instant CloudFront playback.",
  },
  {
    id: "synced-transcript",
    badge: "Section 508 Sync",
    title: "Verse-Aligned Follow-Along Text",
    description:
      "Track active narration line-by-line with keyboard-accessible media controls and reduced-motion-aware transcript highlighting.",
  },
];

export function HomePageShell() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4 py-6 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] font-bold"
          >
            FV
          </span>
          <div>
            <p className="m-0 text-lg font-bold tracking-tight">
              <span lang="es">Fruto del Espíritu</span> Visual
            </p>
            <p className="m-0 text-sm text-[var(--text-secondary)]">
              Audio &amp; Video Bible Learning Platform
            </p>
          </div>
        </div>

        <p className="m-0 inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-sm font-medium">
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--accent-primary)]"
          />
          <span>Phase 1 Foundation Ready</span>
        </p>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="flex flex-1 flex-col gap-10 py-10"
      >
        <div className="flex flex-col gap-4">
          <p className="m-0 text-sm font-semibold tracking-wide text-[var(--text-secondary)] uppercase">
            Revised Section 508 &amp; WCAG 2.1 AA Compliant Foundation
          </p>
          <h1 className="m-0 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Listen, Watch, and Follow Scripture Across 10 Languages
          </h1>
          <p className="m-0 max-w-3xl text-lg text-[var(--text-secondary)]">
            Built on Faith Comes By Hearing’s Bible Brain API v4 and Neon
            Lakebase Postgres, delivering synchronized audio narration, LUMO
            Gospel films, and accessible follow-along transcripts across Web and
            Mobile.
          </p>
          <div className="pt-2">
            <a
              href="/api/health"
              className="interactive-cta inline-flex items-center justify-center rounded-lg px-5 py-2.5 text-base font-semibold no-underline"
            >
              Check API Health Status
            </a>
          </div>
        </div>

        <section
          aria-labelledby="learning-pillars-heading"
          className="flex flex-col gap-5"
        >
          <h2
            id="learning-pillars-heading"
            className="m-0 text-2xl font-bold tracking-tight"
          >
            Platform Learning Modes
          </h2>
          <ul className="m-0 grid list-none grid-cols-1 gap-5 p-0 md:grid-cols-3">
            {LEARNING_PILLARS.map((pillar) => (
              <li
                key={pillar.id}
                className="flex flex-col gap-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5"
              >
                <span className="inline-flex w-fit rounded-md bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-bold text-[var(--text-primary)]">
                  {pillar.badge}
                </span>
                <h3 className="m-0 text-lg font-bold">{pillar.title}</h3>
                <p className="m-0 text-sm text-[var(--text-secondary)]">
                  {pillar.description}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t border-[var(--border-subtle)] pt-5 text-sm text-[var(--text-secondary)]">
        <p className="m-0">
          Powered by Bible Brain API (DBP v4) &amp; Neon Postgres. Engineered for
          strict Section 508 keyboard and screen-reader accessibility.
        </p>
      </footer>
    </div>
  );
}

export default function HomePage() {
  return <HomePageShell />;
}
