import { Fragment, isValidElement } from "react";

const SVG = "http://www.w3.org/2000/svg";

type Props = Record<string, unknown> & { style?: Record<string, string | number> };
type Shape = { tag: string; props: Props; children: (Shape | string)[] };
type Painted = { shape: Shape; element: SVGElement; children: (Painted | Text)[] };

/** The plain shapes a drawing comes down to: components opened up, empty places left out. */
function shapes(node: React.ReactNode): (Shape | string)[] {
  if (node == null || typeof node === "boolean") return [];
  if (typeof node === "string" || typeof node === "number") return [String(node)];
  if (Array.isArray(node)) return node.flatMap(shapes);
  if (!isValidElement<Props & { children?: React.ReactNode }>(node)) return [];
  const { type, props } = node;
  if (type === Fragment) return shapes(props.children);
  if (typeof type === "function") return shapes((type as (p: unknown) => React.ReactNode)(props));
  const { children, ...rest } = props;
  return [{ tag: String(type), props: rest as Props, children: shapes(children) }];
}

const names: Record<string, string> = {
  className: "class",
  textAnchor: "text-anchor",
  textLength: "textLength",
  xmlSpace: "xml:space",
};

function dress(element: SVGElement, now: Props, before: Props = {}) {
  for (const name in now) {
    if (name === "style" || now[name] === before[name]) continue;
    if (now[name] == null) element.removeAttribute(names[name] ?? name);
    else element.setAttribute(names[name] ?? name, String(now[name]));
  }
  for (const name in before)
    if (name !== "style" && !(name in now)) element.removeAttribute(names[name] ?? name);

  const style = now.style ?? {};
  const old = before.style ?? {};
  const target = element.style as unknown as Record<string, string>;
  for (const name in style) if (style[name] !== old[name]) target[name] = String(style[name] ?? "");
  for (const name in old) if (!(name in style)) target[name] = "";
}

function make(shape: Shape | string): Painted | Text {
  if (typeof shape === "string") return document.createTextNode(shape);
  const element = document.createElementNS(SVG, shape.tag);
  dress(element, shape.props);
  const children = shape.children.map(make);
  element.append(...children.map((child) => (child instanceof Text ? child : child.element)));
  return { shape, element, children };
}

function update(parent: Element, before: (Painted | Text)[], now: (Shape | string)[]) {
  return now.map((shape, i) => {
    const old = before[i];
    if (typeof shape === "string" && old instanceof Text) {
      if (old.data !== shape) old.data = shape;
      return old;
    }
    if (typeof shape !== "string" && old && !(old instanceof Text) && old.shape.tag === shape.tag) {
      dress(old.element, shape.props, old.shape.props);
      old.children = trim(
        old.element,
        update(old.element, old.children, shape.children),
        old.children,
      );
      old.shape = shape;
      return old;
    }
    const fresh = make(shape);
    const node = fresh instanceof Text ? fresh : fresh.element;
    if (old) parent.replaceChild(node, old instanceof Text ? old : old.element);
    else parent.append(node);
    return fresh;
  });
}

function trim(parent: Element, now: (Painted | Text)[], before: (Painted | Text)[]) {
  for (const extra of before.slice(now.length))
    parent.removeChild(extra instanceof Text ? extra : extra.element);
  return now;
}

/**
 * Draws a drawing's frames straight into its svg and changes only what differs from the frame
 * before. React would do the same, but sixty updates a second from React cut short the movement
 * between pages.
 */
export function painter(svg: SVGSVGElement) {
  let painted: (Painted | Text)[] | undefined;
  return (node: React.ReactNode) => {
    const now = shapes(node);
    if (!painted) {
      svg.replaceChildren();
      painted = [];
    }
    painted = trim(svg, update(svg, painted, now), painted);
  };
}
