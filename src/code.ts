import type { UIMessage, SandboxMessage, TextCategory, Preset, JsonDataRow } from './types'
import { generate, generateAvatarUrl, generateImageUrl } from './generators'
import { generateAICopy } from './generators/ai'
import { parseLayerTag } from './utils/parser'
import {
  findDirectTextNodes, findTextNodesDeep,
  findDirectImageNodes, findImageNodesDeep,
  loadFontsForNode, fillNodeWithImage,
} from './utils/text'

figma.showUI(__html__, { width: 300, height: 520, themeColors: true })

const API_KEY_STORAGE = 'seedr-openai-api-key'
const PRESETS_STORAGE = 'seedr-presets'
const BRAND_VOICE_STORAGE = 'seedr-brand-voice'

// ── Selection Change ──

function notifySelectionChange() {
  const selection = figma.currentPage.selection
  const directText = findDirectTextNodes(selection)
  const deepText = directText.length > 0 ? directText : findTextNodesDeep(selection)
  const textCount = deepText.length
  const directImages = findDirectImageNodes(selection)
  const imageCount = directImages.length > 0 ? directImages.length : findImageNodesDeep(selection).length

  let selectedText: string | undefined
  if (deepText[0]) selectedText = deepText[0].characters

  figma.ui.postMessage({
    type: 'selection-changed', textCount, imageCount, selectedText,
  } as SandboxMessage)
}

figma.on('selectionchange', notifySelectionChange)
notifySelectionChange()

// ── Message Handler ──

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
    case 'bulk-fill':
      await bulkFill(msg.category, msg.options)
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
    case 'save-preset': {
      const presets = (await figma.clientStorage.getAsync(PRESETS_STORAGE)) || []
      const idx = presets.findIndex((p: Preset) => p.id === msg.preset.id)
      if (idx >= 0) presets[idx] = msg.preset
      else presets.push(msg.preset)
      await figma.clientStorage.setAsync(PRESETS_STORAGE, presets)
      figma.ui.postMessage({ type: 'presets-loaded', presets } as SandboxMessage)
      break
    }
    case 'load-presets': {
      const presets = (await figma.clientStorage.getAsync(PRESETS_STORAGE)) || []
      figma.ui.postMessage({ type: 'presets-loaded', presets } as SandboxMessage)
      break
    }
    case 'delete-preset': {
      let presets = (await figma.clientStorage.getAsync(PRESETS_STORAGE)) || []
      presets = presets.filter((p: Preset) => p.id !== msg.id)
      await figma.clientStorage.setAsync(PRESETS_STORAGE, presets)
      figma.ui.postMessage({ type: 'presets-loaded', presets } as SandboxMessage)
      break
    }
    case 'apply-preset':
      await applyPreset(msg.preset)
      break
    case 'import-json':
      await importJson(msg.data)
      break
    case 'save-brand-voice':
      await figma.clientStorage.setAsync(BRAND_VOICE_STORAGE, msg.voice)
      break
    case 'load-brand-voice': {
      const voice = await figma.clientStorage.getAsync(BRAND_VOICE_STORAGE) || ''
      figma.ui.postMessage({ type: 'brand-voice-loaded', voice } as SandboxMessage)
      break
    }
  }
}

// ── Fill Functions ──

async function fillText(category: TextCategory, options: import('./types').GeneratorOptions) {
  let textNodes = findDirectTextNodes(figma.currentPage.selection)
  if (textNodes.length === 0) textNodes = findTextNodesDeep(figma.currentPage.selection)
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
    } catch (e) { console.error(`Fill fail "${node.name}":`, e) }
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
  let lastError = ''
  for (const node of imageNodes) {
    try {
      const width = Math.max(50, Math.min(Math.round(node.width), 1000))
      const height = Math.max(50, Math.min(Math.round(node.height), 1000))
      const url = category === 'avatar' ? generateAvatarUrl(options) : generateImageUrl(options, width, height)
      await fillNodeWithImage(node, url)
      filled++
    } catch (e: any) {
      lastError = (e && e.message) ? e.message : 'Image load failed'
      console.error(`Fill image fail "${node.name}":`, e)
    }
  }
  const skipped = imageNodes.length - filled
  if (filled === 0 && lastError) {
    figma.ui.postMessage({ type: 'fill-error', message: `Image fill failed: ${lastError}` } as SandboxMessage)
  } else {
    figma.ui.postMessage({ type: 'fill-complete', filled, skipped } as SandboxMessage)
  }
}

async function bulkFill(category: import('./types').Category, options: import('./types').GeneratorOptions) {
  // Bulk fill: recurse deep into all selected frames/groups
  if (category === 'avatar' || category === 'image') {
    // For images, we need to find shapes deep
    const allNodes = findImageNodesDeepFromSelection()
    if (allNodes.length === 0) {
      figma.ui.postMessage({ type: 'fill-error', message: 'No shape layers found' } as SandboxMessage)
      return
    }
    let filled = 0
    for (const node of allNodes) {
      try {
        const width = Math.max(50, Math.min(Math.round(node.width), 1000))
        const height = Math.max(50, Math.min(Math.round(node.height), 1000))
        const url = category === 'avatar' ? generateAvatarUrl(options) : generateImageUrl(options, width, height)
        await fillNodeWithImage(node, url)
        filled++
      } catch (e) { console.error(e) }
    }
    figma.ui.postMessage({ type: 'fill-complete', filled, skipped: allNodes.length - filled } as SandboxMessage)
  } else {
    const textNodes = findTextNodesDeep(figma.currentPage.selection)
    if (textNodes.length === 0) {
      figma.ui.postMessage({ type: 'fill-error', message: 'No text layers found' } as SandboxMessage)
      return
    }
    let filled = 0
    for (const node of textNodes) {
      try {
        await loadFontsForNode(node)
        node.characters = generate(category as TextCategory, options)
        filled++
      } catch (e) { console.error(e) }
    }
    figma.ui.postMessage({ type: 'fill-complete', filled, skipped: textNodes.length - filled } as SandboxMessage)
  }
}

function findImageNodesDeepFromSelection(): SceneNode[] {
  return findImageNodesDeep(figma.currentPage.selection)
}

async function aiGenerate(aiOptions: import('./types').AIOptions) {
  const apiKey = await figma.clientStorage.getAsync(API_KEY_STORAGE)
  if (!apiKey) {
    figma.ui.postMessage({ type: 'fill-error', message: 'No API key. Add your OpenAI key in Settings.' } as SandboxMessage)
    return
  }

  let textNodes = findDirectTextNodes(figma.currentPage.selection)
  if (textNodes.length === 0) textNodes = findTextNodesDeep(figma.currentPage.selection)
  if (textNodes.length === 0) {
    figma.ui.postMessage({ type: 'fill-error', message: 'No text layers selected' } as SandboxMessage)
    return
  }

  figma.ui.postMessage({ type: 'ai-loading', loading: true } as SandboxMessage)
  let filled = 0
  try {
    // If A/B variations requested and multiple layers selected
    if (aiOptions.variations && aiOptions.variations > 1 && textNodes.length > 1) {
      // Generate all variations in one API call
      const existingText = textNodes[0].characters
      const maxLength = aiOptions.maxLength || Math.round(textNodes[0].width / 5)
      const result = await generateAICopy(apiKey, { ...aiOptions, variations: textNodes.length, maxLength }, existingText)

      // Split by ||| separator
      const variations = result.split('|||').map((v: string) => v.trim()).filter(Boolean)

      for (let i = 0; i < textNodes.length; i++) {
        const text = variations[i] || variations[0]
        await loadFontsForNode(textNodes[i])
        textNodes[i].characters = text
        filled++
      }
    } else {
      for (const node of textNodes) {
        const existingText = node.characters
        const maxLength = aiOptions.maxLength || Math.round(node.width / 5)
        const text = await generateAICopy(apiKey, { ...aiOptions, maxLength }, existingText)
        await loadFontsForNode(node)
        node.characters = text
        filled++
      }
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

  let filled = 0, skipped = 0
  for (const node of textNodes) {
    const category = parseLayerTag(node.name)
    if (!category) { skipped++; continue }
    try {
      await loadFontsForNode(node)
      node.characters = generate(category, options)
      filled++
    } catch (e) { skipped++ }
  }
  figma.ui.postMessage({ type: 'fill-complete', filled, skipped } as SandboxMessage)
}

async function applyPreset(preset: Preset) {
  const textNodes = findTextNodesDeep(figma.currentPage.selection)
  if (textNodes.length === 0) {
    figma.ui.postMessage({ type: 'fill-error', message: 'No text layers selected' } as SandboxMessage)
    return
  }

  let filled = 0, skipped = 0
  for (const node of textNodes) {
    const mapping = preset.mappings.find((m) =>
      node.name.toLowerCase().includes(m.pattern.toLowerCase())
    )
    if (!mapping) { skipped++; continue }
    // Skip image categories in preset — presets only work for text nodes
    if (mapping.category === 'avatar' || mapping.category === 'image') { skipped++; continue }
    try {
      await loadFontsForNode(node)
      node.characters = generate(mapping.category as TextCategory, mapping.options)
      filled++
    } catch (e) { skipped++ }
  }
  figma.ui.postMessage({ type: 'fill-complete', filled, skipped } as SandboxMessage)
}

async function importJson(data: JsonDataRow[]) {
  const textNodes = findTextNodesDeep(figma.currentPage.selection)
  if (textNodes.length === 0) {
    figma.ui.postMessage({ type: 'fill-error', message: 'No text layers selected' } as SandboxMessage)
    return
  }

  if (data.length === 0) {
    figma.ui.postMessage({ type: 'fill-error', message: 'No data rows found' } as SandboxMessage)
    return
  }

  // Group text nodes by name to cycle through data rows
  // e.g. 3 nodes named "name" + 3 data rows → each gets a different row
  const nameCounters: Record<string, number> = {}

  let filled = 0, skipped = 0
  for (const node of textNodes) {
    const key = node.name
    const keyLower = key.toLowerCase()

    // Track how many times we've seen this name
    const counter = nameCounters[keyLower] || 0
    nameCounters[keyLower] = counter + 1

    // Cycle through data rows
    const row = data[counter % data.length]
    const value = row[key] !== undefined ? row[key] : row[keyLower]
    if (value === undefined || value === null) { skipped++; continue }
    try {
      await loadFontsForNode(node)
      node.characters = String(value)
      filled++
    } catch (e) { skipped++ }
  }
  figma.ui.postMessage({ type: 'fill-complete', filled, skipped } as SandboxMessage)
}
