import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { parseBoardFile } from '../spec/board';
import { ClayAgentPrompt, type AgentChange } from './agent-prompt';

const page = readFileSync('examples/pages/relay-status.page.json', 'utf8');
const board = readFileSync('examples/boards/relay-mesh.board.json', 'utf8');
const changed = page.replace('3 relays up', '2 relays up');

async function open(inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(ClayAgentPrompt);
  const all = { name: 'relay-status.page.json', source: page, ...inputs };
  for (const [name, value] of Object.entries(all)) fixture.componentRef.setInput(name, value);
  const said = { task: [] as string[], approve: [] as string[], answered: [] as unknown[] };
  fixture.componentInstance.task.subscribe((t) => said.task.push(t));
  fixture.componentInstance.approve.subscribe((t) => said.approve.push(t));
  fixture.componentInstance.answered.subscribe((a) => said.answered.push(a));
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const decide = async (label: string) => {
    const at = [...el.querySelectorAll('label')].find((l) => l.textContent!.trim() === label)!;
    el.querySelector<HTMLInputElement>(`#${at.htmlFor}`)!.click();
    await fixture.whenStable();
    [...el.querySelectorAll('button')]
      .find((b) => b.textContent!.trim() === 'Send answer')!
      .click();
    await fixture.whenStable();
  };
  return { fixture, el, said, decide };
}
const change = (over: Partial<AgentChange> = {}): AgentChange => ({
  before: page,
  after: changed,
  summary: 'One relay is down',
  ...over,
});

describe('ClayAgentPrompt (F-004-T03)', () => {
  it('hands the task to its host, and takes no second one while a run is going', async () => {
    const { fixture, el, said } = await open({});
    const field = el.querySelector<HTMLInputElement>('bx-composer input, bx-composer textarea')!;
    field.value = 'Show one relay down';
    field.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    el.querySelector<HTMLButtonElement>('bx-composer button[type=submit]')!.click();
    expect(said.task).toEqual(['Show one relay down']);
    fixture.componentRef.setInput('running', true);
    await fixture.whenStable();
    expect(el.querySelector('[role=status]')!.textContent).toContain('The agent is working');
    expect(field.disabled).toBe(true);
  });

  it('shows the change as a diff and rendered before and after, and saves nothing by itself', async () => {
    const { el, said } = await open({ change: change() });
    const card = el.querySelector('bx-proposal-card')!;
    expect(card.textContent).toContain('One relay is down');
    expect(card.textContent).toMatch(/Removed:\s*"status": "3 relays up",/);
    expect(card.textContent).toMatch(/Added:\s*"status": "2 relays up",/);
    const [before, after] = [...el.querySelectorAll('clay-spec-renderer')];
    expect(before!.textContent).toContain('3 relays up');
    expect(after!.textContent).toContain('2 relays up');
    expect(said.approve).toEqual([]);
  });

  it('gives the new text only when the owner approves', async () => {
    const { said, decide } = await open({ change: change() });
    await decide('Approve');
    expect(said).toEqual({ task: [], approve: [changed], answered: [] });
  });

  it('gives the answer and no text when the owner rejects', async () => {
    const { said, decide } = await open({ change: change() });
    await decide('Reject');
    expect(said).toEqual({
      task: [],
      approve: [],
      answered: [{ decision: 'decline', until: null, reason: null }],
    });
  });

  it('never approves a change to a file that is different now, or one that does not load', async () => {
    const stale = await open({ change: change(), source: page.replace('Mesh', 'Net') });
    expect(stale.el.querySelector('bx-alert')!.textContent).toContain('The file changed');
    await stale.decide('Approve');
    expect(stale.said.approve).toEqual([]);

    const broken = await open({ change: change({ after: page.replace('"page"', '"pages"') }) });
    expect(broken.el.querySelector('bx-alert')!.textContent).toContain('kind: must be');
    await broken.decide('Approve');
    expect(broken.said.approve).toEqual([]);
    await broken.decide('Reject');
    expect(broken.said.answered).toHaveLength(1);

    const text = await open({ change: change({ after: '{' }) });
    expect(text.el.querySelector('bx-alert')!.textContent).toContain('not valid JSON');
  });

  it('shows a board before and after, both to look at only', async () => {
    const after = board.replace('Relay north', 'Relay west');
    const { el, said, decide } = await open({
      name: 'relay-mesh.board.json',
      source: board,
      change: { before: board, after, summary: '' },
    });
    const boards = [...el.querySelectorAll('clay-board')];
    expect(boards).toHaveLength(2);
    expect(boards[1]!.textContent).toContain('Relay west');
    const item = boards[1]!.querySelector('[data-board-id="north"]')!;
    item.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await decide('Approve');
    // the text approved is the agent's own, still open to edits
    expect(said.approve).toEqual([after]);
    const saved = parseBoardFile(said.approve[0]!);
    expect(saved.ok && saved.file.readOnly).toBe(false);
  });

  it('says so when a run failed or changed nothing', async () => {
    const failed = await open({ failed: 'The run stopped: no free slot' });
    expect(failed.el.querySelector('bx-alert')!.textContent).toContain('no free slot');
    const same = await open({ change: change({ after: page }) });
    expect(same.el.textContent).toContain('The run changed nothing in this file.');
    expect(same.el.querySelector('bx-proposal-card')).toBeNull();
    // nothing to answer, so the next task can start
    const field = same.el.querySelector<HTMLInputElement>(
      'bx-composer input, bx-composer textarea',
    )!;
    expect(field.disabled).toBe(false);
  });

  it("speaks the host's words", async () => {
    const { el } = await open({
      change: change(),
      labels: { approve: 'Approva', reject: 'Rifiuta', before: 'Prima', after: 'Dopo' },
    });
    expect(el.textContent).toContain('Approva');
    expect(el.textContent).toContain('Dopo');
  });
});
