import type { UIMessage, SandboxMessage, TextCategory } from './types'
import { generate, generateAvatarUrl, generateImageUrl } from './generators'
import { generateAICopy } from './generators/ai'
import { parseLayerTag } from './utils/parser'
import {
  findDirectTextNodes, findTextNodesDeep,
  findDirectImageNodes,
  loadFontsForNode, fillNodeWithImage,
} from './utils/text'

figma.showUI(__html__, { width: 300, height: 520, themeColors: true })

// API key storage
const API_KEY_STORAGE = 'seedr-openai-api-key'

// Notify UI about current selection
function notifySelectionChange() {
  const selection = figma.currentPage.selection

  const directText = findDirectTextNodes(selection)
  const textCount = directText.length > 0
    ? directText.length
    : findTextNodesDeep(selection).length

  const directImages = findDirectImageNodes(selection)
  const imageCount = directImages.length

  // Get existing text from first selected text node (for rewrite/shorten)
  let selectedText: string | undefined
  const firstText = directText[0] || findTextNodesDeep(selection)[0]
  if (firstText) {
    selectedText = firstText.characters
  }

  const msg: SandboxMessage = {
    type: 'selection-changed',
    textCount,
    imageCount,
    selectedText,
  }
  figma.ui.postMessage(msg)
}

figma.on('selectionchange', notifySelectionChange)
notifySelectionChange()

// Handle messages from UI
figma.ui.onmessage = async (msg: UIMessage) => {
  switch (msg.type) {
    case 'fill-selection': {
      const { category, options } = msg
      if (category === 'avatar' || category === 'image') {
        await fillImages(category, options)
      } else {
        await fillText(category, options)
      }
      break
    }
    case 'auto-fill':
      await autoFill(msg.options)
      break
    case 'ai-generate':
      await aiGenerate(msg.aiOptions)
      break
    case 'save-api-key':
      await figma.clientStorage.setAsync(API_KEY_STORAGE, msg.key)
      break
    case 'load-api-key': {
      const key = await figma.clientStorage.getAsync(API_KEY_STORAGE) || ''
      figma.ui.postMessage({ type: 'api-key-loaded', key } as SandboxMessage)
      break
    }
  }
}

async function fillText(category: TextCategory, options: import('./types').GeneratorOptions) {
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

  figma.ui.postMessage({ type: 'fill-complete', filled, skipped: textNodes.length - filled } as SandboxMessage)
}

async function fillImages(category: 'avatar' | 'image', options: import('./types').GeneratorOptions) {
  const imageNodes = findDirectImageNodes(figma.currentPage.selection)
  if (imageNodes.length === 0) {
    figma.ui.postMessage({ type: 'fill-error', message: 'No shape layers selected' } as SandboxMessage)
    return
  }

  let filled = 0
  for (const node of imageNodes) {
    try {
      const width = Math.max(50, Math.min(Math.round(node.width), 1000))
      const height = Math.max(50, Math.min(Math.round(node.height), 1000))

      const url = category === 'avatar'
        ? generateAvatarUrl(options)
        : generateImageUrl(options, width, height)

      await fillNodeWithImage(node, url)
      filled++
    } catch (e) {
      console.error(`Failed to fill image "${node.name}":`, e)
    }
  }

  figma.ui.postMessage({ type: 'fill-complete', filled, skipped: imageNodes.length - filled } as SandboxMessage)
}

async function aiGenerate(aiOptions: import('./types').AIOptions) {
  const apiKey = await figma.clientStorage.getAsync(API_KEY_STORAGE)
  if (!apiKey) {
    figma.ui.postMessage({ type: 'fill-error', message: 'No API key. Add your OpenAI key in Settings.' } as SandboxMessage)
    return
  }

  let textNodes = findDirectTextNodes(figma.currentPage.selection)
  if (textNodes.length === 0) {
    textNodes = findTextNodesDeep(figma.currentPage.selection)
  }
  if (textNodes.length === 0) {
    figma.ui.postMessage({ type: 'fill-error', message: 'No text layers selected' } as SandboxMessage)
    return
  }

  figma.ui.postMessage({ type: 'ai-loading', loading: true } as SandboxMessage)

  let filled = 0
  try {
    for (const node of textNodes) {
      const existingText = node.characters
      // Use text box width for character limit hint
      const maxLength = aiOptions.maxLength || Math.round(node.width / 5)

      const text = await generateAICopy(apiKey, { ...aiOptions, maxLength }, existingText)

      await loadFontsForNode(node)
      node.characters = text
      filled++
    }

    figma.ui.postMessage({ type: 'fill-complete', filled, skipped: textNodes.length - filled } as SandboxMessage)
  } catch (e: any) {
    figma.ui.postMessage({ type: 'fill-error', message: e.message || 'AI generation failed' } as SandboxMessage)
  } finally {
    figma.ui.postMessage({ type: 'ai-loading', loading: false } as SandboxMessage)
  }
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
    if (!category) { skipped++; continue }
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
