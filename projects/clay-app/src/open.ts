/*
 * The mock viewer (F-001-T05). It reads the file `npm run clay:open` serves at /clay/open.json and shows it in the
 * brief's theme and mode, once per size: each size is a frame of the same app at that width (`/?size=<px>`), which
 * renders the page spec with clay-spec-renderer or the board with clay-board. A Bricks theme switch (F-001-T06) sets
 * the theme, mode and accent of the page and of every frame live; the brief's theme stays the default and the file is
 * never written.
 */
import {
  Component,
  DOCUMENT,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ClayBoard, ClaySpecRenderer } from '@voidbrain/clay';
import type { BoardOp } from '@voidbrain/bricks/contract';
import {
  BxAlert,
  BxButton,
  BxCard,
  BxInput,
  BxSelect,
  BxThemeSwitch,
} from '@voidbrain/bricks/components';
import {
  THEME_ATTRIBUTE,
  applyThemeChoice,
  themeChoice,
  type ThemeChoice,
} from '@voidbrain/bricks/themes';
import { clayStopped } from './in-use';
import type { ApprovalState } from './approval';
import type { RemarksState } from './remarks';

interface Opened {
  name: string;
  kind: 'page' | 'board';
  text: string;
  theme: string;
  mode: string;
  sizes: number[];
  /** The names of the versions shown side by side (F-024-T04); one means the file alone. */
  versions: string[];
}

@Component({
  selector: 'clay-open',
  imports: [
    BxAlert,
    BxButton,
    BxCard,
    BxInput,
    BxSelect,
    BxThemeSwitch,
    ClayBoard,
    ClaySpecRenderer,
  ],
  styles: `
    /* No wider than the frame: a wide table scrolls in its own box, as on a built page. */
    main {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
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
    a {
      justify-self: start;
      color: var(--bx-accent);
    }
    .versions {
      display: flex;
      gap: var(--bx-space-4);
      overflow-x: auto;
    }
    figure {
      margin: 0;
    }
    figcaption {
      margin-block-end: var(--bx-space-2);
      font-weight: 600;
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
            <!-- A new board for each reading of the file: one that kept a refused edit would go on showing it. -->
            @for (reading of [o]; track reading) {
              <clay-board [source]="reading.text" author="owner" (save)="store($event)" />
            }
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
          @if (stopped()) {
            <bx-alert tone="warn" announce="polite"
              ><p>
                Clay has stopped. Open it again from NERV and go on here; this page notices.
              </p></bx-alert
            >
          }
          @if (file) {
            <a href="/">All mocks and boards</a>
          }
          <h1>{{ names().join(' and ') }}</h1>
          <p>
            {{ file ? 'Shown in' : 'The brief:' }} {{ o.theme }}, {{ o.mode }}. Switch to see it in
            another theme; the file is not changed. Reload to see the file's latest edit.
          </p>
          <bx-theme-switch [(choice)]="choice" [target]="doc.body" idPrefix="clay-theme" />
          @if (approval(); as a) {
            <bx-card heading="Approval">
              <p role="status">
                @if (a.approved) {
                  Approved by {{ a.by }} on {{ a.day }}, for exactly this version.
                } @else {
                  Not approved: no approval was given for this version.
                }
              </p>
              @if (!a.approved) {
                <bx-button (pressed)="approve(a.version)">Approve this version</bx-button>
              }
              @if (refused()) {
                <bx-alert tone="danger" announce="polite"
                  ><p>{{ refused() }}</p></bx-alert
                >
              }
            </bx-card>
          }
          @if (remarks(); as r) {
            <bx-card heading="Remarks">
              @if (r.remarks.length) {
                <ul>
                  @for (remark of r.remarks; track remark.id) {
                    <li>
                      <strong>{{ remark.part }}</strong>: {{ remark.text }}
                      <small
                        >({{ remark.by }}, {{ remark.day }}
                        @if (remark.gone) {
                          , its part is gone from the mock
                        }
                        @if (remark.answered; as a) {
                          , answered by {{ a.by }} on {{ a.day }}
                          @if (a.note) {
                            : {{ a.note }}
                          }
                        }
                        )</small
                      >
                    </li>
                  }
                </ul>
              } @else {
                <p>No remarks yet.</p>
              }
              <label for="remark-part">Part</label>
              <bx-select selectId="remark-part" [options]="partOptions()" [(value)]="remarkPart" />
              <label for="remark-text">Remark</label>
              <bx-input inputId="remark-text" [max]="1000" [(value)]="remarkText" />
              <bx-button (pressed)="remark()" [disabled]="!remarkPart() || !remarkText().trim()"
                >Add remark</bx-button
              >
              @if (remarkRefused()) {
                <bx-alert tone="danger" announce="polite"
                  ><p>{{ remarkRefused() }}</p></bx-alert
                >
              }
            </bx-card>
          }
          @for (width of o.sizes; track $index; let row = $index) {
            <bx-card [heading]="width + ' px'">
              <!-- The versions at the same width, theme and mode, each with its name; the row scrolls in its own box. -->
              <div
                class="versions"
                tabindex="0"
                role="group"
                [attr.aria-label]="'The versions at ' + width + ' px'"
              >
                @for (name of names(); track $index; let col = $index) {
                  <figure>
                    @if (names().length > 1) {
                      <figcaption>{{ name }}</figcaption>
                    }
                    <iframe
                      #view
                      (load)="paint(view)"
                      [src]="addresses()[row * names().length + col]"
                      [title]="name + ' at ' + width + ' px'"
                      [style.inline-size.px]="width"
                    ></iframe>
                  </figure>
                }
              </div>
            </bx-card>
          }
        </main>
      }
    }
  `,
})
export class ClayOpen {
  protected readonly doc = inject(DOCUMENT);
  private readonly sanitizer = inject(DomSanitizer);
  /** The width this frame renders at; none on the page that lists the sizes. */
  protected readonly size = new URLSearchParams(this.doc.location.search).get('size');
  /** The key of the file the first page opened (F-022-T01); none when the server has one file. */
  protected readonly file = new URLSearchParams(this.doc.location.search).get('file');
  /** The version a frame shows (F-024-T04); none on the page that lists them. */
  private readonly version = new URLSearchParams(this.doc.location.search).get('version');
  private readonly source = this.file
    ? `/clay/open.json?file=${encodeURIComponent(this.file)}`
    : this.version
      ? `/clay/open.json?version=${encodeURIComponent(this.version)}`
      : '/clay/open.json';
  /** Only the page itself is in use; its frames are part of it. */
  protected readonly stopped = this.size ? signal(false) : clayStopped();
  /** The edits that have not reached the server, the oldest first: leaving the page would lose them. */
  private readonly unsent: BoardOp[] = [];
  private sending = false;
  protected readonly opened = signal<Opened | null>(null);
  protected readonly failed = signal('');
  /** The mock's version as shown and whether it is approved (F-024-T03); none until read. */
  protected readonly approval = signal<ApprovalState | null>(null);
  protected readonly refused = signal('');
  /** The owner's remarks on the mock's parts (F-024-T02); none until read. */
  protected readonly remarks = signal<RemarksState | null>(null);
  protected readonly remarkPart = signal('');
  protected readonly remarkText = signal('');
  protected readonly remarkRefused = signal('');
  /** The switch's choice: the brief's theme and mode until the owner picks another. */
  protected readonly choice = signal<Required<ThemeChoice>>(themeChoice({}));
  private readonly frames = viewChildren<ElementRef<HTMLIFrameElement>>('view');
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
    this.read()
      .then((o) => {
        // A frame keeps the theme its page already set on it (paint); the page starts from the brief.
        if (!this.size) this.choice.set(themeChoice({ theme: o.theme, mode: o.mode }));
        else if (!this.doc.body.hasAttribute(THEME_ATTRIBUTE))
          applyThemeChoice(this.doc.body, { theme: o.theme, mode: o.mode });
        this.doc.title = this.size ? `${o.name} at ${this.size} px` : `${o.name} in Clay`;
        this.opened.set(o);
        if (this.size) return undefined;
        void this.readRemarks().catch(() => undefined);
        return this.readApproval().catch(() => undefined);
      })
      .catch((e: Error) =>
        this.failed.set(
          this.file
            ? `Could not open the file: ${e.message} Go back to the list and open it again.`
            : `Could not open the file: ${e.message}. Check the path and run clay:open again.`,
        ),
      );
    this.doc.defaultView?.addEventListener('beforeunload', (event) => {
      if (this.unsent.length) event.preventDefault();
    });
    effect(() => {
      const choice = this.choice();
      for (const f of this.frames()) this.paint(f.nativeElement, choice);
    });
  }

  private get remarksSource() {
    return this.source.replace('open.json', 'remarks.json');
  }

  private async readRemarks() {
    const r = await fetch(this.remarksSource);
    if (r.ok) this.remarks.set((await r.json()) as RemarksState);
  }

  /** The parts a remark may name: a page's parts at any depth, a board's items. */
  protected readonly partOptions = computed(() => {
    const ids: string[] = [];
    const walk = (list: unknown) => {
      if (!Array.isArray(list)) return;
      for (const p of list as { id?: unknown; children?: unknown }[]) {
        if (typeof p?.id === 'string') ids.push(p.id);
        walk(p?.children);
      }
    };
    const s = this.spec();
    const file = (s?.ok ? s.value : null) as { parts?: unknown; items?: unknown } | null;
    walk(file?.parts);
    walk(file?.items);
    return ids.map((id) => ({ value: id, label: id }));
  });

  /** Writes the remark beside the mock; a refusal is shown with its reason and nothing is written. */
  protected async remark() {
    this.remarkRefused.set('');
    try {
      const r = await fetch(this.remarksSource, {
        method: 'POST',
        body: JSON.stringify({ part: this.remarkPart(), text: this.remarkText() }),
      });
      if (r.ok) this.remarkText.set('');
      else this.remarkRefused.set(`Not saved: ${await r.text()}`);
    } catch {
      this.remarkRefused.set(
        'Not saved: Clay has stopped. Open it again from NERV and try once more.',
      );
    }
    await this.readRemarks().catch(() => undefined);
  }

  private get approvalSource() {
    return this.source.replace('open.json', 'approval.json');
  }

  private async readApproval() {
    const r = await fetch(this.approvalSource);
    if (r.ok) this.approval.set((await r.json()) as ApprovalState);
  }

  /** Approves the version the page was shown; a refusal is shown with its reason and the mock stays as it was. */
  protected async approve(version: string) {
    this.refused.set('');
    try {
      const r = await fetch(this.approvalSource, {
        method: 'POST',
        body: JSON.stringify({ version }),
      });
      if (!r.ok) this.refused.set(`Not approved: ${await r.text()}`);
    } catch {
      this.refused.set(
        'Not approved: Clay has stopped. Open it again from NERV and try once more.',
      );
    }
    await this.readApproval().catch(() => undefined);
  }

  private async read(): Promise<Opened> {
    const r = await fetch(this.source);
    if (!r.ok) throw new Error(await r.text());
    return (await r.json()) as Opened;
  }

  /**
   * Sends the owner's edits to the open board file (F-002-T05), one after the other in the order they were made; the
   * server applies each to the file as it is then (B-005-T01). After a stop the next edit sends what was missed. When
   * one is refused, the board is shown again as saved.
   */
  protected async store(op: BoardOp) {
    this.unsent.push(op);
    if (this.sending) return;
    this.sending = true;
    let refused = '';
    try {
      while (this.unsent.length) {
        const r = await fetch(this.source, { method: 'PUT', body: JSON.stringify(this.unsent[0]) });
        if (!r.ok) refused ||= await r.text();
        this.unsent.shift();
        if (!refused || this.unsent.length) continue;
        const saved = await this.read();
        // An edit made while the file was read goes first.
        if (!this.unsent.length) this.opened.set(saved);
      }
      const stop = refused.endsWith('.') ? '' : '.';
      this.failed.set(
        refused && `The edit was not saved: ${refused}${stop} The board shows the file as saved.`,
      );
    } catch {
      this.failed.set(
        this.unsent.length
          ? 'The edit is not saved: Clay has stopped. Keep this page open, open Clay again from NERV and change the board once more: that saves all of it.'
          : `The edit was not saved: ${refused} Reload to see the file as saved.`,
      );
    } finally {
      this.sending = false;
    }
  }

  /** Sets the switch's choice on a frame's page (same origin), when it loads and on every switch. */
  protected paint(frame: HTMLIFrameElement, choice = this.choice()) {
    const body = frame.contentDocument?.body;
    if (body) applyThemeChoice(body, choice);
  }

  /**
   * Each frame's address: this app at one width; same origin, built here, never user input. Made once, so a frame's
   * load (which runs change detection) does not hand it a new address and reload it.
   */
  protected readonly addresses = computed(() =>
    (this.opened()?.sizes ?? []).flatMap((w) =>
      this.names().map((_, v) =>
        this.sanitizer.bypassSecurityTrustResourceUrl(
          this.file
            ? `/?file=${encodeURIComponent(this.file)}&size=${w}`
            : this.names().length > 1
              ? `/?version=${v}&size=${w}`
              : `/?size=${w}`,
        ),
      ),
    ),
  );

  /** The versions' names, one per frame at each size: the file's own name when there is no comparison. */
  protected readonly names = computed(() => {
    const o = this.opened();
    return o && o.versions.length > 1 ? o.versions : o ? [o.name] : [];
  });
}
