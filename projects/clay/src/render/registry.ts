/*
 * The Bricks parts a page spec can render (F-001-T02). Bricks exports no selector-to-class map, so Clay keeps its
 * own: a selector outside it is a spec error, shown like a validation error. `required` lists the inputs the part
 * cannot render without (Angular does not expose that flag at run time). Add a part here when a spec needs it.
 */
import type { Type } from '@angular/core';
import { BxBadge, BxCard, BxFileDrop, BxMeter, BxSparkline } from '@voidbrain/bricks/components';
import { BxDataTable, BxEmptyState, BxStatusRow } from '@voidbrain/bricks/patterns';
import { BxBoardCard, BxWiringBoard } from '@voidbrain/bricks/surfaces';

export interface RenderablePart {
  component: Type<unknown>;
  required?: readonly string[];
  /** The input that must be a number when given: Bricks draws anything else as 0. */
  number?: string;
}

export const RENDERABLE_PARTS: Readonly<Record<string, RenderablePart>> = {
  'bx-badge': { component: BxBadge },
  'bx-board-card': { component: BxBoardCard, required: ['surface'] },
  'bx-card': { component: BxCard },
  'bx-data-table': { component: BxDataTable, required: ['label', 'columns', 'rows'] },
  'bx-file-drop': { component: BxFileDrop },
  'bx-meter': { component: BxMeter, required: ['label'], number: 'value' },
  'bx-sparkline': { component: BxSparkline, required: ['label'] },
  'bx-empty-state': { component: BxEmptyState, required: ['title'] },
  'bx-wiring-board': { component: BxWiringBoard, required: ['board'] },
  'bx-status-row': { component: BxStatusRow, required: ['label', 'status'] },
};

/** The Bricks parts Clay leaves out, with the reason. */
export const NOT_RENDERABLE: Readonly<Record<string, string>> = {};
