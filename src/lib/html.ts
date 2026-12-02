import { isTag, isText } from 'domhandler';
import { type DOMNode, htmlToDOM } from 'html-react-parser';

const BLOCK_ELEMENTS = new Set([
  'br',
  'div',
  'figcaption',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'li',
  'p',
]);

function textContent(nodes: DOMNode[]): string {
  return nodes
    .map((node) => {
      if (isText(node)) return node.data;
      if (!isTag(node)) return '';
      const text = textContent(node.children as DOMNode[]);
      return BLOCK_ELEMENTS.has(node.name) ? ` ${text} ` : text;
    })
    .join('');
}

export function htmlToText(html: string): string {
  return textContent(htmlToDOM(html)).replace(/\s+/g, ' ').trim();
}
