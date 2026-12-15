/*
 * A board file on 🧱 Bricks' board surface (F-002-T01). The owner edits it on the surface; each edit, a Bricks
 * `BoardOp`, is applied to the file through `applyBoardFileOps` and the new file text is emitted for the host to
 * save. A file that does not load shows its errors instead.
 */
import { Component, computed, input, linkedSignal, output } from '@angular/core';
import type { BoardOp } from '@voidbrain/bricks/contract';
import { BxAlert } from '@voidbrain/bricks/components';
import { BxBoardCard } from '@voidbrain/bricks/surfaces';
import {
  BOARD_SURFACE,
  applyBoardFileOps,
  parseBoardFile,
  serializeBoardFile,
} from '../spec/board';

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
  /** The new file text after each edit, for the host to write back. */
  readonly save = output<string>();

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
  private readonly current = linkedSignal(() => {
    const r = this.parsed();
    return r.ok ? r.file : null;
  });

  protected edit(op: BoardOp) {
    const file = this.current();
    if (!file) return;
    const r = applyBoardFileOps(file, [op]);
    if (!r.ok) return;
    this.current.set(r.file);
    this.save.emit(serializeBoardFile(r.file));
  }
}
