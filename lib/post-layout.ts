import type { Element, ElementContent, Root, RootContent } from "hast";

export type Heading = { id: string; text: string };

type Node = Root | RootContent | ElementContent;

const isElement = (node: Node, tagName?: string): node is Element =>
  node.type === "element" && (!tagName || node.tagName === tagName);

function walk(node: Node, visit: (element: Element, parent: Root | Element) => void) {
  if (!("children" in node)) return;
  for (const child of [...node.children]) {
    if (isElement(child)) visit(child, node as Root | Element);
    walk(child, visit);
  }
}

function text(node: Node): string {
  if (node.type === "text") return node.value;
  return "children" in node ? (node.children as Node[]).map(text).join("") : "";
}

/** A footnote's words, without its paragraph wrapper or the arrow back. */
function noteContent(item: Element): ElementContent[] {
  return item.children.flatMap((child): ElementContent[] => {
    if (!isElement(child)) return [];
    const inner = child.tagName === "p" ? child.children : [child];
    return inner.filter((n) => !(isElement(n) && n.properties.dataFootnoteBackref !== undefined));
  });
}

/**
 * Lays a post out: collects its sections for the contents list, turns footnotes into side notes,
 * turns a picture on its own line into a captioned figure, and names a code block's language.
 */
export function postLayout({ headings }: { headings: Heading[] }) {
  return (root: Root) => {
    const notes = new Map<string, ElementContent[]>();
    const ids = new Set<string>();

    root.children = root.children.filter((node) => {
      if (!isElement(node, "section") || node.properties.dataFootnotes === undefined) return true;
      walk(node, (item) => {
        if (item.tagName === "li" && item.properties.id)
          notes.set(`#${item.properties.id}`, noteContent(item));
      });
      return false;
    });

    walk(root, (element, parent) => {
      const { children, properties, tagName } = element;

      if (tagName === "h2") {
        const label = text(element).trim();
        const slug = label
          .toLowerCase()
          .replace(/[^\p{L}\p{N}]+/gu, "-")
          .replace(/^-|-$/g, "");
        let id = slug || "section";
        for (let n = 2; ids.has(id); n++) id = `${slug}-${n}`;
        ids.add(id);
        properties.id = id;
        headings.push({ id, text: label });
      }

      if (tagName === "sup" && isElement(children[0], "a")) {
        const link = children[0];
        const note = notes.get(String(link.properties.href));
        if (link.properties.dataFootnoteRef !== undefined && note) {
          element.tagName = "side-note";
          element.properties = { number: text(link) };
          element.children = structuredClone(note);

          // The number stays with the word before it, so it never starts a line on its own.
          const at = parent.children.indexOf(element);
          const before = parent.children[at - 1];
          if (before?.type === "text") {
            const cut = before.value.lastIndexOf(" ") + 1;
            const word: Element = {
              type: "element",
              tagName: "span",
              properties: { className: ["plain-together"] },
              children: [{ type: "text", value: before.value.slice(cut) }, element],
            };
            before.value = before.value.slice(0, cut);
            parent.children.splice(at, 1, word);
          }
        }
      }

      if (tagName === "p" && children.length === 1 && isElement(children[0], "img")) {
        const image = children[0];
        const caption = image.properties.title;
        delete image.properties.title;
        // A size in the file's name, like photo_2048x1024.jpeg, keeps its place while it loads.
        const size = /_(\d+)x(\d+)\.\w+$/.exec(String(image.properties.src));
        if (size) Object.assign(image.properties, { width: +size[1], height: +size[2] });
        element.tagName = "figure";
        if (caption)
          children.push({
            type: "element",
            tagName: "figcaption",
            properties: {},
            children: [{ type: "text", value: String(caption) }],
          });
      }

      if (tagName === "code" && isElement(parent, "pre")) {
        const names = Array.isArray(properties.className) ? properties.className : [];
        const language = names.map(String).find((name) => name.startsWith("language-"));
        if (language) parent.properties.dataLanguage = language.slice("language-".length);

        // ```c {4-5} puts a pale band behind lines 4 and 5, and {4 refused} makes it red.
        const meta = (element.data as { meta?: string } | undefined)?.meta ?? "";
        const mark = /\{(\d+)(?:-(\d+))?(?: (\w+))?\}/.exec(meta);
        if (mark) {
          const from = Number(mark[1]);
          parent.properties.dataMark = mark[3] ?? "";
          parent.properties.style = `--from:${from - 1};--lines:${Number(mark[2] ?? from) - from + 1}`;
        }
      }
    });

    // On a phone a note unfolds below its paragraph, so each one is there a second time.
    walk(root, (block, parent) => {
      if (block.tagName !== "p" && block.tagName !== "li") return;
      if (block.tagName === "li" && block.children.some((child) => isElement(child, "p"))) return;
      const copies: Element[] = [];
      walk(block, (note) => {
        if (note.tagName === "side-note")
          copies.push({ ...structuredClone(note), tagName: "folded-note" });
      });
      if (block.tagName === "li") block.children.push(...copies);
      else parent.children.splice(parent.children.indexOf(block) + 1, 0, ...copies);
    });
  };
}
