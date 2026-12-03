import { useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Copy, Check, ArrowLeft, Sparkles, ChevronDown, ChevronUp } from 'lucide-react'
import FormField from '../components/FormField'
import Layout from '../components/Layout'
import { copyToClipboard } from '../utils/clipboard'
import { ASSETS } from '../constants'

const CAROUSEL_PROMPT_TEMPLATE = (data) => `
# CAROUSEL STUDIO — MASTER PROMPT AI

## TOPIK CAROUSEL
${data.topic}

## COPYWRITING / BODY TEXT
${data.copywriting}

## SPESIFIKASI CAROUSEL
- Jumlah Slide: ${data.slideCount}
- Format: ${data.format}
- Target Audiens: ${data.audience || 'Umum'}
- Tone: ${data.tone}
- CTA Slide Terakhir: ${data.cta || 'Follow untuk konten lebih lanjut'}

## INSTRUKSI STRUKTUR VISUAL
Slide 1 - COVER: Judul menarik, visual yang eye-catching
Slide 2-${data.slideCount - 1} - CONTENT: Poin-poin utama dengan visual pendukung
Slide ${data.slideCount} - CTA: Call to action yang kuat

## OUTPUT YANG DIHARAPKAN
Buat prompt AI lengkap untuk menghasilkan ${data.slideCount} slide carousel Instagram yang:
- Konsisten dalam desain dan palet warna
- Masing-masing slide memiliki visual yang menarik
- Text terbaca jelas di smartphone
- Siap dipublikasikan tanpa editing tambahan

## CATATAN TAMBAHAN
${data.additionalNotes || 'Pastikan transisi antar slide mengalir secara visual dan storytelling.'}
`.trim()

export default function CarouselStudioPage() {
  const [form, setForm] = useState({
    topic: '',
    copywriting: '',
    slideCount: '5',
    format: 'Square 1:1 (1080×1080px)',
    audience: '',
    tone: 'Profesional & Informatif',
    cta: '',
    additionalNotes: '',
  })
  const [prompt, setPrompt] = useState('')
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  const [showPrompt, setShowPrompt] = useState(false)
  const [loading, setLoading] = useState(false)

  const tones = ['Profesional & Informatif', 'Inspiratif & Motivasi', 'Kasual & Fun', 'Edukatif', 'Promosi & Sales']
  const formats = ['Square 1:1 (1080×1080px)', 'Portrait 4:5 (1080×1350px)', 'Story 9:16']

  const handleGenerate = async (e) => {
    e.preventDefault()
    if (!form.topic.trim()) return
    setLoading(true)
    await new Promise(r => setTimeout(r, 1000))
    setPrompt(CAROUSEL_PROMPT_TEMPLATE({ ...form, slideCount: parseInt(form.slideCount) }))
    setShowPrompt(true)
    setLoading(false)
  }

  const handleCopy = useCallback(async () => {
    try {
      await copyToClipboard(prompt)
      setCopied(true)
      setCopyError(false)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
      setCopyError(true)
    }
  }, [prompt])

  return (
    <Layout>
      <div className="min-h-screen pt-28 pb-20 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
            <Link to="/" className="inline-flex items-center gap-2 font-sans text-[13px] text-[#2b2b2bcc] hover:text-[#2b2b2b] transition-colors mb-10 uppercase tracking-wide">
              <ArrowLeft className="w-4 h-4" />Kembali
            </Link>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p className="font-sans text-[11px] md:text-[13px] font-medium tracking-[0.2em] text-[#2b2b2bcc] uppercase mb-4">
              (AI INSTAGRAM CAROUSEL PROMPT GENERATOR)
            </p>
            <h1 className="font-serif text-[48px] md:text-[72px] leading-[0.9] tracking-[-0.04em] text-[#2b2b2b] mb-4" style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}>
              Carousel Studio
            </h1>
            <p className="font-sans text-[15px] text-[#2b2b2bcc] leading-relaxed max-w-xl mb-12">
              Ubah copywriting menjadi prompt carousel Instagram profesional dengan struktur visual yang rapi, menarik, dan siap dipublikasikan.
            </p>
          </motion.div>

          {/* Supported AIs */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }} className="flex flex-wrap items-center gap-4 mb-12">
            <span className="font-sans text-[12px] text-[#2b2b2bcc] uppercase tracking-wide">Pastekan ke:</span>
            <a
              href="https://chatgpt.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 border border-black/10 rounded-full px-4 py-2 hover:border-black/30 transition-all bg-white"
            >
              <img src={ASSETS.chatGptLogo} alt="ChatGPT" className="h-4 w-auto object-contain" />
              <span className="font-sans text-[12px] text-[#2b2b2b]">ChatGPT</span>
            </a>
          </motion.div>

          <motion.form
            onSubmit={handleGenerate}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col gap-6 bg-white border border-black/10 rounded-[20px] p-8 md:p-10 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.06)]"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField label="Topik Carousel *">
                <input
                  value={form.topic}
                  onChange={e => setForm(f => ({ ...f, topic: e.target.value }))}
                  placeholder="Contoh: 5 Tips Membangun Personal Branding"
                  required
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] placeholder:text-black/30 focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                />
              </FormField>
              <FormField label="Jumlah Slide">
                <select
                  value={form.slideCount}
                  onChange={e => setForm(f => ({ ...f, slideCount: e.target.value }))}
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                >
                  {['3','4','5','6','7','8','10'].map(n => <option key={n}>{n}</option>)}
                </select>
              </FormField>
            </div>

            <FormField label="Copywriting / Konten *" hint="Masukkan poin-poin utama atau body teks carousel">
              <textarea
                value={form.copywriting}
                onChange={e => setForm(f => ({ ...f, copywriting: e.target.value }))}
                placeholder="Poin 1: ...&#10;Poin 2: ...&#10;Poin 3: ..."
                rows={5}
                required
                className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] placeholder:text-black/30 focus:outline-none focus:ring-1 focus:ring-black/20 transition-all resize-none"
              />
            </FormField>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField label="Format">
                <select
                  value={form.format}
                  onChange={e => setForm(f => ({ ...f, format: e.target.value }))}
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                >
                  {formats.map(fmt => <option key={fmt}>{fmt}</option>)}
                </select>
              </FormField>
              <FormField label="Tone">
                <select
                  value={form.tone}
                  onChange={e => setForm(f => ({ ...f, tone: e.target.value }))}
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                >
                  {tones.map(t => <option key={t}>{t}</option>)}
                </select>
              </FormField>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField label="Target Audiens">
                <input
                  value={form.audience}
                  onChange={e => setForm(f => ({ ...f, audience: e.target.value }))}
                  placeholder="Contoh: Entrepreneur muda, 20-30 tahun"
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] placeholder:text-black/30 focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                />
              </FormField>
              <FormField label="CTA Slide Terakhir">
                <input
                  value={form.cta}
                  onChange={e => setForm(f => ({ ...f, cta: e.target.value }))}
                  placeholder="Contoh: Follow untuk konten harian"
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] placeholder:text-black/30 focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                />
              </FormField>
            </div>

            <FormField label="Catatan Tambahan">
              <textarea
                value={form.additionalNotes}
                onChange={e => setForm(f => ({ ...f, additionalNotes: e.target.value }))}
                placeholder="Instruksi visual atau desain tambahan..."
                rows={2}
                className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] placeholder:text-black/30 focus:outline-none focus:ring-1 focus:ring-black/20 transition-all resize-none"
              />
            </FormField>

            <button
              type="submit"
              disabled={loading || !form.topic.trim() || !form.copywriting.trim()}
              className="group flex items-center justify-center gap-3 bg-[#2b2b2b] text-white rounded-[12px] py-4 px-8 font-sans text-[14px] font-medium tracking-wide uppercase transition-all hover:bg-black hover:scale-[1.01] active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
            >
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Sparkles className="w-4 h-4 text-white/70" />}
              Generate Carousel Prompt
            </button>
          </motion.form>

          {prompt && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-8 bg-white border border-black/10 rounded-[20px] overflow-hidden">
              <div className="flex items-center justify-between p-6 border-b border-black/5">
                <h3 className="font-sans text-[13px] font-medium text-[#2b2b2b] uppercase tracking-wide">Hasil Prompt Carousel</h3>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowPrompt(!showPrompt)}
                    aria-expanded={showPrompt}
                    aria-controls="carousel-studio-prompt"
                    className="flex items-center gap-1 font-sans text-[12px] text-[#2b2b2bcc] hover:text-[#2b2b2b] transition-colors uppercase"
                  >
                    {showPrompt ? <><ChevronUp className="w-4 h-4" />Sembunyikan</> : <><ChevronDown className="w-4 h-4" />Tampilkan</>}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="flex items-center gap-2 bg-[#2b2b2b] text-white rounded-[10px] py-2 px-4 font-sans text-[12px] font-medium uppercase hover:bg-black transition-all"
                  >
                    {copied ? <><Check className="w-3.5 h-3.5" />Tersalin!</> : <><Copy className="w-3.5 h-3.5" />Copy Prompt</>}
                  </button>
                </div>
              </div>
              {copyError && (
                <p role="status" className="px-6 pt-4 font-sans text-[12px] text-[#8a3b2e]">
                  Clipboard tidak tersedia. Pilih dan salin prompt secara manual.
                </p>
              )}
              {showPrompt && (
                <pre
                  id="carousel-studio-prompt"
                  className="p-6 font-mono text-[13px] text-[#2b2b2b]/80 whitespace-pre-wrap leading-relaxed bg-[#f8f8f8] overflow-auto max-h-[500px]"
                >
                  {prompt}
                </pre>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </Layout>
  )
}
