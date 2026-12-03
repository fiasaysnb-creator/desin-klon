import { useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Copy, Check, ArrowLeft, Sparkles, ChevronDown, ChevronUp } from 'lucide-react'
import FormField from '../components/FormField'
import Layout from '../components/Layout'
import { copyToClipboard } from '../utils/clipboard'
import { ASSETS } from '../constants'

const POSE_PROMPT_TEMPLATE = (data) => `
# POSE SYNC — UNIVERSAL POSE REPLICATION SYSTEM

## DESKRIPSI SUBJEK TARGET
${data.subjectDescription}
- Jenis Subjek: ${data.subjectType === 'multi' ? 'Multi subject (2+ orang)' : 'Single subject (1 orang)'}

## POSE REFERENSI
${data.poseDescription}

## SPESIFIKASI OUTPUT
- Background: ${data.background}
- Pakaian Subjek: ${data.clothing || 'Pertahankan pakaian asli subjek'}
- Preservasi Identitas: Ya — jangan ubah wajah, rambut, atau fisik subjek
- Format: ${data.format}
- Kualitas: Ultra-high detail, photorealistic

## INSTRUKSI REPLIKASI POSE
Lakukan replikasi pose secara presisi joint-by-joint:
- Kepala: Sudut dan arah sesuai referensi
- Bahu & lengan: Posisi identik dengan referensi
- Torso: Rotasi dan tilt sesuai referensi
- Pinggul & kaki: Distribusi berat dan posisi sesuai referensi
- Tangan & jari: Pose detail sesuai referensi

## CATATAN PENTING
- JANGAN ubah identitas subjek target
- JANGAN ubah pakaian/kostum subjek target
- PERTAHANKAN proporsi alami tubuh subjek
- Background: ${data.background === 'Transparan' ? 'Transparan/background dihapus' : data.background}
${data.subjectType === 'multi' ? '- Untuk multi subject, pertahankan posisi relatif, urutan, dan jarak antar subjek sesuai referensi' : ''}

## TECHNICAL NOTES
${data.technicalNotes || 'Gunakan teknik anatomical mapping untuk memastikan pose natural dan believable.'}
`.trim()

export default function PoseSyncPage() {
  const [form, setForm] = useState({
    subjectType: 'single',
    subjectDescription: '',
    poseDescription: '',
    background: 'Transparan',
    clothing: '',
    format: 'Portrait 2:3',
    technicalNotes: '',
  })
  const [prompt, setPrompt] = useState('')
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  const [showPrompt, setShowPrompt] = useState(false)
  const [loading, setLoading] = useState(false)

  const backgrounds = ['Transparan', 'Putih Bersih', 'Studio Hitam', 'Natural/Outdoor', 'Custom (deskripsikan)']
  const formats = ['Portrait 2:3', 'Square 1:1', 'Portrait 4:5', 'Full Body Vertical']

  const handleGenerate = async (e) => {
    e.preventDefault()
    if (!form.subjectDescription.trim()) return
    setLoading(true)
    await new Promise(r => setTimeout(r, 1000))
    setPrompt(POSE_PROMPT_TEMPLATE(form))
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
              (AI POSE REPLICATION & ANATOMICAL MAPPING SYSTEM)
            </p>
            <h1 className="font-serif text-[48px] md:text-[72px] leading-[0.9] tracking-[-0.04em] text-[#2b2b2b] mb-4" style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}>
              Pose Sync
            </h1>
            <p className="font-sans text-[15px] text-[#2b2b2bcc] leading-relaxed max-w-xl mb-6">
              Replikasi pose manusia secara presisi joint-by-joint dari referensi pose ke subjek target tanpa mengubah identitas, pakaian, maupun proporsi alami.
            </p>

            {/* Architecture info */}
            <div className="flex flex-wrap gap-3 mb-12">
              {['Joint-by-Joint Mapping', 'Identity Preservation', 'Background Transparent', 'Photorealistic Output'].map(tag => (
                <span key={tag} className="font-sans text-[11px] font-medium tracking-[0.1em] text-[#2b2b2bcc] uppercase border border-black/10 rounded-full px-3 py-1 bg-white">
                  {tag}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Subject Type Selector */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-6">
            <div className="grid grid-cols-2 gap-4">
              {[
                { value: 'single', label: 'Single Subject', img: ASSETS.singleSubject, desc: '1 orang' },
                { value: 'multi', label: 'Multi Subject', img: ASSETS.multiSubject, desc: '2+ orang' },
              ].map(opt => {
                const isSelected = form.subjectType === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, subjectType: opt.value }))}
                    aria-pressed={isSelected}
                    className={`relative rounded-[16px] overflow-hidden border bg-white p-4 flex flex-col gap-3 text-left transition-all group ${
                      isSelected ? 'border-[#2b2b2b] ring-1 ring-[#2b2b2b]' : 'border-black/10 hover:border-black/30'
                    }`}
                  >
                    <span className="aspect-[3/2] rounded-[10px] overflow-hidden bg-[#f8f8f8]">
                      <img src={opt.img} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </span>
                    <span>
                      <span className="block font-sans text-[13px] font-medium text-[#2b2b2b]">{opt.label}</span>
                      <span className="block font-sans text-[11px] text-[#2b2b2bcc]">{opt.desc}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </motion.div>

          <motion.form
            onSubmit={handleGenerate}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col gap-6 bg-white border border-black/10 rounded-[20px] p-8 md:p-10 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.06)]"
          >
            <FormField label="Deskripsi Subjek Target *" hint="Deskripsikan orang yang ingin direplikasi posenya">
              <textarea
                value={form.subjectDescription}
                onChange={e => setForm(f => ({ ...f, subjectDescription: e.target.value }))}
                placeholder="Contoh: Wanita dewasa berkulit sawo matang, rambut hitam panjang, mengenakan dress merah..."
                rows={3}
                required
                className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] placeholder:text-black/30 focus:outline-none focus:ring-1 focus:ring-black/20 transition-all resize-none"
              />
            </FormField>

            <FormField label="Deskripsi Pose Referensi *" hint="Deskripsikan pose yang ingin ditiru secara detail">
              <textarea
                value={form.poseDescription}
                onChange={e => setForm(f => ({ ...f, poseDescription: e.target.value }))}
                placeholder="Contoh: Berdiri tegak, tangan kanan di pinggang, tangan kiri memegang tas, kepala sedikit miring ke kanan, senyum natural..."
                rows={4}
                required
                className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] placeholder:text-black/30 focus:outline-none focus:ring-1 focus:ring-black/20 transition-all resize-none"
              />
            </FormField>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField label="Background Output">
                <select
                  value={form.background}
                  onChange={e => setForm(f => ({ ...f, background: e.target.value }))}
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                >
                  {backgrounds.map(b => <option key={b}>{b}</option>)}
                </select>
              </FormField>
              <FormField label="Format Output">
                <select
                  value={form.format}
                  onChange={e => setForm(f => ({ ...f, format: e.target.value }))}
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                >
                  {formats.map(fmt => <option key={fmt}>{fmt}</option>)}
                </select>
              </FormField>
            </div>

            <button
              type="submit"
              disabled={loading || !form.subjectDescription.trim() || !form.poseDescription.trim()}
              className="group flex items-center justify-center gap-3 bg-[#2b2b2b] text-white rounded-[12px] py-4 px-8 font-sans text-[14px] font-medium tracking-wide uppercase transition-all hover:bg-black hover:scale-[1.01] active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
            >
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Sparkles className="w-4 h-4 text-white/70" />}
              Generate Pose Prompt
            </button>
          </motion.form>

          {prompt && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-8 bg-white border border-black/10 rounded-[20px] overflow-hidden">
              <div className="flex items-center justify-between p-6 border-b border-black/5">
                <h3 className="font-sans text-[13px] font-medium text-[#2b2b2b] uppercase tracking-wide">Hasil Pose Prompt</h3>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowPrompt(!showPrompt)}
                    aria-expanded={showPrompt}
                    aria-controls="pose-sync-prompt"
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
                  id="pose-sync-prompt"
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
