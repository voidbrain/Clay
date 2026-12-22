/*
 * The Claude prompt to look at, at /?agent (F-004-T03): the open page spec with an invented change in place of a
 * run. No agent starts here and the file is never written; 𖣂 NERV's page is the host that runs one.
 */
import { Component, DOCUMENT, computed, inject, signal } from '@angular/core';
import { ClayAgentPrompt, ClaySpecRenderer, type AgentChange } from '@voidbrain/clay';
import { BxAlert } from '@voidbrain/bricks/components';
import { applyThemeChoice } from '@voidbrain/bricks/themes';

@Component({
  selector: 'clay-agent-example',
  imports: [BxAlert, ClayAgentPrompt, ClaySpecRenderer],
  styles: `
    main {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: var(--bx-space-4);
      padding: var(--bx-space-4);
    }
    h1,
    h2 {
      margin: 0 0 var(--bx-space-2);
      font-size: var(--bx-font-size-lg);
    }
    p {
      margin: 0;
      color: var(--bx-text-muted);
    }
  `,
  template: `
    <main>
      <h1>{{ name() }} and the agent prompt</h1>
      <p>An example: no agent runs here, the change is invented and the file is not written.</p>
      @if (failed()) {
        <bx-alert tone="danger">
          <p>{{ failed() }}</p>
        </bx-alert>
      }
      @if (text()) {
        <section aria-labelledby="now">
          <h2 id="now">The mock now</h2>
          <clay-spec-renderer [spec]="spec()" />
        </section>
        <clay-agent-prompt
          [name]="name()"
          [source]="text()"
          [connected]="true"
          [change]="change()"
          (task)="invent()"
          (approve)="text.set($event); change.set(null)"
          (answered)="change.set(null)"
        />
      }
    </main>
  `,
})
export class ClayAgentExample {
  private readonly doc = inject(DOCUMENT);
  protected readonly name = signal('');
  protected readonly text = signal('');
  protected readonly failed = signal('');
  protected readonly change = signal<AgentChange | null>(null);
  protected readonly spec = computed(() => JSON.parse(this.text()) as unknown);

  constructor() {
    fetch('/clay/open.json')
      .then(async (r) => {
        const o = (await r.json()) as {
          name: string;
          kind: string;
          text: string;
          theme: string;
          mode: string;
        };
        applyThemeChoice(this.doc.body, { theme: o.theme, mode: o.mode });
        this.doc.title = `${o.name} and the agent prompt in Clay`;
        this.name.set(o.name);
        if (o.name !== 'relay-status.page.json')
          this.failed.set('This example needs examples/pages/relay-status.page.json.');
        else this.text.set(o.text);
      })
      .catch((e: Error) => this.failed.set(`Could not open the file: ${e.message}.`));
  }

  protected invent() {
    const before = this.text();
    const after = before
      .replace('"3 relays up"', '"2 relays up"')
      .replace(
        '"tone": "ok",\n        "detail": "Last sync',
        '"tone": "warn",\n        "detail": "Last sync',
      );
    this.change.set({ before, after, summary: 'One relay is down: the header says so.' });
  }
}
