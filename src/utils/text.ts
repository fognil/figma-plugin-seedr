// Collect all unique fonts used in a TextNode and load them
export async function loadFontsForNode(node: TextNode): Promise<void> {
  const len = node.characters.length
  if (len === 0) {
    const font = node.fontName
    if (typeof font === 'object' && 'family' in font) {
      await figma.loadFontAsync(font as FontName)
    } else {
      await figma.loadFontAsync({ family: 'Inter', style: 'Regular' })
    }
    return
  }

  const fonts = node.getRangeAllFontNames(0, len)
  await Promise.all(fonts.map((f) => figma.loadFontAsync(f)))
}

// Find only directly selected TextNodes (no recursion)
export function findDirectTextNodes(nodes: readonly SceneNode[]): TextNode[] {
  const result: TextNode[] = []
  for (const node of nodes) {
    if (node.type === 'TEXT') {
      result.push(node)
    }
  }
  return result
}

// Recursively find all TextNodes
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

// Check if a node can have image fills
export function isImageFillable(node: SceneNode): boolean {
  return 'fills' in node && (
    node.type === 'RECTANGLE' ||
    node.type === 'ELLIPSE' ||
    node.type === 'FRAME' ||
    node.type === 'COMPONENT' ||
    node.type === 'INSTANCE' ||
    node.type === 'POLYGON' ||
    node.type === 'STAR' ||
    node.type === 'VECTOR'
  )
}

// Find directly selected image-fillable nodes
export function findDirectImageNodes(nodes: readonly SceneNode[]): SceneNode[] {
  const result: SceneNode[] = []
  for (const node of nodes) {
    if (isImageFillable(node)) {
      result.push(node)
    }
  }
  return result
}

// Recursively find image-fillable nodes
export function findImageNodesDeep(nodes: readonly SceneNode[]): SceneNode[] {
  const result: SceneNode[] = []
  for (const node of nodes) {
    if (isImageFillable(node) && !('children' in node)) {
      // Only leaf nodes (rectangles, ellipses, etc.) — not frames with children
      result.push(node)
    } else if ('children' in node) {
      result.push(...findImageNodesDeep((node as ChildrenMixin).children))
    }
  }
  return result
}

// Fill a node with an image from URL
export async function fillNodeWithImage(node: SceneNode, url: string): Promise<void> {
  const image = await figma.createImageAsync(url)
  if ('fills' in node) {
    (node as GeometryMixin).fills = [{
      type: 'IMAGE',
      imageHash: image.hash,
      scaleMode: 'FILL',
    }]
  }
}
