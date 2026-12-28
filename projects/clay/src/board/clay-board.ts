/*
 * A board file on 🧱 Bricks' board surface (F-002-T01). The owner edits it on the surface; each edit, a Bricks
 * `BoardOp`, is emitted for the host to apply to the file, which others may have edited since it was loaded. A file
 * that does not load shows its errors instead.
 */
import { Component, computed, input, output } from '@angular/core';
import type { BoardOp } from '@voidbrain/bricks/contract';
import { BxAlert } from '@voidbrain/bricks/components';
import { BxBoardCard } from '@voidbrain/bricks/surfaces';
import { BOARD_SURFACE, parseBoardFile } from '../spec/board';

@Component({
  selector: 'clay-board',
  imports: [BxAlert, BxBoardCard],
  template: `
    @let loaded = parsed();
    @if (loaded.ok) {
      <bx-board-card [surface]="surface()" [author]="author()" (changed)="edit($event)" />
    } @else {
      <bx-alert tone="danger">
        <p>This board file cannot load. Fix these errors and open it again:</p>
        <ul>
          @for (e of loaded.errors; track $index) {
            <li>{{ e }}</li>
          }
        </ul>
      </bx-alert>
    }
  `,
})
export class ClayBoard {
  /** The board file's text, as read from `<id>.board.json`. */
  readonly source = input.required<string>();
  /** Who the owner's edits are attributed to. */
  readonly author = input.required<string>();
  /** Each edit as Bricks' board operation, for the host to apply to the file as it is then (B-005-T01). */
  readonly save = output<BoardOp>();

  protected readonly parsed = computed(() => parseBoardFile(this.source()));
  /** The surface gets the file as loaded; it keeps its own edits, so the view does not reset on each one. */
  protected readonly surface = computed(() => {
    const r = this.parsed();
    if (!r.ok) return null;
    const { title, readOnly, items, links } = r.file;
    return {
      version: BOARD_SURFACE,
      component: 'nerv-board-card',
      props: { title, readOnly, items, links },
    };
  });
  /**
   * The file's id of each item and link added here. The surface numbers them (`box-1`), and another open copy of the
   * board gives the same number to an item of its own.
   */
  private readonly added = computed(() => {
    this.parsed();
    return new Map<string, string>();
  });

  protected edit(op: BoardOp) {
    this.save.emit(this.inFile(op));
  }

  /** The surface's operation with the file's ids. */
  private inFile(op: BoardOp): BoardOp {
    const added = this.added();
    const name = (id: string) => added.get(id) ?? id;
    const add = (id: string) => {
      added.set(id, `${id}-${crypto.randomUUID().slice(0, 8)}`);
      return name(id);
    };
    switch (op.op) {
      case 'add':
        return { ...op, item: { ...op.item, id: add(op.item.id) } };
      case 'connect': {
        const { id, from, to } = op.link;
        return { ...op, link: { ...op.link, id: add(id), from: name(from), to: name(to) } };
      }
      case 'group':
        return { ...op, ids: op.ids.map(name), group: op.group && name(op.group) };
      case 'legend':
        return op; // It names a colour, no item (F-025-T01).
      default:
        return { ...op, id: name(op.id) };
    }
  }
}
