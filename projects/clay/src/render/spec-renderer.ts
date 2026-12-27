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
import { RENDERABLE_PARTS } from './registry';

type Checked = { ok: true; spec: PageSpec } | { ok: false; errors: string[] };

/** The placeholder for a proposed part. */
function proposedPart(p: SpecPart): SpecPart {
  return {
    id: p.id,
    part: 'bx-empty-state',
    inputs: { title: `Proposed part: ${p.part}`, hint: p.proposed ?? '' },
  };
}

/** The required inputs that name a part, on the page or for a screen reader. */
const NAMES = new Set(['label', 'title']);

const isBlank = (v: SpecValue | undefined) => v === null || (typeof v === 'string' && !v.trim());

/** What Bricks reads as a number, a text such as "38" included; it draws anything else as 0. */
const isNumber = (v: SpecValue | undefined) =>
  (typeof v === 'number' || (typeof v === 'string' && v.trim() !== '')) &&
  Number.isFinite(Number(v));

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
        errors.push(`${at}.part: Clay cannot render "${p.part}" yet`);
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
      if ((p.text !== undefined || p.children) && !mirror.ngContentSelectors.includes('*'))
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
  host: { '[style.max-inline-size]': 'width()' },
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
    inject(DestroyRef).onDestroy(() => this.clear(this.outlet()));
  }

  /** Creates the parts; one that throws on its data (a wrong type) takes them all away and is named. */
  private render(spec: PageSpec, outlet: ViewContainerRef): string[] {
    try {
      for (const p of spec.parts) {
        const { component, content, part } = this.prepare(p);
        const ref = outlet.createComponent(component, {
          environmentInjector: this.env,
          projectableNodes: content,
        });
        this.fill(ref, part);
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

  /** The part's component class and its projected content: text, then the rendered children. */
  private prepare(spec: SpecPart) {
    const p = spec.proposed !== undefined ? proposedPart(spec) : spec;
    const component = RENDERABLE_PARTS[p.part]!.component;
    const slots = reflectComponentType(component)!.ngContentSelectors;
    const nodes: Node[] = [];
    if (p.text !== undefined) nodes.push(this.doc.createTextNode(p.text));
    for (const child of p.children ?? []) nodes.push(this.renderInner(child));
    const content = slots.map((s) => (s === '*' ? nodes : []));
    return { component, content, part: p };
  }

  private renderInner(spec: SpecPart): Node {
    const { component, content, part } = this.prepare(spec);
    const ref = createComponent(component, {
      environmentInjector: this.env,
      projectableNodes: content,
    });
    this.inner.push(ref);
    this.fill(ref, part);
    this.app.attachView(ref.hostView);
    return ref.location.nativeElement;
  }

  /** Sets the part's inputs and renders it at once, so that data it cannot take fails here and not in the page. */
  private fill(ref: ComponentRef<unknown>, p: SpecPart) {
    try {
      for (const [name, value] of Object.entries(p.inputs ?? {})) ref.setInput(name, value);
      ref.changeDetectorRef.detectChanges();
    } catch (e) {
      const why = (e as Error).message;
      throw new Error(`${p.id}: "${p.part}" does not load with these inputs (${why})`, {
        cause: e,
      });
    }
  }
}
