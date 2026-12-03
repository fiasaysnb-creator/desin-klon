import { useState, useCallback, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Copy, Check, ArrowLeft, Sparkles, ChevronDown, ChevronUp } from 'lucide-react'
import FormField from '../components/FormField'
import Layout from '../components/Layout'
import { copyToClipboard } from '../utils/clipboard'
import { describeReferenceImage } from '../utils/imageStyle'
import { ASSETS } from '../constants'

const MASTER_PROMPT_TEMPLATE = (data) => `
# STYLE CLONE — MASTER PROMPT AI DESIGN

## BRIEF COPYWRITING
${data.copywriting}

## REFERENSI DESAIN
${data.referenceStyle || 'Ikuti desain poster yang diberikan sebagai referensi visual'}
${data.referenceImageName ? `\n## GAMBAR REFERENSI\nLampirkan file "${data.referenceImageName}" bersama prompt ini agar AI melihat referensi aslinya.` : ''}

## TARGET OUTPUT
Buat desain poster dengan tingkat kemiripan visual yang sangat tinggi terhadap referensi. 
Gunakan copywriting di atas pada desain tersebut.

## INSTRUKSI DETAIL
- Ikuti tata letak (layout) persis seperti referensi
- Pertahankan palet warna, tipografi, dan hierarki visual
- Sesuaikan komposisi elemen: judul, body text, gambar, latar belakang
- Format: ${data.format || 'Square 1:1 (1080×1080px)'}
- Style: ${data.styleNotes || 'Sesuai referensi'}

## CATATAN DESAINER
${data.designerNotes || 'Pastikan teks terbaca jelas dan visual bersih, modern, dan profesional.'}
`.trim()

export default function StyleClonePage() {
  const [form, setForm] = useState({
    copywriting: '',
    referenceStyle: '',
    format: 'Square 1:1 (1080×1080px)',
    styleNotes: '',
    designerNotes: '',
  })
  const [prompt, setPrompt] = useState('')
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  const [showPrompt, setShowPrompt] = useState(false)
  const [loading, setLoading] = useState(false)
  const [referenceImage, setReferenceImage] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const previewUrlRef = useRef(null)

  useEffect(() => () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
  }, [])

  const formats = [
    'Square 1:1 (1080×1080px)',
    'Portrait 4:5 (1080×1350px)',
    'Story 9:16 (1080×1920px)',
    'Landscape 16:9 (1920×1080px)',
    'A4 Portrait',
  ]

  const handleGenerate = async (e) => {
    e.preventDefault()
    if (!form.copywriting.trim()) return
    setLoading(true)
    await new Promise(r => setTimeout(r, 1000))
    const generated = MASTER_PROMPT_TEMPLATE({ ...form, referenceImageName: referenceImage?.name })
    setPrompt(generated)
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

  const handleReferenceUpload = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setUploadError('Pilih file gambar (PNG, JPG, WEBP, atau SVG).')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('Ukuran gambar maksimal 10 MB.')
      return
    }

    setUploading(true)
    setUploadError('')

    try {
      const analysis = await describeReferenceImage(file)
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
      const url = URL.createObjectURL(file)
      previewUrlRef.current = url
      setReferenceImage({ name: file.name, url, ...analysis })
      setForm((current) => ({ ...current, referenceStyle: analysis.description }))
    } catch (error) {
      setUploadError(error.message || 'Gagal membaca gambar referensi.')
    } finally {
      setUploading(false)
    }
  }

  const handleRemoveReference = () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    previewUrlRef.current = null
    setReferenceImage(null)
    setForm((current) => ({ ...current, referenceStyle: '' }))
    setUploadError('')
  }

  return (
    <Layout>
      <div className="min-h-screen pt-28 pb-20 px-6">
        <div className="max-w-4xl mx-auto">
          {/* Back */}
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
            <Link to="/" className="inline-flex items-center gap-2 font-sans text-[13px] text-[#2b2b2bcc] hover:text-[#2b2b2b] transition-colors mb-8 uppercase tracking-wide">
              <ArrowLeft className="w-4 h-4" />
              Kembali
            </Link>
          </motion.div>

          {/* Header */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p className="font-sans text-[11px] font-medium tracking-[0.2em] text-[#2b2b2bcc] uppercase mb-3">
              (AI POSTER DESIGN PROMPT GENERATOR)
            </p>
            <h1 className="font-serif text-[30px] md:text-[38px] leading-[1.05] tracking-[-0.02em] text-[#2b2b2b] mb-3" style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}>
              Style Clone
            </h1>
            <p className="font-sans text-[14px] text-[#2b2b2bcc] leading-relaxed max-w-xl mb-8">
              Buat prompt AI yang mampu mengikuti desain poster referensi dengan tingkat kemiripan visual yang sangat tinggi.
            </p>
          </motion.div>

          {/* Supported AIs */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }} className="flex flex-wrap items-center gap-4 mb-8">
            <span className="font-sans text-[12px] text-[#2b2b2bcc] uppercase tracking-wide">Pastekan ke:</span>
            {[
              { label: 'ChatGPT', href: 'https://chatgpt.com', logo: ASSETS.chatGptLogo },
            ].map(ai => (
              <a key={ai.label} href={ai.href} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 border border-black/10 rounded-full px-4 py-2 hover:border-black/30 transition-all bg-white">
                <img src={ai.logo} alt={ai.label} className="h-4 w-auto object-contain" />
                <span className="font-sans text-[12px] text-[#2b2b2b]">{ai.label}</span>
              </a>
            ))}
          </motion.div>

          {/* Form */}
          <motion.form
            onSubmit={handleGenerate}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col gap-5 bg-white border border-black/10 rounded-[20px] p-6 md:p-8 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.06)]"
          >
            <FormField label="Copywriting *" hint="Masukkan teks/copy yang akan digunakan pada desain poster">
              <textarea
                value={form.copywriting}
                onChange={e => setForm(f => ({ ...f, copywriting: e.target.value }))}
                placeholder="Contoh: Promo Akhir Tahun! Diskon 50% untuk semua produk. Jangan lewatkan kesempatan emas ini..."
                rows={4}
                required
                className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] placeholder:text-black/30 focus:outline-none focus:ring-1 focus:ring-black/20 transition-all resize-none"
              />
            </FormField>

            <FormField label="Referensi Gaya Desain" hint="Deskripsikan gaya visual poster yang ingin ditiru (opsional)">
              <textarea
                value={form.referenceStyle}
                onChange={e => setForm(f => ({ ...f, referenceStyle: e.target.value }))}
                placeholder="Contoh: Minimalis dengan background hitam, tipografi besar bold di tengah, aksen gold..."
                rows={3}
                className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] placeholder:text-black/30 focus:outline-none focus:ring-1 focus:ring-black/20 transition-all resize-none"
              />
            </FormField>

            <div className="flex flex-col gap-3 rounded-[12px] border border-black/10 bg-[#f8f8f8] p-4">
              <label htmlFor="style-reference-upload" className="font-sans text-[12px] font-medium text-[#2b2b2b] uppercase tracking-wider">
                Unggah Referensi Visual
              </label>
              <input
                id="style-reference-upload"
                name="styleReference"
                type="file"
                accept="image/*"
                onChange={handleReferenceUpload}
                disabled={uploading}
                aria-describedby="style-reference-help"
                className="w-full text-[12px] text-[#2b2b2bcc] file:mr-4 file:cursor-pointer file:rounded-[10px] file:border-0 file:bg-[#2b2b2b] file:px-4 file:py-2 file:text-[12px] file:font-medium file:uppercase file:text-white hover:file:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2b2b2b] disabled:opacity-60"
              />
              <p id="style-reference-help" className="font-sans text-[12px] text-[#2b2b2bcc]">
                Gambar dianalisis di browser; deskripsi gaya otomatis mengisi kolom di atas. Maksimal 10 MB.
              </p>
              {uploading && <p role="status" className="font-sans text-[12px] text-[#2b2b2bcc]">Menganalisis gambar...</p>}
              {uploadError && <p role="alert" className="font-sans text-[12px] text-[#8a3b2e]">{uploadError}</p>}
              {referenceImage && (
                <div className="flex items-start gap-4 border-t border-black/10 pt-4">
                  <img
                    src={referenceImage.url}
                    alt={`Pratinjau referensi ${referenceImage.name}`}
                    className="h-20 w-20 rounded-[10px] object-cover border border-black/10"
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <p className="truncate font-sans text-[13px] font-medium text-[#2b2b2b]">{referenceImage.name}</p>
                    <p className="font-sans text-[11px] text-[#2b2b2bcc]">
                      {referenceImage.width}×{referenceImage.height} · {referenceImage.orientation} · {referenceImage.tone}
                    </p>
                    <div role="group" aria-label="Palet warna terdeteksi" className="flex flex-wrap gap-1.5">
                      {referenceImage.palette.map(color => (
                        <span
                          key={color}
                          title={color}
                          className="h-5 w-5 rounded-full border border-black/10"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveReference}
                      className="self-start font-sans text-[12px] uppercase tracking-wide text-[#2b2b2bcc] hover:text-[#2b2b2b]"
                    >
                      Hapus referensi
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField label="Format / Ukuran">
                <select
                  value={form.format}
                  onChange={e => setForm(f => ({ ...f, format: e.target.value }))}
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-black/20 transition-all appearance-none"
                >
                  {formats.map(fmt => <option key={fmt}>{fmt}</option>)}
                </select>
              </FormField>

              <FormField label="Catatan Style Tambahan">
                <input
                  value={form.styleNotes}
                  onChange={e => setForm(f => ({ ...f, styleNotes: e.target.value }))}
                  placeholder="Contoh: Gunakan warna merah dan putih"
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] placeholder:text-black/30 focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                />
              </FormField>
            </div>

            <FormField label="Catatan untuk Desainer AI">
              <textarea
                value={form.designerNotes}
                onChange={e => setForm(f => ({ ...f, designerNotes: e.target.value }))}
                placeholder="Instruksi tambahan untuk output AI..."
                rows={2}
                className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] placeholder:text-black/30 focus:outline-none focus:ring-1 focus:ring-black/20 transition-all resize-none"
              />
            </FormField>

            <button
              type="submit"
              disabled={loading || !form.copywriting.trim()}
              className="group flex items-center justify-center gap-3 bg-[#2b2b2b] text-white rounded-[12px] py-4 px-8 font-sans text-[14px] font-medium tracking-wide uppercase transition-all hover:bg-black hover:scale-[1.01] active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4 text-white/70" />
              )}
              Generate Master Prompt
            </button>
          </motion.form>

          {/* Result */}
          {prompt && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mt-8 bg-white border border-black/10 rounded-[20px] overflow-hidden shadow-[0_4px_24px_-8px_rgba(0,0,0,0.06)]"
            >
              <div className="flex items-center justify-between p-6 border-b border-black/5">
                <h3 className="font-sans text-[13px] font-medium text-[#2b2b2b] uppercase tracking-wide">
                  Hasil Master Prompt
                </h3>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowPrompt(!showPrompt)}
                    aria-expanded={showPrompt}
                    aria-controls="style-clone-prompt"
                    className="flex items-center gap-1 font-sans text-[12px] text-[#2b2b2bcc] hover:text-[#2b2b2b] transition-colors uppercase tracking-wide"
                  >
                    {showPrompt ? <><ChevronUp className="w-4 h-4" /> Sembunyikan</> : <><ChevronDown className="w-4 h-4" /> Tampilkan</>}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="flex items-center gap-2 bg-[#2b2b2b] text-white rounded-[10px] py-2 px-4 font-sans text-[12px] font-medium uppercase tracking-wide hover:bg-black transition-all"
                  >
                    {copied ? <><Check className="w-3.5 h-3.5" /> Tersalin!</> : <><Copy className="w-3.5 h-3.5" /> Copy Prompt</>}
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
                  id="style-clone-prompt"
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
