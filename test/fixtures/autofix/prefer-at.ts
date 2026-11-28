export const lastChar = (text: string): string => text.charAt(text.length - 1);

export const lastNode = (nodes: NodeListOf<Element>): Element | undefined =>
  nodes[nodes.length - 1];
