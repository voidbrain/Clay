/*
 * The Claude prompt (F-004-T03, docs/design/prompts.md): the owner writes a task for a coding agent, and its change to
 * the open mock comes back to approve or reject. The host does the rest: it starts the run (𖣂 NERV's agent runner),
 * hands over the change, and saves or merges it once approved. Nothing here starts an agent or writes a file.
 */
import { Component, computed, input, output } from '@angular/core';
import { BxAlert, BxCard, BxComposer } from '@voidbrain/bricks/components';
import { BxProposalCard, type ProposalAnswer } from '@voidbrain/bricks/surfaces';
import { ClayBoard } from '../board/clay-board';
import { ClaySpecRenderer, checkRenderable } from '../render/spec-renderer';
import { parseBoardFile, serializeBoardFile } from '../spec/board';
import { changedLines } from '../spec/diff';

/** An agent's change to the open file: its text when the run started, its text now, and what the agent says of it. */
export interface AgentChange {
  before: string;
  after: string;
  summary: string;
}

/** Every word the prompt shows; English by default, a host passes its own. */
export interface AgentPromptLabels {
  task: string;
  placeholder: string;
  start: string;
  running: string;
  failed: string;
  title: string;
  noSummary: string;
  /** Said after the summary when the diff is cut; `{n}` is the number of changed lines left out. */
  hidden: string;
  unchanged: string;
  stale: string;
  invalid: string;
  before: string;
  after: string;
  decision: string;
  approve: string;
  reject: string;
  later: string;
  again: string;
  until: string;
  reason: string;
  added: string;
  removed: string;
  send: string;
}

const ENGLISH: AgentPromptLabels = {
  task: 'Task for the agent',
  placeholder: 'What should change in this mock?',
  start: 'Start',
  running: 'The agent is working on this mock. Its change shows here for you to approve.',
  failed: 'The run failed. Nothing was changed.',
  title: 'Change to',
  noSummary: 'The agent wrote no summary.',
  hidden: '{n} more changed lines are not shown here; compare the mock before and after below.',
  unchanged: 'The run changed nothing in this file.',
  stale:
    'The file changed after the agent started, so this change cannot be approved. Reject it and start again.',
  invalid: 'The changed file does not load, so it cannot be approved:',
  before: 'Before',
  after: 'After',
  decision: 'Your decision',
  approve: 'Approve',
  reject: 'Reject',
  later: 'Decide later',
  again: 'Ask for another version',
  until: 'Until',
  reason: 'Reason (optional)',
  added: 'Added',
  removed: 'Removed',
  send: 'Send answer',
};

/** Why a mock's text does not load; nothing when it does. */
function errorsOf(name: string, text: string): string[] {
  if (name.endsWith('.board.json')) {
    const r = parseBoardFile(text);
    return r.ok ? [] : r.errors;
  }
  const r = specOf(text);
  if (r === undefined) return ['file: not valid JSON'];
  const checked = checkRenderable(r);
  return checked.ok ? [] : checked.errors;
}

function specOf(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

/** A board to look at only: its text with `readOnly` set. */
function lookOnly(text: string): string {
  const r = parseBoardFile(text);
  return r.ok ? serializeBoardFile({ ...r.file, readOnly: true }) : text;
}

@Component({
  selector: 'clay-agent-prompt',
  imports: [BxAlert, BxCard, BxComposer, BxProposalCard, ClayBoard, ClaySpecRenderer],
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: var(--bx-space-4);
    }
    p {
      margin: 0;
      color: var(--bx-text-muted);
    }
    .views {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr));
      gap: var(--bx-space-4);
    }
  `,
  template: `
    @let w = words();
    <bx-composer
      [label]="w.task"
      [placeholder]="w.placeholder"
      [sendLabel]="w.start"
      [maxLength]="4000"
      [disabled]="running() || surface() !== null"
      (send)="task.emit($event)"
    />
    <p role="status">
      {{ running() ? w.running : unchanged() ? w.unchanged : '' }}
    </p>
    @if (failed()) {
      <bx-alert tone="danger">
        <p>{{ w.failed }} {{ failed() }}</p>
      </bx-alert>
    }
    @if (surface(); as s) {
      @if (stale()) {
        <bx-alert tone="danger">
          <p>{{ w.stale }}</p>
        </bx-alert>
      } @else if (errors().length) {
        <bx-alert tone="danger">
          <p>{{ w.invalid }}</p>
          <ul>
            @for (e of errors(); track $index) {
              <li>{{ e }}</li>
            }
          </ul>
        </bx-alert>
      }
      <bx-proposal-card [surface]="s" [labels]="cardWords()" (answered)="decide($event)" />
      <div class="views">
        @for (v of views(); track v.label) {
          <bx-card [heading]="v.label">
            @if (v.board) {
              <clay-board [source]="v.board" author="agent" />
            } @else {
              <clay-spec-renderer [spec]="v.spec" />
            }
          </bx-card>
        }
      </div>
    }
  `,
})
export class ClayAgentPrompt {
  /** The open file's name, `<id>.page.json` or `<id>.board.json`. */
  readonly name = input.required<string>();
  /** The open file's text as it is now. */
  readonly source = input.required<string>();
  /** A run is going: no second task is taken. */
  readonly running = input(false);
  /** Why the last run failed, in the host's words; empty when it did not. */
  readonly failed = input('');
  /** The change that waits for the owner; the host clears it after an answer. */
  readonly change = input<AgentChange | null>(null);
  readonly labels = input<Partial<AgentPromptLabels>>({});

  /** A task to start a run with. */
  readonly task = output<string>();
  /** The approved text of the file, for the host to save or merge. */
  readonly approve = output<string>();
  /** Any other answer: rejected, decided later, or another version asked for, with the owner's reason. */
  readonly answered = output<ProposalAnswer>();

  protected readonly words = computed(() => ({ ...ENGLISH, ...this.labels() }));
  protected readonly cardWords = computed(() => {
    const { approve, reject, later, again, ...same } = this.words();
    const { decision, until, reason, added, removed, send } = same;
    return {
      ...{ decision, until, reason, added, removed, send },
      ...{ accept: approve, decline: reject, postpone: later, reevaluate: again },
    };
  });
  private readonly diff = computed(() => {
    const c = this.change();
    return c && changedLines(c.before, c.after);
  });
  protected readonly unchanged = computed(() => this.diff()?.lines.length === 0);
  protected readonly stale = computed(() => {
    const c = this.change();
    return c !== null && c.before !== this.source();
  });
  protected readonly errors = computed(() => {
    const c = this.change();
    return c ? errorsOf(this.name(), c.after) : [];
  });
  protected readonly surface = computed(() => {
    const [c, d, w] = [this.change(), this.diff(), this.words()];
    if (!c || !d || !d.lines.length) return null;
    const said = c.summary.trim() || w.noSummary;
    const cut = d.hidden ? ` ${w.hidden.replace('{n}', String(d.hidden))}` : '';
    return {
      version: 1,
      component: 'nerv-proposal-card',
      props: {
        title: `${w.title} ${this.name()}`.slice(0, 120),
        summary: said.slice(0, 1000 - cut.length) + cut,
        diff: d.lines,
      },
    };
  });
  protected readonly views = computed(() => {
    const c = this.change();
    if (!c) return [];
    const w = this.words();
    const board = this.name().endsWith('.board.json');
    return [
      { label: w.before, text: c.before },
      { label: w.after, text: c.after },
    ].map(({ label, text }) =>
      board ? { label, board: lookOnly(text) } : { label, spec: specOf(text) },
    );
  });

  protected decide(answer: ProposalAnswer) {
    const c = this.change();
    if (!c) return;
    if (answer.decision !== 'accept') this.answered.emit(answer);
    else if (!this.stale() && !this.errors().length) this.approve.emit(c.after);
  }
}
