/**
 * Presentación de los artículos sin tocar su Markdown:
 * - los enlaces sueltos del final (antes de la línea divisoria) salen como botones;
 * - las tablas llevan el nombre de cada columna, para apilarse en el celular.
 */
import { site } from '../data/site.ts';

/** Lo mínimo del árbol de Markdown que se usa aquí */
interface Node {
  type: string;
  value?: string;
  url?: string;
  children?: Node[];
  data?: { hName?: string; hProperties?: Record<string, unknown> };
}
interface File {
  path?: string;
  data: { astro?: { frontmatter?: Record<string, unknown> } };
}

const textOf = (node: Node): string => node.value ?? node.children?.map(textOf).join('') ?? '';
const props = (node: Node, extra: Record<string, unknown>) => {
  node.data = { ...node.data, hProperties: { ...node.data?.hProperties, ...extra } };
};
const isLoneLink = (node: Node) => node.type === 'paragraph' && node.children?.length === 1 && node.children[0].type === 'link';

function endButtons(tree: Node, category: unknown) {
  const nodes = tree.children!;
  const rule = nodes.map((n) => n.type).lastIndexOf('thematicBreak');
  const end = rule === -1 ? nodes.length : rule;
  let start = end;
  while (start > 0 && isLoneLink(nodes[start - 1])) start--;

  const links = nodes.slice(start, end).map((p) => p.children![0]);
  if (category === 'desarrollo') links.push({ type: 'link', url: site.links.github, children: [{ type: 'text', value: 'GitHub' }] });
  if (!links.length) return;

  links.forEach((link, i) => {
    const external = /^https?:/.test(link.url!);
    props(link, { className: ['btn', i === 0 ? 'btn-primary' : 'btn-secondary'], ...(external && { target: '_blank', rel: 'noopener' }) });
    if (external) {
      link.children!.push({ type: 'emphasis', data: { hName: 'span', hProperties: { className: ['sr-only'] } }, children: [{ type: 'text', value: ' (abre en otra pestaña)' }] });
    }
  });
  nodes.splice(start, end - start, { type: 'paragraph', data: { hProperties: { className: ['post-actions'] } }, children: links });
}

function labelTables(node: Node) {
  if (node.type === 'table') {
    const [head, ...rows] = node.children!;
    const labels = head.children!.map(textOf);
    props(node, { role: 'table' });
    props(head, { role: 'row' });
    head.children!.forEach((cell) => props(cell, { role: 'columnheader' }));
    for (const row of rows) {
      props(row, { role: 'row' });
      row.children!.forEach((cell, i) => props(cell, { role: 'cell', 'data-label': labels[i] }));
    }
    return;
  }
  node.children?.forEach(labelTables);
}

export function remarkBlog() {
  return (tree: Node, file: File) => {
    if (!/[\\/]content[\\/]blog[\\/]/.test(file.path ?? '')) return;
    endButtons(tree, file.data.astro?.frontmatter?.category);
    labelTables(tree);
  };
}
