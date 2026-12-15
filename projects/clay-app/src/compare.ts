/*
 * The compare view (F-001-T04), at /?compare. It reads the manifest `npm run clay:compare` writes and, per size, shows
 * the rendered mock with the live page's screenshot after the build and before it, each in Bricks' bx-mock-compare:
 * beside, or over the mock with a fade slider.
 */
import { Component, DOCUMENT, computed, inject, signal } from '@angular/core';
import { BxAlert, BxCard, BxMockCompare, type MockPicture } from '@voidbrain/bricks/components';
import { applyThemeChoice } from '@voidbrain/bricks/themes';

interface Shot {
  file: string;
  at: string;
}

interface Manifest {
  name: string;
  url: string;
  theme: string;
  mode: string;
  sizes: { width: number; mock: Shot; after: Shot; before: Shot | null }[];
}

const WHEN = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

/** A screenshot as bx-mock-compare shows it: served from the compare folder, captioned and dated. */
const picture = (shot: Shot, caption: string, alt: string): MockPicture => ({
  src: `/clay/compare/${shot.file}`,
  alt,
  caption,
  date: WHEN.format(new Date(shot.at)),
  datetime: shot.at,
});

@Component({
  selector: 'clay-compare',
  imports: [BxAlert, BxCard, BxMockCompare],
  styles: `
    main {
      display: grid;
      gap: var(--bx-space-4);
      padding: var(--bx-space-4);
    }
    h1 {
      margin: 0;
      font-size: var(--bx-font-size-xl);
    }
    h2 {
      margin: 0 0 var(--bx-space-2);
      font-size: var(--bx-font-size-lg);
    }
    p {
      margin: 0;
      color: var(--bx-text-muted);
    }
    section + section {
      margin-block-start: var(--bx-space-4);
    }
  `,
  template: `
    <main>
      @if (failed(); as message) {
        <bx-alert tone="danger"
          ><p>{{ message }}</p></bx-alert
        >
      }
      @if (manifest(); as m) {
        <h1>{{ m.name }} and the built page</h1>
        <p>
          {{ m.url }}, {{ m.theme }}, {{ m.mode }}. Run clay:compare again after a build to see
          both.
        </p>
        @for (s of views(); track s.width) {
          <bx-card [heading]="s.width + ' px'">
            <section>
              <h2>After the build</h2>
              <bx-mock-compare
                [pictures]="s.mock"
                [built]="s.after"
                state="Compare by eye: the built page against the mock"
              />
            </section>
            <section>
              <h2>Before the build</h2>
              <bx-mock-compare
                [pictures]="s.mock"
                [built]="s.before"
                [state]="
                  s.before
                    ? 'Compare by eye: the page before the build against the mock'
                    : 'No earlier screenshot'
                "
                emptyLabel="No screenshot before this build yet. Run clay:compare before the next build."
              />
            </section>
          </bx-card>
        }
      }
    </main>
  `,
})
export class ClayCompare {
  private readonly doc = inject(DOCUMENT);
  protected readonly manifest = signal<Manifest | null>(null);
  protected readonly failed = signal('');

  constructor() {
    fetch('/clay/compare.json')
      .then(async (r) => {
        if (!r.ok) throw new Error(`no screenshots yet (${r.status})`);
        const m = (await r.json()) as Manifest;
        applyThemeChoice(this.doc.body, { theme: m.theme, mode: m.mode });
        this.doc.title = `${m.name} compared in Clay`;
        this.manifest.set(m);
      })
      .catch((e: Error) =>
        this.failed.set(`Could not load the comparison: ${e.message}. Run clay:compare again.`),
      );
  }

  /** Per size: the mock as the one picture, and the live page's screenshots after and before the build. */
  protected readonly views = computed(() =>
    (this.manifest()?.sizes ?? []).map((s) => ({
      width: s.width,
      mock: [picture(s.mock, 'Mock', `The mock at ${s.width} px`)],
      after: picture(s.after, 'After the build', `The built page at ${s.width} px after the build`),
      before: s.before
        ? picture(s.before, 'Before the build', `The built page at ${s.width} px before the build`)
        : null,
    })),
  );
}
