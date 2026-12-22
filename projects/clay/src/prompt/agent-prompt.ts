/*
 * The Claude prompt (F-004-T03, docs/design/prompts.md): the owner writes a task for a coding agent, and its change to
 * the open mock comes back to approve or reject. The host does the rest: it starts the run (𖣂 NERV's agent runner),
 * hands over the change, and saves or merges it once approved. Nothing here starts an agent or writes a file.
 */
import {
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { BxAlert, BxCard, BxComposer } from '@voidbrain/bricks/components';
import { BxProposalCard, type ProposalAnswer } from '@voidbrain/bricks/surfaces';
import { ClayBoard } from '../board/clay-board';
import { ClaySpecRenderer, checkRenderable } from '../render/spec-renderer';
import { parseBoardFile, serializeBoardFile } from '../spec/board';
import { changedLines } from '../spec/diff';
import { visible } from '../spec/visible';

/** An agent's change to the open file: its text when the run started, its text now, and what the agent says of it. */
export interface AgentChange {
  before: string;
  after: string;
  summary: string;
}

/** The prompt's own words (the checks' error lines, the board and the mock's own alert are English); English by default, a host passes its own. */
export interface AgentPromptLabels {
  task: string;
  placeholder: string;
  start: string;
  /** Said while the host has no agent to start. */
  notConnected: string;
  running: string;
  failed: string;
  title: string;
  noSummary: string;
  /** Said after the summary when the diff is cut; `{n}` is the number of changed lines left out. */
  hidden: string;
  /** Said after the summary when a long line is shown in pieces. */
  split: string;
  /** The diff's line for a line break at the end of the file, added or removed. */
  finalBreak: string;
  unchanged: string;
  sent: string;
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
  notConnected: 'No agent is connected, so no task can start.',
  running: 'The agent is working on this mock. Its change shows here for you to approve.',
  failed: 'The run failed. Nothing was changed.',
  title: 'Change to',
  noSummary: 'The agent wrote no summary.',
  hidden: '{n} more changed lines are not shown here; compare the mock before and after below.',
  split: 'A line that ends in … goes on in the next one.',
  finalBreak: '(line break at the end of the file)',
  sent: 'Your answer was sent.',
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

/** A copy to look at: every text in it with its hidden characters as codes. */
const shown = <T>(value: T) =>
  JSON.parse(JSON.stringify(value), (_, v: unknown) =>
    typeof v === 'string' ? visible(v) : v,
  ) as T;

/** A board to look at only: its text with `readOnly` set. */
function lookOnly(text: string): string {
  const r = parseBoardFile(text);
  return r.ok ? serializeBoardFile({ ...shown(r.file), readOnly: true }) : text;
}

let nextPrompt = 0;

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
      [disabled]="!connected() || running() || surface() !== null"
      (send)="task.emit($event)"
    />
    <p role="status">
      {{ status() }}
    </p>
    @if (failed()) {
      <bx-alert tone="danger">
        <p>{{ w.failed }} {{ failed() }}</p>
      </bx-alert>
    }
    @if (surface(); as s) {
      @if (stale()) {
        <bx-alert tone="danger" [id]="reasonId">
          <p>{{ w.stale }}</p>
        </bx-alert>
      } @else if (errors().length) {
        <bx-alert tone="danger" [id]="reasonId">
          <p>{{ w.invalid }}</p>
          <ul>
            @for (e of errors(); track $index) {
              <li>{{ e }}</li>
            }
          </ul>
        </bx-alert>
      }
      <bx-proposal-card
        [surface]="s"
        [labels]="cardWords()"
        [attr.inert]="sent() ? '' : null"
        (answered)="decide($event)"
      />
      <div class="views">
        @for (v of views(); track v.label) {
          <bx-card [heading]="v.label">
            @if (v.board) {
              <clay-board [source]="v.board" author="agent" />
            } @else {
              <clay-spec-renderer [spec]="v.spec" (loaded)="v.after && broken.set($event)" />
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
  /** Whether the host can start an agent now; no task is taken until it says so. */
  readonly connected = input(false);
  /** A run is going: no second task is taken. */
  readonly running = input(false);
  /** Why the last run failed, in the host's words; empty when it did not. */
  readonly failed = input('');
  /**
   * The change that waits for the owner, answered once. The host clears it after an answer; to ask again (its save
   * failed), it gives a new object.
   */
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
    return c && changedLines(c.before, c.after, this.words().finalBreak);
  });
  protected readonly unchanged = computed(() => this.diff()?.lines.length === 0);
  protected readonly stale = computed(() => {
    const c = this.change();
    return c !== null && c.before !== this.source();
  });
  /** What the changed mock's own rendering said: data of a wrong type passes the checks and fails there. */
  protected readonly broken = linkedSignal<AgentChange | null, string[]>({
    source: this.change,
    computation: () => [],
  });
  protected readonly errors = computed(() => {
    const c = this.change();
    if (!c) return [];
    const errors = errorsOf(this.name(), c.after);
    return (errors.length ? errors : this.broken()).map((e) => visible(e));
  });
  private readonly blocked = computed(() => this.stale() || this.errors().length > 0);
  private readonly answeredChange = signal<AgentChange | null>(null);
  protected readonly sent = computed(
    () => this.change() !== null && this.change() === this.answeredChange(),
  );
  protected readonly status = computed(() => {
    const w = this.words();
    if (this.running()) return w.running;
    if (this.sent()) return w.sent;
    if (this.unchanged()) return w.unchanged;
    return this.connected() ? '' : w.notConnected;
  });
  protected readonly surface = computed(() => {
    const [c, d, w] = [this.change(), this.diff(), this.words()];
    // A new surface takes the card's choice back: an Approve picked before the change was blocked does not stay.
    this.blocked();
    if (!c || !d || !d.lines.length) return null;
    const said = visible(c.summary.trim()) || w.noSummary;
    const cut =
      (d.split ? ` ${w.split}` : '') +
      (d.hidden ? ` ${w.hidden.replace('{n}', String(d.hidden))}` : '');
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
      { label: w.before, text: c.before, after: false },
      { label: w.after, text: c.after, after: true },
    ].map(({ label, text, after }) =>
      board
        ? { label, after, board: lookOnly(text) }
        : { label, after, board: '', spec: shown(specOf(text) ?? null) },
    );
  });
  protected readonly reasonId = `clay-agent-reason-${nextPrompt++}`;

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    // Bricks' card has no way yet to refuse one answer with its reason: its Approve choice is set here.
    afterRenderEffect(() => {
      const [blocked] = [this.blocked(), this.surface()];
      const approve = el.querySelector<HTMLInputElement>('bx-proposal-card input[value="accept"]');
      if (!approve) return;
      approve.disabled = blocked;
      if (blocked) approve.setAttribute('aria-describedby', this.reasonId);
      else approve.removeAttribute('aria-describedby');
    });
    // A mock is the agent's work: its links and forms never take the page away from a decision.
    const stay = (event: Event) => {
      const target = event.target as Element;
      if (target.closest('.views') && (event.type === 'submit' || target.closest('a, area')))
        event.preventDefault();
    };
    el.addEventListener('click', stay, true);
    el.addEventListener('submit', stay, true);
  }

  protected decide(answer: ProposalAnswer) {
    const c = this.change();
    if (!c || this.sent()) return;
    if (answer.decision === 'accept' && this.blocked()) return;
    this.answeredChange.set(c);
    if (answer.decision !== 'accept') this.answered.emit(answer);
    else this.approve.emit(c.after);
  }
}
