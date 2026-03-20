import type { UIMessage, SandboxMessage } from './types'
import { generate } from './generators'
import { parseLayerTag } from './utils/parser'
import { findDirectTextNodes, findTextNodesDeep, loadFontsForNode } from './utils/text'

figma.showUI(__html__, { width: 280, height: 320, themeColors: true })

// Notify UI about current selection
function notifySelectionChange() {
  const directText = findDirectTextNodes(figma.currentPage.selection)
  const deepText = findTextNodesDeep(figma.currentPage.selection)
  const msg: SandboxMessage = {
    type: 'selection-changed',
    count: directText.length > 0 ? directText.length : deepText.length,
  }
  figma.ui.postMessage(msg)
}

// Listen for selection changes
figma.on('selectionchange', notifySelectionChange)

// Send initial selection state
notifySelectionChange()

// Handle messages from UI
figma.ui.onmessage = async (msg: UIMessage) => {
  if (msg.type === 'fill-selection') {
    await fillSelection(msg.category, msg.options)
  } else if (msg.type === 'auto-fill') {
    await autoFill(msg.options)
  }
}

async function fillSelection(
  category: import('./types').Category,
  options: import('./types').GeneratorOptions
) {
  // Manual fill: only fill directly selected text layers
  // If user selected frames/groups, still recurse but each gets unique value
  let textNodes = findDirectTextNodes(figma.currentPage.selection)

  // Fallback: if no direct text layers, recurse into children
  if (textNodes.length === 0) {
    textNodes = findTextNodesDeep(figma.currentPage.selection)
  }

  if (textNodes.length === 0) {
    const msg: SandboxMessage = { type: 'fill-error', message: 'No text layers selected' }
    figma.ui.postMessage(msg)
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

  const msg: SandboxMessage = {
    type: 'fill-complete',
    filled,
    skipped: textNodes.length - filled,
  }
  figma.ui.postMessage(msg)
}

async function autoFill(options: import('./types').GeneratorOptions) {
  // Auto-fill: always recurse deep to find tagged layers
  const textNodes = findTextNodesDeep(figma.currentPage.selection)

  if (textNodes.length === 0) {
    const msg: SandboxMessage = { type: 'fill-error', message: 'No text layers selected' }
    figma.ui.postMessage(msg)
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

  const msg: SandboxMessage = { type: 'fill-complete', filled, skipped }
  figma.ui.postMessage(msg)
}
