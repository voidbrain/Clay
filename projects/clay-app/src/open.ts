/*
 * The mock viewer (F-001-T05). It reads the file `npm run clay:open` serves at /clay/open.json and shows it in the
 * brief's theme and mode, once per size: each size is a frame of the same app at that width (`/?size=<px>`), which
 * renders the page spec with clay-spec-renderer or the board with clay-board.
 */
import { Component, DOCUMENT, computed, inject, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ClayBoard, ClaySpecRenderer } from '@voidbrain/clay';
import { BxAlert, BxCard } from '@voidbrain/bricks/components';
import { applyThemeChoice } from '@voidbrain/bricks/themes';

interface Opened {
  name: string;
  kind: 'page' | 'board';
  text: string;
  theme: string;
  mode: string;
  sizes: number[];
}

@Component({
  selector: 'clay-open',
  imports: [BxAlert, BxCard, ClayBoard, ClaySpecRenderer],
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
    p {
      margin: 0;
      color: var(--bx-text-muted);
    }
    iframe {
      display: block;
      block-size: 80vh;
      border: 1px solid var(--bx-border);
    }
  `,
  template: `
    @if (failed(); as message) {
      <main>
        <bx-alert tone="danger"
          ><p>{{ message }}</p></bx-alert
        >
      </main>
    }
    @if (opened(); as o) {
      @if (size) {
        <main>
          @if (o.kind === 'board') {
            <clay-board [source]="o.text" author="owner" />
          } @else if (spec(); as s) {
            @if (s.ok) {
              <clay-spec-renderer [spec]="s.value" />
            } @else {
              <bx-alert tone="danger">
                <p>{{ o.name }} is not JSON: {{ s.error }}. Fix the file and reload.</p>
              </bx-alert>
            }
          }
        </main>
      } @else {
        <main>
          <h1>{{ o.name }}</h1>
          <p>{{ o.theme }}, {{ o.mode }}. Reload to see the file's latest edit.</p>
          @for (width of o.sizes; track $index) {
            <bx-card [heading]="width + ' px'">
              <iframe
                [src]="frame(width)"
                [title]="o.name + ' at ' + width + ' px'"
                [style.inline-size.px]="width"
              ></iframe>
            </bx-card>
          }
        </main>
      }
    }
  `,
})
export class ClayOpen {
  private readonly doc = inject(DOCUMENT);
  private readonly sanitizer = inject(DomSanitizer);
  /** The width this frame renders at; none on the page that lists the sizes. */
  protected readonly size = new URLSearchParams(this.doc.location.search).get('size');
  protected readonly opened = signal<Opened | null>(null);
  protected readonly failed = signal('');
  protected readonly spec = computed(() => {
    const o = this.opened();
    if (!o) return null;
    try {
      return { ok: true as const, value: JSON.parse(o.text) as unknown };
    } catch (e) {
      return { ok: false as const, error: (e as Error).message };
    }
  });

  constructor() {
    fetch('/clay/open.json')
      .then(async (r) => {
        if (!r.ok) throw new Error(await r.text());
        const o = (await r.json()) as Opened;
        applyThemeChoice(this.doc.body, { theme: o.theme, mode: o.mode });
        this.doc.title = this.size ? `${o.name} at ${this.size} px` : `${o.name} in Clay`;
        this.opened.set(o);
      })
      .catch((e: Error) =>
        this.failed.set(
          `Could not open the file: ${e.message}. Check the path and run clay:open again.`,
        ),
      );
  }

  /** The frame's address: this app at one width; same origin, built here, never user input. */
  protected frame(width: number) {
    return this.sanitizer.bypassSecurityTrustResourceUrl(`/?size=${width}`);
  }
}
