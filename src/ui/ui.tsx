import { render } from 'preact'
import { useState, useEffect, useCallback, useRef } from 'preact/hooks'
import type { Category, GeneratorOptions, SandboxMessage, UIMessage, AICopyType, AITone, Preset } from '../types'

// ── Constants ──

const TEXT_CATS: { id: Category; icon: string; label: string }[] = [
  { id: 'name', icon: '👤', label: 'Name' }, { id: 'email', icon: '✉', label: 'Email' },
  { id: 'phone', icon: '📱', label: 'Phone' }, { id: 'date', icon: '📅', label: 'Date' },
  { id: 'price', icon: '💰', label: 'Price' },
]
const IMG_CATS: { id: Category; icon: string; label: string }[] = [
  { id: 'avatar', icon: '🧑', label: 'Avatar' }, { id: 'image', icon: '🖼', label: 'Image' },
]

const LOCALES = [
  { value: 'en', label: 'English' }, { value: 'vi', label: 'Tiếng Việt' }, { value: 'ja', label: '日本語' },
]
const PHONE_COUNTRIES = [
  { value: 'us', label: 'US' }, { value: 'vn', label: 'Vietnam' }, { value: 'jp', label: 'Japan' },
  { value: 'uk', label: 'UK' }, { value: 'kr', label: 'Korea' },
]
const DATE_FORMATS = [
  { value: 'iso', label: '2024-03-15' }, { value: 'us', label: '03/15/2024' },
  { value: 'eu', label: '15/03/2024' }, { value: 'long-en', label: 'Mar 15, 2024' },
  { value: 'long-vi', label: '15 tháng 03, 2024' },
]
const CURRENCIES = [
  { value: 'usd', label: 'USD ($)' }, { value: 'vnd', label: 'VND (₫)' },
  { value: 'eur', label: 'EUR (€)' }, { value: 'jpy', label: 'JPY (¥)' }, { value: 'krw', label: 'KRW (₩)' },
]
const AVATAR_STYLES = [
  { value: 'avataaars', label: 'Cartoon' }, { value: 'adventurer', label: 'Adventurer' },
  { value: 'big-smile', label: 'Big Smile' }, { value: 'lorelei', label: 'Lorelei' },
  { value: 'pixel-art', label: 'Pixel Art' }, { value: 'fun-emoji', label: 'Emoji' },
  { value: 'photo', label: 'Real Photo' }, { value: 'initials', label: 'Initials' },
]
const IMG_CATEGORIES = [
  { value: 'random', label: 'Random' }, { value: 'food', label: 'Food' }, { value: 'nature', label: 'Nature' },
  { value: 'travel', label: 'Travel' }, { value: 'technology', label: 'Tech' }, { value: 'business', label: 'Business' },
  { value: 'people', label: 'People' }, { value: 'animals', label: 'Animals' }, { value: 'city', label: 'City' },
]
const COPY_TYPES: { value: AICopyType; label: string }[] = [
  { value: 'headline', label: 'Headline' }, { value: 'tagline', label: 'Tagline' },
  { value: 'cta', label: 'CTA' }, { value: 'description', label: 'Desc' },
  { value: 'bio', label: 'Bio' }, { value: 'rewrite', label: 'Rewrite' },
  { value: 'shorten', label: 'Shorten' }, { value: 'translate', label: 'Translate' },
  { value: 'custom', label: 'Custom' },
]
const TONES: { value: AITone; label: string }[] = [
  { value: 'professional', label: 'Professional' }, { value: 'casual', label: 'Casual' },
  { value: 'playful', label: 'Playful' }, { value: 'luxury', label: 'Luxury' },
  { value: 'friendly', label: 'Friendly' }, { value: 'urgent', label: 'Urgent' },
]
const AI_LANGUAGES = [
  { value: 'en', label: 'English' }, { value: 'vi', label: 'Tiếng Việt' },
  { value: 'ja', label: '日本語' }, { value: 'ko', label: '한국어' },
  { value: 'zh', label: '中文' }, { value: 'fr', label: 'Français' },
  { value: 'de', label: 'Deutsch' }, { value: 'es', label: 'Español' },
  { value: 'pt', label: 'Português' }, { value: 'th', label: 'ภาษาไทย' },
]

const BUILTIN_PRESETS: Preset[] = [
  { id: 'user-profile', name: 'User Profile', mappings: [
    { pattern: 'name', category: 'name', options: { locale: 'en', gender: 'any' } },
    { pattern: 'email', category: 'email', options: {} },
    { pattern: 'phone', category: 'phone', options: { locale: 'us' } },
  ]},
  { id: 'ecommerce-card', name: 'E-commerce Card', mappings: [
    { pattern: 'name', category: 'name', options: { locale: 'en' } },
    { pattern: 'price', category: 'price', options: { currency: 'usd' } },
    { pattern: 'date', category: 'date', options: { format: 'long-en' } },
  ]},
]

type Tab = 'fill' | 'ai' | 'settings'

function postMsg(msg: UIMessage) { parent.postMessage({ pluginMessage: msg }, '*') }

function App() {
  const [tab, setTab] = useState<Tab>('fill')
  const [textCount, setTextCount] = useState(0)
  const [imageCount, setImageCount] = useState(0)
  const [selectedText, setSelectedText] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [showOptions, setShowOptions] = useState(false)

  // Fill options
  const [locale, setLocale] = useState('en')
  const [phoneCountry, setPhoneCountry] = useState('us')
  const [gender, setGender] = useState<'any' | 'male' | 'female'>('any')
  const [dateFormat, setDateFormat] = useState('iso')
  const [currency, setCurrency] = useState('usd')
  const [avatarStyle, setAvatarStyle] = useState('avataaars')
  const [imageCategory, setImageCategory] = useState('random')

  // AI options
  const [copyType, setCopyType] = useState<AICopyType>('headline')
  const [tone, setTone] = useState<AITone>('professional')
  const [aiLanguage, setAiLanguage] = useState('en')
  const [customPrompt, setCustomPrompt] = useState('')
  const [abVariations, setAbVariations] = useState(false)

  // Settings
  const [apiKey, setApiKey] = useState('')
  const [keyVisible, setKeyVisible] = useState(false)
  const [brandVoice, setBrandVoice] = useState('')

  // Presets
  const [presets, setPresets] = useState<Preset[]>([])

  useEffect(() => {
    postMsg({ type: 'load-api-key' } as UIMessage)
    postMsg({ type: 'load-presets' } as UIMessage)
    postMsg({ type: 'load-brand-voice' } as UIMessage)
  }, [])

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const msg = event.data.pluginMessage as SandboxMessage
      if (!msg) return
      switch (msg.type) {
        case 'selection-changed':
          setTextCount(msg.textCount); setImageCount(msg.imageCount)
          if (msg.selectedText !== undefined) setSelectedText(msg.selectedText)
          break
        case 'fill-complete':
          showToastMsg(`Filled ${msg.filled} layer${msg.filled !== 1 ? 's' : ''}${msg.skipped ? `, ${msg.skipped} skipped` : ''}`)
          break
        case 'fill-error': showToastMsg(msg.message); break
        case 'ai-loading': setAiLoading(msg.loading); break
        case 'api-key-loaded': setApiKey(msg.key); break
        case 'presets-loaded': setPresets(msg.presets); break
        case 'brand-voice-loaded': setBrandVoice(msg.voice); break
      }
    }
    window.addEventListener('message', handler)
    return () => window.removeEventListener('message', handler)
  }, [])

  const toastTimer = useRef<number>(0)
  const showToastMsg = useCallback((text: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current)
    setToast(text)
    toastTimer.current = window.setTimeout(() => setToast(null), 2500)
  }, [])

  const getOptions = useCallback((category: Category): GeneratorOptions => ({
    locale: category === 'phone' ? phoneCountry : locale,
    gender, format: dateFormat, currency, avatarStyle, imageCategory,
  }), [locale, phoneCountry, gender, dateFormat, currency, avatarStyle, imageCategory])

  const handleQuickFill = useCallback((cat: Category) => {
    postMsg({ type: 'fill-selection', category: cat, options: getOptions(cat) })
  }, [getOptions])

  const handleAutoFill = useCallback(() => {
    postMsg({ type: 'auto-fill', options: getOptions('name') })
  }, [getOptions])

  const handleAIGenerate = useCallback(() => {
    if (!apiKey) { showToastMsg('Add OpenAI key in Settings'); setTab('settings'); return }
    postMsg({
      type: 'ai-generate',
      aiOptions: {
        copyType, tone, language: aiLanguage, customPrompt,
        brandVoice: brandVoice || undefined,
        variations: abVariations ? 3 : undefined,
      },
    })
  }, [apiKey, copyType, tone, aiLanguage, customPrompt, brandVoice, abVariations])

  const handleSaveKey = useCallback(() => {
    postMsg({ type: 'save-api-key', key: apiKey }); showToastMsg('API key saved')
  }, [apiKey])

  const handleSaveBrandVoice = useCallback(() => {
    postMsg({ type: 'save-brand-voice', voice: brandVoice }); showToastMsg('Brand voice saved')
  }, [brandVoice])

  const handleJsonImport = useCallback(() => {
    const input = document.createElement('input')
    input.type = 'file'; input.accept = '.json,.csv'
    input.onchange = async () => {
      const file = input.files?.[0]; if (!file) return
      const text = await file.text()
      try {
        if (file.name.endsWith('.csv')) {
          postMsg({ type: 'import-json', data: parseCsv(text) })
        } else {
          const data = JSON.parse(text)
          postMsg({ type: 'import-json', data: Array.isArray(data) ? data : [data] })
        }
      } catch { showToastMsg('Failed to parse file') }
    }
    input.click()
  }, [])

  const handleApplyPreset = useCallback((p: Preset) => postMsg({ type: 'apply-preset', preset: p }), [])
  const handleDeletePreset = useCallback((id: string) => postMsg({ type: 'delete-preset', id }), [])

  const hasText = textCount > 0
  const hasImage = imageCount > 0

  return (
    <div>
      <div class="tabs">
        <button class={`tab ${tab === 'fill' ? 'active' : ''}`} onClick={() => setTab('fill')}>Fill</button>
        <button class={`tab ${tab === 'ai' ? 'active' : ''}`} onClick={() => setTab('ai')}>AI Copy</button>
        <button class={`tab ${tab === 'settings' ? 'active' : ''}`} onClick={() => setTab('settings')}>Settings</button>
      </div>

      <div class="container">
        {/* ── Fill Tab ── */}
        {tab === 'fill' && (
          <>
            <div class="section">
              <div class="section-title">Text Fill</div>
              <div class="quick-fill">
                {TEXT_CATS.map((c) => (
                  <button class="quick-btn" disabled={!hasText} onClick={() => handleQuickFill(c.id)} title={c.label}>
                    <span class="quick-btn-icon">{c.icon}</span>{c.label}
                  </button>
                ))}
              </div>
            </div>
            <div class="section">
              <div class="section-title">Image Fill</div>
              <div class="quick-fill quick-fill-2">
                {IMG_CATS.map((c) => (
                  <button class="quick-btn" disabled={!hasImage} onClick={() => handleQuickFill(c.id)} title={c.label}>
                    <span class="quick-btn-icon">{c.icon}</span>{c.label}
                  </button>
                ))}
              </div>
            </div>
            <div class="section">
              <div class="options-toggle" onClick={() => setShowOptions(!showOptions)}>
                <span class="options-toggle-label">Options</span>
                <span class={`options-toggle-arrow ${showOptions ? 'open' : ''}`}>▼</span>
              </div>
              {showOptions && (
                <div class="options">
                  <div class="option-row"><span class="option-label">Name</span>
                    <select class="option-select" value={locale} onChange={(e) => setLocale((e.target as HTMLSelectElement).value)}>
                      {LOCALES.map((l) => <option value={l.value}>{l.label}</option>)}</select></div>
                  <div class="option-row"><span class="option-label">Gender</span>
                    <select class="option-select" value={gender} onChange={(e) => setGender((e.target as HTMLSelectElement).value as any)}>
                      <option value="any">Any</option><option value="male">Male</option><option value="female">Female</option></select></div>
                  <div class="option-row"><span class="option-label">Phone</span>
                    <select class="option-select" value={phoneCountry} onChange={(e) => setPhoneCountry((e.target as HTMLSelectElement).value)}>
                      {PHONE_COUNTRIES.map((c) => <option value={c.value}>{c.label}</option>)}</select></div>
                  <div class="option-row"><span class="option-label">Date</span>
                    <select class="option-select" value={dateFormat} onChange={(e) => setDateFormat((e.target as HTMLSelectElement).value)}>
                      {DATE_FORMATS.map((f) => <option value={f.value}>{f.label}</option>)}</select></div>
                  <div class="option-row"><span class="option-label">Currency</span>
                    <select class="option-select" value={currency} onChange={(e) => setCurrency((e.target as HTMLSelectElement).value)}>
                      {CURRENCIES.map((c) => <option value={c.value}>{c.label}</option>)}</select></div>
                  <div class="divider" />
                  <div class="option-row"><span class="option-label">Avatar</span>
                    <select class="option-select" value={avatarStyle} onChange={(e) => setAvatarStyle((e.target as HTMLSelectElement).value)}>
                      {AVATAR_STYLES.map((s) => <option value={s.value}>{s.label}</option>)}</select></div>
                  <div class="option-row"><span class="option-label">Image</span>
                    <select class="option-select" value={imageCategory} onChange={(e) => setImageCategory((e.target as HTMLSelectElement).value)}>
                      {IMG_CATEGORIES.map((c) => <option value={c.value}>{c.label}</option>)}</select></div>
                </div>
              )}
            </div>
            <div class="divider" />
            <div class="section">
              <div class="section-title">Auto Fill & Import</div>
              <div class="auto-fill-hint">
                Fill by layer name: <span class="tag">#name</span> <span class="tag">#email</span> <span class="tag">#phone</span> <span class="tag">#date</span> <span class="tag">#price</span>
              </div>
              <div class="btn-row">
                <button class="btn btn-secondary flex-1" disabled={!hasText} onClick={handleAutoFill}>Auto Fill</button>
                <button class="btn btn-secondary flex-1" onClick={handleJsonImport}>Import JSON/CSV</button>
              </div>
            </div>
            <div class="section">
              <div class="section-title">Presets</div>
              <div class="preset-list">
                {[...BUILTIN_PRESETS, ...presets].map((p) => (
                  <div class="preset-item" key={p.id}>
                    <button class="preset-btn" disabled={!hasText} onClick={() => handleApplyPreset(p)}>{p.name}</button>
                    {!BUILTIN_PRESETS.find((b) => b.id === p.id) && (
                      <button class="preset-delete" onClick={() => handleDeletePreset(p.id)} title="Delete">x</button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* ── AI Copy Tab ── */}
        {tab === 'ai' && (
          <>
            <div class="section">
              <div class="section-title">Copy Type</div>
              <div class="quick-fill quick-fill-3">
                {COPY_TYPES.map((ct) => (
                  <button class={`quick-btn ${copyType === ct.value ? 'active' : ''}`} onClick={() => setCopyType(ct.value)}>{ct.label}</button>
                ))}
              </div>
            </div>
            <div class="section">
              <div class="option-row"><span class="option-label">Tone</span>
                <select class="option-select" value={tone} onChange={(e) => setTone((e.target as HTMLSelectElement).value as AITone)}>
                  {TONES.map((t) => <option value={t.value}>{t.label}</option>)}</select></div>
              <div class="option-row"><span class="option-label">Language</span>
                <select class="option-select" value={aiLanguage} onChange={(e) => setAiLanguage((e.target as HTMLSelectElement).value)}>
                  {AI_LANGUAGES.map((l) => <option value={l.value}>{l.label}</option>)}</select></div>
            </div>

            {copyType === 'custom' && (
              <div class="section">
                <textarea class="text-input" placeholder="Describe what copy you need..." value={customPrompt}
                  onInput={(e) => setCustomPrompt((e.target as HTMLTextAreaElement).value)} rows={3} />
              </div>
            )}

            {(copyType === 'rewrite' || copyType === 'shorten' || copyType === 'translate') && selectedText && (
              <div class="section">
                <div class="section-title">Current Text</div>
                <div class="text-preview">{selectedText.slice(0, 200)}{selectedText.length > 200 ? '...' : ''}</div>
              </div>
            )}

            {/* A/B Variations toggle */}
            <div class="section">
              <label class="checkbox-row">
                <input type="checkbox" checked={abVariations} onChange={(e) => setAbVariations((e.target as HTMLInputElement).checked)} />
                <span>A/B Variations (fill multiple layers with different versions)</span>
              </label>
            </div>

            <button class="btn btn-primary" disabled={!hasText || aiLoading} onClick={handleAIGenerate}>
              {aiLoading ? 'Generating...' : 'Generate & Apply'}
            </button>

            {!apiKey && (
              <div class="hint-box">No API key. Go to <button class="link-btn" onClick={() => setTab('settings')}>Settings</button> to add your OpenAI key.</div>
            )}
          </>
        )}

        {/* ── Settings Tab ── */}
        {tab === 'settings' && (
          <>
            <div class="section">
              <div class="section-title">OpenAI API Key</div>
              <div class="key-input-row">
                <input class="text-input-single" type={keyVisible ? 'text' : 'password'} placeholder="sk-..."
                  value={apiKey} onInput={(e) => setApiKey((e.target as HTMLInputElement).value)} />
                <button class="btn-icon" onClick={() => setKeyVisible(!keyVisible)}>{keyVisible ? '🙈' : '👁'}</button>
              </div>
              <button class="btn btn-primary" onClick={handleSaveKey}>Save Key</button>
              <div class="auto-fill-hint">Key stored locally. Uses gpt-4o-mini.</div>
            </div>

            <div class="divider" />

            <div class="section">
              <div class="section-title">Brand Voice</div>
              <textarea class="text-input" placeholder="Describe your brand's tone and style. E.g.: 'We are a modern fintech startup. Our voice is clear, confident, and approachable. Avoid jargon.'"
                value={brandVoice} onInput={(e) => setBrandVoice((e.target as HTMLTextAreaElement).value)} rows={4} />
              <button class="btn btn-secondary" onClick={handleSaveBrandVoice}>Save Brand Voice</button>
              <div class="auto-fill-hint">Brand voice is automatically included in all AI copy generation.</div>
            </div>
          </>
        )}
      </div>

      <div class="status-bar">
        {(hasText || hasImage)
          ? [hasText ? `${textCount} text` : '', hasImage ? `${imageCount} shape` : ''].filter(Boolean).join(', ') + ' selected'
          : 'Select layers to fill'}
      </div>
      {toast && <div class="toast success">{toast}</div>}
    </div>
  )
}

// CSV parser that handles quoted fields with commas
function parseCsvLine(line: string): string[] {
  const fields: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          current += '"'; i++ // escaped quote
        } else {
          inQuotes = false
        }
      } else {
        current += ch
      }
    } else {
      if (ch === '"') {
        inQuotes = true
      } else if (ch === ',') {
        fields.push(current.trim())
        current = ''
      } else {
        current += ch
      }
    }
  }
  fields.push(current.trim())
  return fields
}

function parseCsv(text: string): Record<string, string>[] {
  const lines = text.trim().split('\n').map((l) => l.replace(/\r$/, ''))
  if (lines.length < 2) return []
  const headers = parseCsvLine(lines[0])
  return lines.slice(1).filter((l) => l.trim()).map((line) => {
    const values = parseCsvLine(line)
    const row: Record<string, string> = {}
    headers.forEach((h, i) => { row[h] = values[i] || '' })
    return row
  })
}

render(<App />, document.getElementById('app')!)
