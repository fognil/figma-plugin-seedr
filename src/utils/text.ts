// Collect all unique fonts used in a TextNode and load them
export async function loadFontsForNode(node: TextNode): Promise<void> {
  const len = node.characters.length
  if (len === 0) {
    // Empty text node — load the default font
    // fontName could be figma.mixed symbol in rare cases, guard against it
    const font = node.fontName
    if (typeof font === 'object' && 'family' in font) {
      await figma.loadFontAsync(font as FontName)
    } else {
      // Fallback: try loading Inter Regular
      await figma.loadFontAsync({ family: 'Inter', style: 'Regular' })
    }
    return
  }

  const fonts = node.getRangeAllFontNames(0, len)
  await Promise.all(fonts.map((f) => figma.loadFontAsync(f)))
}

// Find only directly selected TextNodes (no recursion into children)
export function findDirectTextNodes(nodes: readonly SceneNode[]): TextNode[] {
  const result: TextNode[] = []
  for (const node of nodes) {
    if (node.type === 'TEXT') {
      result.push(node)
    }
  }
  return result
}

// Recursively find all TextNodes in a selection (for auto-fill)
export function findTextNodesDeep(nodes: readonly SceneNode[]): TextNode[] {
  const result: TextNode[] = []
  for (const node of nodes) {
    if (node.type === 'TEXT') {
      result.push(node)
    } else if ('children' in node) {
      result.push(...findTextNodesDeep((node as ChildrenMixin).children))
    }
  }
  return result
}
