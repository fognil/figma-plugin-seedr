import { render } from 'preact'
import { useState, useEffect, useCallback, useRef } from 'preact/hooks'
import type { Category, GeneratorOptions, SandboxMessage, UIMessage, AICopyType, AITone, Preset } from '../types'
import { IconUser, IconMail, IconPhone, IconCalendar, IconDollar, IconAvatar, IconImage, IconChevron, IconSparkle, IconUpload, IconEye, IconEyeOff } from './icons'

// ── Data ──

const TEXT_CATS = [
  { id: 'name' as Category, icon: IconUser, label: 'Name' },
  { id: 'email' as Category, icon: IconMail, label: 'Email' },
  { id: 'phone' as Category, icon: IconPhone, label: 'Phone' },
  { id: 'date' as Category, icon: IconCalendar, label: 'Date' },
  { id: 'price' as Category, icon: IconDollar, label: 'Price' },
]

const IMG_CATS = [
  { id: 'avatar' as Category, icon: IconAvatar, label: 'Avatar' },
  { id: 'image' as Category, icon: IconImage, label: 'Image' },
]

const LOCALES = [{ v: 'en', l: 'English' }, { v: 'vi', l: 'Tiếng Việt' }, { v: 'ja', l: '日本語' }]
const PHONE_C = [{ v: 'us', l: 'US' }, { v: 'vn', l: 'Vietnam' }, { v: 'jp', l: 'Japan' }, { v: 'uk', l: 'UK' }, { v: 'kr', l: 'Korea' }]
const DATE_F = [{ v: 'iso', l: '2024-03-15' }, { v: 'us', l: '03/15/2024' }, { v: 'eu', l: '15/03/2024' }, { v: 'long-en', l: 'Mar 15, 2024' }, { v: 'long-vi', l: '15 tháng 03, 2024' }]
const CURR = [{ v: 'usd', l: 'USD ($)' }, { v: 'vnd', l: 'VND (₫)' }, { v: 'eur', l: 'EUR (€)' }, { v: 'jpy', l: 'JPY (¥)' }, { v: 'krw', l: 'KRW (₩)' }]
const AVA_S = [{ v: 'avataaars', l: 'Cartoon' }, { v: 'adventurer', l: 'Adventurer' }, { v: 'big-smile', l: 'Big Smile' }, { v: 'lorelei', l: 'Lorelei' }, { v: 'pixel-art', l: 'Pixel Art' }, { v: 'fun-emoji', l: 'Emoji' }, { v: 'photo', l: 'Real Photo' }, { v: 'initials', l: 'Initials' }]
const IMG_C = [{ v: 'random', l: 'Random' }, { v: 'food', l: 'Food' }, { v: 'nature', l: 'Nature' }, { v: 'travel', l: 'Travel' }, { v: 'technology', l: 'Tech' }, { v: 'business', l: 'Business' }, { v: 'people', l: 'People' }, { v: 'animals', l: 'Animals' }, { v: 'city', l: 'City' }]
const COPY_T: { v: AICopyType; l: string }[] = [{ v: 'headline', l: 'Headline' }, { v: 'tagline', l: 'Tagline' }, { v: 'cta', l: 'CTA' }, { v: 'description', l: 'Desc' }, { v: 'bio', l: 'Bio' }, { v: 'rewrite', l: 'Rewrite' }, { v: 'shorten', l: 'Shorten' }, { v: 'translate', l: 'Translate' }, { v: 'custom', l: 'Custom' }]
const TONE_O: { v: AITone; l: string }[] = [{ v: 'professional', l: 'Professional' }, { v: 'casual', l: 'Casual' }, { v: 'playful', l: 'Playful' }, { v: 'luxury', l: 'Luxury' }, { v: 'friendly', l: 'Friendly' }, { v: 'urgent', l: 'Urgent' }]
const AI_LANG = [{ v: 'en', l: 'English' }, { v: 'vi', l: 'Tiếng Việt' }, { v: 'ja', l: '日本語' }, { v: 'ko', l: '한국어' }, { v: 'zh', l: '中文' }, { v: 'fr', l: 'Français' }, { v: 'de', l: 'Deutsch' }, { v: 'es', l: 'Español' }, { v: 'pt', l: 'Português' }, { v: 'th', l: 'ภาษาไทย' }]

const BUILTIN_PRESETS: Preset[] = [
  { id: 'user-profile', name: 'User Profile', mappings: [
    { pattern: 'name', category: 'name', options: { locale: 'en', gender: 'any' } },
    { pattern: 'email', category: 'email', options: {} },
    { pattern: 'phone', category: 'phone', options: { locale: 'us' } },
  ]},
  { id: 'ecommerce', name: 'E-commerce Card', mappings: [
    { pattern: 'name', category: 'name', options: { locale: 'en' } },
    { pattern: 'price', category: 'price', options: { currency: 'usd' } },
    { pattern: 'date', category: 'date', options: { format: 'long-en' } },
  ]},
]

type Tab = 'fill' | 'ai' | 'settings'
function post(msg: UIMessage) { parent.postMessage({ pluginMessage: msg }, '*') }

// ── Select helper ──
function Sel({ value, onChange, items }: { value: string; onChange: (v: string) => void; items: { v: string; l: string }[] }) {
  return (
    <select class="field-select" value={value} onChange={(e) => onChange((e.target as HTMLSelectElement).value)}>
      {items.map((i) => <option key={i.v} value={i.v}>{i.l}</option>)}
    </select>
  )
}

// ── App ──

function App() {
  const [tab, setTab] = useState<Tab>('fill')
  const [textCount, setTextCount] = useState(0)
  const [imageCount, setImageCount] = useState(0)
  const [selectedText, setSelectedText] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [showOpts, setShowOpts] = useState(false)

  const [locale, setLocale] = useState('en')
  const [phoneC, setPhoneC] = useState('us')
  const [gender, setGender] = useState('any')
  const [dateF, setDateF] = useState('iso')
  const [currency, setCurrency] = useState('usd')
  const [avaStyle, setAvaStyle] = useState('avataaars')
  const [imgCat, setImgCat] = useState('random')

  const [copyType, setCopyType] = useState<AICopyType>('headline')
  const [tone, setTone] = useState<AITone>('professional')
  const [aiLang, setAiLang] = useState('en')
  const [customPrompt, setCustomPrompt] = useState('')
  const [abVar, setAbVar] = useState(false)

  const [apiKey, setApiKey] = useState('')
  const [keyVis, setKeyVis] = useState(false)
  const [brandVoice, setBrandVoice] = useState('')
  const [presets, setPresets] = useState<Preset[]>([])

  useEffect(() => {
    post({ type: 'load-api-key' } as UIMessage)
    post({ type: 'load-presets' } as UIMessage)
    post({ type: 'load-brand-voice' } as UIMessage)
  }, [])

  useEffect(() => {
    const h = (e: MessageEvent) => {
      const m = e.data.pluginMessage as SandboxMessage
      if (!m) return
      switch (m.type) {
        case 'selection-changed': setTextCount(m.textCount); setImageCount(m.imageCount); if (m.selectedText !== undefined) setSelectedText(m.selectedText); break
        case 'fill-complete': notify(`Filled ${m.filled} layer${m.filled !== 1 ? 's' : ''}${m.skipped ? ` · ${m.skipped} skipped` : ''}`); break
        case 'fill-error': notify(m.message); break
        case 'ai-loading': setAiLoading(m.loading); break
        case 'api-key-loaded': setApiKey(m.key); break
        case 'presets-loaded': setPresets(m.presets); break
        case 'brand-voice-loaded': setBrandVoice(m.voice); break
      }
    }
    window.addEventListener('message', h)
    return () => window.removeEventListener('message', h)
  }, [])

  const timer = useRef<number>(0)
  const notify = useCallback((t: string) => {
    if (timer.current) clearTimeout(timer.current)
    setToast(t); timer.current = window.setTimeout(() => setToast(null), 2500)
  }, [])

  const opts = useCallback((cat: Category): GeneratorOptions => ({
    locale: cat === 'phone' ? phoneC : locale,
    gender: gender as any, format: dateF, currency, avatarStyle: avaStyle, imageCategory: imgCat,
  }), [locale, phoneC, gender, dateF, currency, avaStyle, imgCat])

  const fill = useCallback((c: Category) => post({ type: 'fill-selection', category: c, options: opts(c) }), [opts])
  const autoFill = useCallback(() => post({ type: 'auto-fill', options: opts('name') }), [opts])

  const aiGen = useCallback(() => {
    if (!apiKey) { notify('Add OpenAI key in Settings'); setTab('settings'); return }
    post({ type: 'ai-generate', aiOptions: { copyType, tone, language: aiLang, customPrompt, brandVoice: brandVoice || undefined, variations: abVar ? 3 : undefined } })
  }, [apiKey, copyType, tone, aiLang, customPrompt, brandVoice, abVar])

  const saveKey = useCallback(() => { post({ type: 'save-api-key', key: apiKey }); notify('API key saved') }, [apiKey])
  const saveBrand = useCallback(() => { post({ type: 'save-brand-voice', voice: brandVoice }); notify('Brand voice saved') }, [brandVoice])

  const importFile = useCallback(() => {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,.csv'
    inp.onchange = async () => {
      const f = inp.files?.[0]; if (!f) return
      const t = await f.text()
      try {
        if (f.name.endsWith('.csv')) post({ type: 'import-json', data: parseCsv(t) })
        else { const d = JSON.parse(t); post({ type: 'import-json', data: Array.isArray(d) ? d : [d] }) }
      } catch { notify('Failed to parse file') }
    }
    inp.click()
  }, [])

  const hasT = textCount > 0, hasI = imageCount > 0

  return (
    <>
      <div class="tabs">
        {(['fill', 'ai', 'settings'] as Tab[]).map((t) => (
          <button key={t} class={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t === 'fill' ? 'Fill' : t === 'ai' ? 'AI Copy' : 'Settings'}
          </button>
        ))}
      </div>

      <div class="scroll-area">
        <div class="container">

          {/* ═══ FILL ═══ */}
          {tab === 'fill' && <>
            <div class="section">
              <div class="section-label">Text</div>
              <div class="fill-grid fill-grid-5">
                {TEXT_CATS.map((c) => (
                  <button key={c.id} class="fill-btn" disabled={!hasT} onClick={() => fill(c.id)}>
                    <c.icon />{c.label}
                  </button>
                ))}
              </div>
            </div>

            <div class="section">
              <div class="section-label">Image</div>
              <div class="fill-grid fill-grid-2">
                {IMG_CATS.map((c) => (
                  <button key={c.id} class="fill-btn" disabled={!hasI} onClick={() => fill(c.id)}>
                    <c.icon />{c.label}
                  </button>
                ))}
              </div>
            </div>

            <div class="section">
              <div class="options-header" onClick={() => setShowOpts(!showOpts)}>
                <span class="options-header-text">Options</span>
                <IconChevron open={showOpts} />
              </div>
              {showOpts && <div class="options-body">
                <div class="field"><span class="field-label">Name</span><Sel value={locale} onChange={setLocale} items={LOCALES} /></div>
                <div class="field"><span class="field-label">Gender</span><Sel value={gender} onChange={setGender} items={[{ v: 'any', l: 'Any' }, { v: 'male', l: 'Male' }, { v: 'female', l: 'Female' }]} /></div>
                <div class="field"><span class="field-label">Phone</span><Sel value={phoneC} onChange={setPhoneC} items={PHONE_C} /></div>
                <div class="field"><span class="field-label">Date</span><Sel value={dateF} onChange={setDateF} items={DATE_F} /></div>
                <div class="field"><span class="field-label">Currency</span><Sel value={currency} onChange={setCurrency} items={CURR} /></div>
                <div class="divider" />
                <div class="field"><span class="field-label">Avatar</span><Sel value={avaStyle} onChange={setAvaStyle} items={AVA_S} /></div>
                <div class="field"><span class="field-label">Image</span><Sel value={imgCat} onChange={setImgCat} items={IMG_C} /></div>
              </div>}
            </div>

            <div class="divider" />

            <div class="section">
              <div class="section-label">Auto Fill & Import</div>
              <div class="tags-row">
                {['#name', '#email', '#phone', '#date', '#price'].map((t) => <span key={t} class="code-tag">{t}</span>)}
              </div>
              <div class="btn-row">
                <button class="btn btn-secondary" disabled={!hasT} onClick={autoFill}>Auto Fill</button>
                <button class="btn btn-secondary" onClick={importFile}><IconUpload />Import</button>
              </div>
            </div>

            <div class="section">
              <div class="section-label">Presets</div>
              <div class="preset-list">
                {[...BUILTIN_PRESETS, ...presets].map((p) => (
                  <div class="preset-row" key={p.id}>
                    <button class="preset-btn" disabled={!hasT} onClick={() => post({ type: 'apply-preset', preset: p })}>{p.name}</button>
                    {!BUILTIN_PRESETS.find((b) => b.id === p.id) && (
                      <button class="preset-del" onClick={() => post({ type: 'delete-preset', id: p.id })}>x</button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>}

          {/* ═══ AI COPY ═══ */}
          {tab === 'ai' && <>
            <div class="section">
              <div class="section-label">Type</div>
              <div class="fill-grid fill-grid-3">
                {COPY_T.map((c) => (
                  <button key={c.v} class={`fill-btn ${copyType === c.v ? 'selected' : ''}`} onClick={() => setCopyType(c.v)}>{c.l}</button>
                ))}
              </div>
            </div>

            <div class="section">
              <div class="field"><span class="field-label">Tone</span><Sel value={tone} onChange={(v) => setTone(v as AITone)} items={TONE_O} /></div>
              <div class="field"><span class="field-label">Language</span><Sel value={aiLang} onChange={setAiLang} items={AI_LANG} /></div>
            </div>

            {copyType === 'custom' && <div class="section">
              <textarea class="field-textarea" placeholder="Describe what copy you need..." value={customPrompt}
                onInput={(e) => setCustomPrompt((e.target as HTMLTextAreaElement).value)} rows={3} />
            </div>}

            {(copyType === 'rewrite' || copyType === 'shorten' || copyType === 'translate') && selectedText && <div class="section">
              <div class="section-label">Current text</div>
              <div class="text-preview">{selectedText.slice(0, 200)}{selectedText.length > 200 ? '...' : ''}</div>
            </div>}

            <label class="check-label">
              <input type="checkbox" checked={abVar} onChange={(e) => setAbVar((e.target as HTMLInputElement).checked)} />
              A/B Variations — different copy for each layer
            </label>

            <button class="btn btn-primary" disabled={!hasT || aiLoading} onClick={aiGen}>
              {aiLoading ? <><span class="spinner" /> Generating...</> : <><IconSparkle /> Generate & Apply</>}
            </button>

            {!apiKey && <div class="alert alert-warning">
              No API key configured. <button class="link-btn" onClick={() => setTab('settings')}>Add key</button>
            </div>}
          </>}

          {/* ═══ SETTINGS ═══ */}
          {tab === 'settings' && <>
            <div class="section">
              <div class="section-label">OpenAI API Key</div>
              <div class="field">
                <input class="field-input" type={keyVis ? 'text' : 'password'} placeholder="sk-..."
                  value={apiKey} onInput={(e) => setApiKey((e.target as HTMLInputElement).value)} />
                <button class="icon-btn" onClick={() => setKeyVis(!keyVis)}>
                  {keyVis ? <IconEyeOff /> : <IconEye />}
                </button>
              </div>
              <button class="btn btn-primary" onClick={saveKey}>Save Key</button>
              <p class="hint">Stored locally in Figma. Only sent to OpenAI API. Model: gpt-4o-mini.</p>
            </div>

            <div class="divider" />

            <div class="section">
              <div class="section-label">Brand Voice</div>
              <textarea class="field-textarea" rows={4} placeholder="Describe your brand tone. E.g.: 'Modern fintech, clear and confident. Avoid jargon.'"
                value={brandVoice} onInput={(e) => setBrandVoice((e.target as HTMLTextAreaElement).value)} />
              <button class="btn btn-secondary" onClick={saveBrand}>Save Brand Voice</button>
              <p class="hint">Automatically applied to all AI-generated copy.</p>
            </div>
          </>}

        </div>
      </div>

      <div class="status-bar">
        {(hasT || hasI)
          ? [hasT ? `${textCount} text` : '', hasI ? `${imageCount} shape` : ''].filter(Boolean).join(' · ') + ' selected'
          : 'Select layers to get started'}
      </div>

      {toast && <div class="toast">{toast}</div>}
    </>
  )
}

function parseCsvLine(line: string): string[] {
  const fields: string[] = []; let cur = '', inQ = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (inQ) { if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++ } else inQ = false } else cur += c }
    else { if (c === '"') inQ = true; else if (c === ',') { fields.push(cur.trim()); cur = '' } else cur += c }
  }
  fields.push(cur.trim()); return fields
}

function parseCsv(text: string): Record<string, string>[] {
  const lines = text.trim().split('\n').map((l) => l.replace(/\r$/, ''))
  if (lines.length < 2) return []
  const h = parseCsvLine(lines[0])
  return lines.slice(1).filter((l) => l.trim()).map((line) => {
    const v = parseCsvLine(line); const row: Record<string, string> = {}
    h.forEach((k, i) => { row[k] = v[i] || '' }); return row
  })
}

render(<App />, document.getElementById('app')!)
