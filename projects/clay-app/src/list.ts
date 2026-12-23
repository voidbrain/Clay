/*
 * The first page (F-022-T01): the mocks and boards of the owner's folders, a group per project, the newest change
 * first; a name opens its file in the mock viewer. One table, or in a narrow window a card per project, where a table
 * would hide its last columns. The server reads the folders again on every load.
 */
import { Component, DOCUMENT, DestroyRef, computed, inject, signal } from '@angular/core';
import { BxAlert, BxBadge, BxCard, BxListRow } from '@voidbrain/bricks/components';
import {
  BxDataTable,
  BxEmptyState,
  type TableColumn,
  type TableRow,
} from '@voidbrain/bricks/patterns';
import { applyThemeChoice } from '@voidbrain/bricks/themes';
import { clayStopped } from './in-use';
import type { Library, LibraryFile } from './library';

const COLUMNS: readonly TableColumn[] = [
  { id: 'name', label: 'Name', wrap: true },
  { id: 'kind', label: 'Kind' },
  { id: 'changed', label: 'Changed' },
  { id: 'feature', label: 'Feature' },
];
const day = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' });
const moment = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

const address = (file: LibraryFile) => `/?file=${file.key}`;
const kindOf = (file: LibraryFile) => (file.kind === 'board' ? 'Board' : 'Mock');

function fileRow(file: LibraryFile, group: string): TableRow {
  const problem = file.problem && `Cannot be shown: ${file.problem}`;
  return {
    id: file.key,
    group,
    cells: {
      name: { kind: 'link', label: file.title, href: address(file) },
      kind: {
        kind: 'text',
        label: kindOf(file),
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
  imports: [BxAlert, BxBadge, BxCard, BxDataTable, BxEmptyState, BxListRow],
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
      @if (stopped()) {
        <bx-alert tone="warn" announce="polite"
          ><p>
            Clay has stopped. Open it again from NERV and go on here; this page notices.
          </p></bx-alert
        >
      }
      @for (problem of problems(); track $index) {
        <bx-alert tone="danger"
          ><p>{{ problem }}</p></bx-alert
        >
      }
      @if (rows().length && narrow()) {
        @for (group of library()!.groups; track group.name) {
          <bx-card [heading]="group.name" quiet>
            @for (file of group.files; track file.key) {
              <bx-list-row
                [interactive]="true"
                [label]="file.title"
                [detail]="detail(file)"
                (rowSelect)="open(file)"
              >
                <bx-badge bx-list-row-trailing [tone]="file.problem ? 'danger' : 'neutral'">{{
                  file.problem ? 'Cannot be shown' : kindOf(file)
                }}</bx-badge>
              </bx-list-row>
            }
          </bx-card>
        }
      } @else if (rows().length) {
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
  protected readonly stopped = clayStopped();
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

  private readonly doc = inject(DOCUMENT);
  private readonly width = this.doc.defaultView!.matchMedia('(max-width: 760px)');
  protected readonly narrow = signal(this.width.matches);
  protected readonly kindOf = kindOf;

  protected detail(file: LibraryFile): string {
    return [file.feature, day.format(file.changed), file.problem].filter(Boolean).join(' · ');
  }

  protected open(file: LibraryFile) {
    this.doc.location.assign(address(file));
  }

  constructor() {
    const resized = () => this.narrow.set(this.width.matches);
    this.width.addEventListener('change', resized);
    inject(DestroyRef).onDestroy(() => this.width.removeEventListener('change', resized));
    const { doc } = this;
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
