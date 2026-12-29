/*
 * Renders a page spec as live 🧱 Bricks parts with its invented data (F-001-T02). A spec that fails
 * validatePageSpec, or names a part, input or content the registry cannot render, shows its errors instead.
 * A proposed part (no Bricks part yet) shows as a Bricks empty state naming the part and why it is needed.
 */
import {
  ApplicationRef,
  Component,
  ComponentRef,
  DOCUMENT,
  DestroyRef,
  EnvironmentInjector,
  Type,
  ViewContainerRef,
  ViewEncapsulation,
  computed,
  createComponent,
  effect,
  inject,
  input,
  output,
  reflectComponentType,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { BxAlert } from '@voidbrain/bricks/components';
import { validatePageSpec, type PageSpec, type SpecPart, type SpecValue } from '../spec/spec';
import { NOT_RENDERABLE, RENDERABLE_PARTS } from './registry';

type Checked = { ok: true; spec: PageSpec } | { ok: false; errors: string[] };

/** A part ready to be created; `slotted` are the children that go into a named slot. */
interface Prepared {
  component: Type<unknown>;
  content: Node[][];
  part: SpecPart;
  slotted: { child: SpecPart; node: Element }[];
}

/** The placeholder for a proposed part. */
function proposedPart(p: SpecPart): SpecPart {
  return {
    id: p.id,
    part: 'bx-empty-state',
    inputs: { title: `Proposed part: ${p.part}`, hint: p.proposed ?? '' },
  };
}

/** The required inputs that name a part, on the page or for a screen reader. */
const NAMES = new Set(['label', 'title', 'heading', 'name', 'buttonLabel', 'caption']);

const isBlank = (v: SpecValue | undefined) => v === null || (typeof v === 'string' && !v.trim());

/** What Bricks reads as a number, a text such as "38" included; it draws anything else as 0. */
const isNumber = (v: SpecValue | undefined) =>
  (typeof v === 'number' || (typeof v === 'string' && v.trim() !== '')) &&
  Number.isFinite(Number(v));

/** A slot's name in a spec: the attribute its selector asks for, `bx-card-meta` for `[bx-card-meta]`. */
const slotName = (selector: string) => selector.replace(/^\[|\]$/g, '');

/** validatePageSpec, then whether every part can render: known selector, inputs it has, needs and can read, content slot. */
export function checkRenderable(value: unknown): Checked {
  const result = validatePageSpec(value);
  if (!result.ok) return result;
  const errors: string[] = [];
  const walk = (parts: SpecPart[], path: string) =>
    parts.forEach((p, i) => {
      const at = `${path}[${i}]`;
      if (p.proposed !== undefined) {
        if (p.children) errors.push(`${at}.children: a proposed part cannot hold parts`);
        return;
      }
      const entry = RENDERABLE_PARTS[p.part];
      if (!entry) {
        const why = NOT_RENDERABLE[p.part];
        errors.push(`${at}.part: Clay cannot render "${p.part}"${why ? `: ${why}` : ' yet'}`);
        return;
      }
      const mirror = reflectComponentType(entry.component)!;
      const names = new Set(mirror.inputs.map((x) => x.templateName));
      for (const name of Object.keys(p.inputs ?? {}))
        if (!names.has(name)) errors.push(`${at}.inputs.${name}: "${p.part}" has no such input`);
      for (const name of entry.required ?? [])
        if (p.inputs?.[name] === undefined)
          errors.push(`${at}.inputs.${name}: "${p.part}" needs it`);
        else if (NAMES.has(name) && isBlank(p.inputs[name]))
          errors.push(`${at}.inputs.${name}: "${p.part}" needs a name here, not an empty text`);
      if (entry.number && p.inputs && entry.number in p.inputs && !isNumber(p.inputs[entry.number]))
        errors.push(`${at}.inputs.${entry.number}: "${p.part}" needs a number here`);
      const slots = mirror.ngContentSelectors
        .filter((s) => s !== '*')
        .map(slotName)
        .sort();
      p.children?.forEach(({ slot }, j) => {
        if (slot === undefined || slots.includes(slot)) return;
        const has = slots.length ? ` (it has ${slots.join(', ')})` : '';
        errors.push(`${at}.children[${j}].slot: "${p.part}" has no slot "${slot}"${has}`);
      });
      const inBody = p.text !== undefined || p.children?.some((c) => c.slot === undefined);
      if (inBody && !mirror.ngContentSelectors.includes('*'))
        errors.push(`${at}: "${p.part}" takes no text or parts inside it`);
      if (p.children) walk(p.children, `${at}.children`);
    });
  walk(result.spec.parts, 'parts');
  return errors.length ? { ok: false, errors } : result;
}

@Component({
  selector: 'clay-spec-renderer',
  imports: [BxAlert],
  // The parts are created here, so they carry none of this component's style marks.
  encapsulation: ViewEncapsulation.None,
  host: {
    '[style.max-inline-size]': 'width()',
    '[style.grid-template-columns]': 'tracks()',
  },
  // A margin and not a grid's gap: small parts (badges, buttons) keep sharing a line at their own width.
  styles: `
    clay-spec-renderer {
      display: block;
    }
    /* Some Bricks hosts set no display, and an inline one takes no space above; a display Bricks sets wins. */
    :where(clay-spec-renderer > *) {
      display: block;
    }
    clay-spec-renderer > * + * {
      margin-block-start: var(--bx-space-4);
    }
    /* Columns: the page is wide enough, so a grid with a gap replaces the margins. */
    clay-spec-renderer[style*='grid-template-columns'] {
      display: grid;
      gap: var(--bx-space-4);
      align-items: start;
    }
    clay-spec-renderer[style*='grid-template-columns'] > * {
      margin-block-start: 0;
      min-inline-size: 0;
    }
  `,
  template: `
    @if (errors().length) {
      <bx-alert tone="danger">
        <p>This spec cannot render. Fix these errors and load it again:</p>
        <ul>
          @for (e of errors(); track $index) {
            <li>{{ e }}</li>
          }
        </ul>
      </bx-alert>
    }
    <ng-container #outlet />
  `,
})
export class ClaySpecRenderer {
  /** A page spec, parsed from its JSON file. */
  readonly spec = input.required<unknown>();

  /** The errors of the spec shown now, after every load; none when it renders. */
  readonly loaded = output<string[]>();

  private readonly outlet = viewChild.required('outlet', { read: ViewContainerRef });
  private readonly checked = computed(() => checkRenderable(this.spec()));
  protected readonly errors = signal<string[]>([]);
  /** The content's width once the frame is as wide as its page; one pixel less and the limit is past any frame. */
  protected readonly width = computed(() => {
    const checked = this.checked();
    const content = checked.ok && checked.spec.content;
    return content
      ? `max(${content.width}px, calc((${content.page}px - 100vw) * 10000))`
      : undefined;
  });

  /** Whether the frame is as wide as the columns need; narrower, the parts stand one below the other. */
  private readonly wide = signal(false);
  /** The grid's columns, only while the frame is wide enough. */
  protected readonly tracks = computed(() => {
    const checked = this.checked();
    const columns = checked.ok && checked.spec.columns;
    return columns && this.wide() ? `repeat(${columns.count}, minmax(0, 1fr))` : undefined;
  });

  private readonly env = inject(EnvironmentInjector);
  private readonly app = inject(ApplicationRef);
  private readonly doc = inject(DOCUMENT);
  private inner: ComponentRef<unknown>[] = [];

  constructor() {
    effect(() => {
      const checked = this.checked();
      const outlet = this.outlet();
      // Only the spec and the outlet are tracked; creating the parts reads nothing this effect should follow.
      untracked(() => {
        this.clear(outlet);
        this.errors.set(checked.ok ? this.render(checked.spec, outlet) : checked.errors);
        this.loaded.emit(this.errors());
      });
    });
    effect((onCleanup) => {
      const checked = this.checked();
      const columns = checked.ok ? checked.spec.columns : undefined;
      const query = columns && this.doc.defaultView?.matchMedia(`(min-width: ${columns.from}px)`);
      if (!query) return this.wide.set(false);
      const update = () => this.wide.set(query.matches);
      update();
      query.addEventListener('change', update);
      onCleanup(() => query.removeEventListener('change', update));
    });
    inject(DestroyRef).onDestroy(() => this.clear(this.outlet()));
  }

  /** Creates the parts; one that throws on its data (a wrong type) takes them all away and is named. */
  private render(spec: PageSpec, outlet: ViewContainerRef): string[] {
    try {
      for (const p of spec.parts) {
        const prepared = this.prepare(p);
        const ref = outlet.createComponent(prepared.component, {
          environmentInjector: this.env,
          projectableNodes: prepared.content,
        });
        this.fill(ref, prepared);
        // Read by the grid only while the page is wide; a block ignores it.
        if (p.column) (ref.location.nativeElement as HTMLElement).style.gridColumn = `${p.column}`;
      }
      return [];
    } catch (e) {
      this.clear(outlet);
      return [(e as Error).message];
    }
  }

  private clear(outlet: ViewContainerRef) {
    outlet.clear();
    this.inner.forEach((r) => r.destroy());
    this.inner = [];
  }

  /** The part's component class and its projected content: text, then the rendered children, each in its slot. */
  private prepare(spec: SpecPart): Prepared {
    const p = spec.proposed !== undefined ? proposedPart(spec) : spec;
    const component = RENDERABLE_PARTS[p.part]!.component;
    const slots = reflectComponentType(component)!.ngContentSelectors;
    const nodes = (p.children ?? []).map((child) => ({
      child,
      node: this.renderInner(child),
    }));
    const text = p.text !== undefined ? [this.doc.createTextNode(p.text)] : [];
    const content = slots.map((s): Node[] => {
      const slot = s === '*' ? undefined : slotName(s);
      const inside = nodes.filter(({ child }) => child.slot === slot).map(({ node }) => node);
      return slot ? inside : [...text, ...inside];
    });
    return { component, content, part: p, slotted: nodes.filter(({ child }) => child.slot) };
  }

  private renderInner(spec: SpecPart): Element {
    const prepared = this.prepare(spec);
    const ref = createComponent(prepared.component, {
      environmentInjector: this.env,
      projectableNodes: prepared.content,
    });
    this.inner.push(ref);
    this.fill(ref, prepared);
    this.app.attachView(ref.hostView);
    const host = ref.location.nativeElement as Element;
    // As in a template: Bricks' styles may look for it.
    if (spec.slot) host.setAttribute(spec.slot, '');
    return host;
  }

  /** Sets the part's inputs and renders it at once, so that data it cannot take fails here and not in the page. */
  private fill(ref: ComponentRef<unknown>, { part: p, slotted }: Prepared) {
    try {
      for (const [name, value] of Object.entries(p.inputs ?? {})) ref.setInput(name, value);
      ref.changeDetectorRef.detectChanges();
    } catch (e) {
      const why = (e as Error).message;
      throw new Error(`${p.id}: "${p.part}" does not load with these inputs (${why})`, {
        cause: e,
      });
    }
    // Bricks leaves some slots out, such as the meta of a card without a heading: the mock would miss a part.
    const lost = slotted.find(
      ({ node }) => !(ref.location.nativeElement as Element).contains(node),
    );
    if (lost)
      throw new Error(
        `${lost.child.id}: "${p.part}" does not show its slot "${lost.child.slot}" with these inputs`,
      );
  }
}
