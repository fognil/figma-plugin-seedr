import type { UIMessage, SandboxMessage, TextCategory } from './types'
import { generate, generateAvatarUrl, generateImageUrl } from './generators'
import { parseLayerTag } from './utils/parser'
import {
  findDirectTextNodes, findTextNodesDeep,
  findDirectImageNodes,
  loadFontsForNode, fillNodeWithImage,
} from './utils/text'

figma.showUI(__html__, { width: 280, height: 360, themeColors: true })

// Notify UI about current selection
function notifySelectionChange() {
  const selection = figma.currentPage.selection

  let directText = findDirectTextNodes(selection)
  const textCount = directText.length > 0
    ? directText.length
    : findTextNodesDeep(selection).length

  const directImages = findDirectImageNodes(selection)
  const imageCount = directImages.length

  const msg: SandboxMessage = {
    type: 'selection-changed',
    textCount,
    imageCount,
  }
  figma.ui.postMessage(msg)
}

figma.on('selectionchange', notifySelectionChange)
notifySelectionChange()

// Handle messages from UI
figma.ui.onmessage = async (msg: UIMessage) => {
  if (msg.type === 'fill-selection') {
    const { category, options } = msg

    if (category === 'avatar' || category === 'image') {
      await fillImages(category, options)
    } else {
      await fillText(category, options)
    }
  } else if (msg.type === 'auto-fill') {
    await autoFill(msg.options)
  }
}

async function fillText(
  category: TextCategory,
  options: import('./types').GeneratorOptions
) {
  let textNodes = findDirectTextNodes(figma.currentPage.selection)
  if (textNodes.length === 0) {
    textNodes = findTextNodesDeep(figma.currentPage.selection)
  }

  if (textNodes.length === 0) {
    figma.ui.postMessage({ type: 'fill-error', message: 'No text layers selected' } as SandboxMessage)
    return
  }

  let filled = 0
  for (const node of textNodes) {
    try {
      await loadFontsForNode(node)
      node.characters = generate(category, options)
      filled++
    } catch (e) {
      console.error(`Failed to fill "${node.name}":`, e)
    }
  }

  figma.ui.postMessage({
    type: 'fill-complete', filled, skipped: textNodes.length - filled,
  } as SandboxMessage)
}

async function fillImages(
  category: 'avatar' | 'image',
  options: import('./types').GeneratorOptions
) {
  const imageNodes = findDirectImageNodes(figma.currentPage.selection)

  if (imageNodes.length === 0) {
    figma.ui.postMessage({ type: 'fill-error', message: 'No shape layers selected (rectangle, ellipse, etc.)' } as SandboxMessage)
    return
  }

  let filled = 0
  for (const node of imageNodes) {
    try {
      const w = Math.round(node.width)
      const h = Math.round(node.height)
      // Clamp size for API (min 50, max 1000)
      const width = Math.max(50, Math.min(w, 1000))
      const height = Math.max(50, Math.min(h, 1000))

      let url: string
      if (category === 'avatar') {
        url = generateAvatarUrl(options)
      } else {
        url = generateImageUrl(options, width, height)
      }

      await fillNodeWithImage(node, url)
      filled++
    } catch (e) {
      console.error(`Failed to fill image "${node.name}":`, e)
    }
  }

  figma.ui.postMessage({
    type: 'fill-complete', filled, skipped: imageNodes.length - filled,
  } as SandboxMessage)
}

async function autoFill(options: import('./types').GeneratorOptions) {
  const textNodes = findTextNodesDeep(figma.currentPage.selection)

  if (textNodes.length === 0) {
    figma.ui.postMessage({ type: 'fill-error', message: 'No text layers selected' } as SandboxMessage)
    return
  }

  let filled = 0
  let skipped = 0

  for (const node of textNodes) {
    const category = parseLayerTag(node.name)
    if (!category) {
      skipped++
      continue
    }

    try {
      await loadFontsForNode(node)
      node.characters = generate(category, options)
      filled++
    } catch (e) {
      console.error(`Failed to auto-fill "${node.name}":`, e)
      skipped++
    }
  }

  figma.ui.postMessage({ type: 'fill-complete', filled, skipped } as SandboxMessage)
}
