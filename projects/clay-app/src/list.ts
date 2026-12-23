/*
 * The first page (F-022-T01): the mocks and boards of the owner's folders, a group per project, the newest change
 * first; a name opens its file in the mock viewer. The server reads the folders again on every load.
 */
import { Component, DOCUMENT, computed, inject, signal } from '@angular/core';
import { BxAlert, BxCard } from '@voidbrain/bricks/components';
import {
  BxDataTable,
  BxEmptyState,
  type TableColumn,
  type TableRow,
} from '@voidbrain/bricks/patterns';
import { applyThemeChoice } from '@voidbrain/bricks/themes';
import type { Library, LibraryFile } from './library';

const COLUMNS: readonly TableColumn[] = [
  { id: 'name', label: 'Name', wrap: true },
  { id: 'kind', label: 'Kind' },
  { id: 'changed', label: 'Changed' },
  { id: 'feature', label: 'Feature' },
];
const day = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' });
const moment = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

function fileRow(file: LibraryFile, group: string): TableRow {
  const problem = file.problem && `Cannot be shown: ${file.problem}`;
  return {
    id: file.key,
    group,
    cells: {
      name: { kind: 'link', label: file.title, href: `/?file=${file.key}` },
      kind: {
        kind: 'text',
        label: file.kind === 'board' ? 'Board' : 'Mock',
        marks: problem ? [{ glyph: '⚠ Cannot be shown', name: problem }] : [],
      },
      changed: {
        kind: 'text',
        label: day.format(file.changed),
        hint: moment.format(file.changed),
      },
      feature: file.feature,
    },
  };
}

@Component({
  selector: 'clay-list',
  imports: [BxAlert, BxCard, BxDataTable, BxEmptyState],
  styles: `
    main {
      display: grid;
      gap: var(--bx-space-4);
      padding: var(--bx-space-4);
    }
  `,
  template: `
    <main>
      <h1 class="bx-sr-only">Clay</h1>
      @for (problem of problems(); track $index) {
        <bx-alert tone="danger"
          ><p>{{ problem }}</p></bx-alert
        >
      }
      @if (rows().length) {
        <bx-card heading="Mocks and boards">
          <bx-data-table label="Mocks and boards" [columns]="columns" [rows]="rows()" />
        </bx-card>
      } @else if (library()) {
        <bx-empty-state
          title="No mocks or boards yet"
          hint="Name your folders in ~/.config/clay/settings.json, then reload. Clay's README says how."
        />
      }
    </main>
  `,
})
export class ClayList {
  protected readonly columns = COLUMNS;
  protected readonly library = signal<Library | null>(null);
  private readonly failed = signal('');
  protected readonly problems = computed(() =>
    this.failed() ? [this.failed()] : (this.library()?.problems ?? []),
  );
  protected readonly rows = computed(() =>
    (this.library()?.groups ?? []).flatMap(({ name, files }): TableRow[] => [
      { id: name, cells: { name } },
      ...files.map((file) => fileRow(file, name)),
    ]),
  );

  constructor() {
    const doc = inject(DOCUMENT);
    applyThemeChoice(doc.body, { theme: 'simple', mode: 'dark', accent: 'orange' });
    doc.title = 'Clay';
    fetch('/clay/list.json')
      .then(async (r) => {
        if (!r.ok) throw new Error(await r.text());
        this.library.set((await r.json()) as Library);
      })
      .catch((e: Error) =>
        this.failed.set(`Could not load the list: ${e.message} Reload the page to try again.`),
      );
  }
}
