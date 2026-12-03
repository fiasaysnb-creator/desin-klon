import { useState, useCallback, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Copy, Check, ArrowLeft, Sparkles, ChevronDown, ChevronUp, Upload, X, Image as ImageIcon } from 'lucide-react'
import FormField from '../components/FormField'
import Layout from '../components/Layout'
import { copyToClipboard } from '../utils/clipboard'
import { describeReferenceImage } from '../utils/imageStyle'
import { ASSETS } from '../constants'

const UPLOAD_SLOTS = [
  {
    key: 'reference',
    title: '1. Gambar Referensi',
    badge: 'LAYOUT & POSE',
    hint: 'Acuan komposisi, pose, framing, dan sudut kamera.',
    requiredLabel: 'Wajib / Utama',
  },
  {
    key: 'person',
    title: '2. Foto Manusia (Subjek)',
    badge: 'IDENTITAS SUBJEK',
    hint: 'Foto orang yang akan menggantikan subjek pada referensi.',
    requiredLabel: 'Subjek Pengganti',
  },
  {
    key: 'background',
    title: '3. Gambar Background',
    badge: 'LATAR BELAKANG',
    hint: 'Foto latar belakang baru yang akan menggantikan background asli.',
    requiredLabel: 'Background Baru',
  },
]

function formatImageMeta(img) {
  if (!img) return 'Belum diunggah (gunakan deskripsi teks di bawah)'
  return `File: "${img.name}" (${img.width}×${img.height}px, orientasi ${img.orientation}, tone ${img.tone}, palet dominan: ${img.palette.join(', ')})`
}

const SCENE_SWAP_PROMPT_TEMPLATE = (data, images) => {
  const keepSubjectClothes = data.clothingMode === 'Pertahankan pakaian asli Foto Manusia'
  const clothingRule = keepSubjectClothes
    ? 'Keep the exact original outfit from IMAGE 2, naturally re-draped and folded to fit IMAGE 1’s pose (including raised/lowered arms).'
    : data.clothingMode === 'Ikuti pakaian pada Gambar Referensi'
      ? 'Adopt the outfit style from IMAGE 1 while preserving IMAGE 2’s facial identity and body proportions.'
      : data.customClothing || 'Adjust the outfit to harmonize naturally with the new scene.'

  const formatInstruction =
    data.format === 'Ikuti Rasio Gambar Referensi (Direkomendasikan)'
      ? 'Match IMAGE 1’s exact aspect ratio and camera crop (e.g. if IMAGE 1 is landscape knee-up/mid-thigh framing, keep that exact landscape framing and crop).'
      : `${data.format} (Preserve IMAGE 1’s subject-to-camera distance and crop without zooming out to full-body unless IMAGE 1 is full-body).`

  return `
# STRICT 3-IMAGE COMPOSITING & RE-POSE INSTRUCTION

Generate a single photorealistic image by strictly combining the 3 attached images according to their exact assigned roles below.

## STRICT ROLE ASSIGNMENT (DO NOT MIX ROLES)
1. **IMAGE 1 (Reference — Base Scene, Props/Ornaments & Micro-Pose — LOCKED)**:
   - ${formatImageMeta(images.reference)}
   - **LOCK** the entire composition, camera distance/crop, and **ALL existing props, ornaments, furniture, and equipment** from IMAGE 1 in their exact positions and shapes.
   - **STRICT ANTI-HALLUCINATION**: DO NOT invent or add any new props/equipment (no studio umbrellas, no extra lights, no duplicate booths), and DO NOT delete existing props like mirrors or panels.
   - **LOCK** every micro-pose detail from IMAGE 1: exact torso lean, shoulder tilt, exact position of **BOTH** left and right arms/hands, and exact **head turn & gaze direction**.
   - **ONLY replace**: (a) the people, and (b) the background/wall behind the subjects and props.
2. **IMAGE 2 (Person — STRICT FACE IDENTITY LOCK${keepSubjectClothes ? ' & Outfit' : ''})**:
   - ${formatImageMeta(images.person)}
   - **HIGHEST PRIORITY — ZERO FACE ALTERATION**: Copy the **exact, unaltered faces** from IMAGE 2 (exact eyes, eyebrows, nose, lips, jawline, cheekbones, skin tone, hair/headpiece). NEVER blend, morph, or average them with IMAGE 1’s original faces.
   - **CRITICAL: COMPLETELY DISCARD IMAGE 2's original pose, arm position, hand placement, and original background.** Re-pose the body/arms to match IMAGE 1 while keeping the faces 100% identical to IMAGE 2.
3. **IMAGE 3 (Background — Full-Bleed New Backdrop Behind Subjects & Props)**:
   - ${formatImageMeta(images.background)}
   - Replace **100% of the background wall/environment** behind IMAGE 1's subjects and props with IMAGE 3, extending **full-bleed edge-to-edge** across the entire frame (far-left to far-right, top to bottom).
   - **CRITICAL: DO NOT paste IMAGE 3 as a rectangular inset/box in the center**, and **DO NOT leave any strips of IMAGE 1's original white wall** on the left or right edges.
   - Keep IMAGE 1's ornaments and props cleanly layered in the foreground/midground in front of the full-width IMAGE 3 background.

## CONFIGURATION
- Mode: ${data.swapMode}
- Output Format & Crop: ${formatInstruction}
- Lighting & Color Grading: ${data.lighting}
- Outfit Rule: ${clothingRule}

## STEP-BY-STEP EXECUTION (HIGHEST PRIORITY)
1. **RE-POSE SUBJECTS TO MATCH IMAGE 1 MICRO-POSE**:
   - Reconstruct the body posture of the subject(s) from IMAGE 2 to match IMAGE 1 joint-by-joint: exact arm elevation, exact placement of BOTH hands, shoulder tilt, torso angle, and exact head turn/eye gaze direction.
   - If there are multiple subjects, map left-to-right person positions, hand placements, and gaze directions strictly to IMAGE 1. Never leave the subjects in IMAGE 2’s original static pose.
2. **PRESERVE IDENTITY & OUTFIT FROM IMAGE 2**:
   - Keep 100% recognizable faces, hair/headpieces, and ${keepSubjectClothes ? 'original clothing details from IMAGE 2' : 'target clothing'}.
   - ${data.subjectNotes || 'Adjust facial expression naturally to fit IMAGE 1’s pose while preserving full identity.'}
3. **COMPOSITE IMAGE 3 FULL-BLEED BEHIND IMAGE 1 PROPS & SUBJECTS**:
   - Replace 100% of the background behind the subjects and props with IMAGE 3 spanning edge-to-edge across the entire image (no rectangular cutout/inset border, no leftover white wall strips from IMAGE 1).
   - Keep all IMAGE 1 ornaments, props, and foreground objects intact in front of it.
   - If IMAGE 1 contains a mirror or screen reflection, keep it consistent with the new subjects/background without duplicating props.
   - ${data.backgroundNotes || 'Generate realistic floor/prop contact shadows, depth of field, and clean hair/edge blending (no cutout look).'}
4. **LIGHTING HARMONIZATION**:
   - Apply ${data.lighting} so skin tones, highlights, and rim lighting match IMAGE 3’s ambient light.
`.trim()
}

function ImageUploadCard({ slot, imageState, onUpload, onRemove }) {
  const inputId = `scene-swap-upload-${slot.key}`
  const helpId = `scene-swap-help-${slot.key}`
  const { fileData, uploading, error } = imageState

  return (
    <div className="flex flex-col gap-3 rounded-[16px] border border-black/10 bg-[#f8f8f8] p-4">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="font-sans text-[12px] font-medium text-[#2b2b2b] uppercase tracking-wider">
          {slot.title}
        </label>
        <span className="font-sans text-[10px] font-medium tracking-[0.08em] text-[#2b2b2bcc] uppercase border border-black/10 rounded-full px-2.5 py-0.5 bg-white">
          {slot.badge}
        </span>
      </div>

      <p id={helpId} className="font-sans text-[12px] text-[#2b2b2bcc] leading-relaxed">
        {slot.hint}
      </p>

      {!fileData ? (
        <label
          htmlFor={inputId}
          className={`flex flex-col items-center justify-center gap-2 rounded-[12px] border border-dashed border-black/20 bg-white px-4 py-6 text-center cursor-pointer hover:border-black/40 transition-all ${
            uploading ? 'opacity-60 pointer-events-none' : ''
          }`}
        >
          <Upload className="w-5 h-5 text-[#2b2b2bcc]" aria-hidden="true" />
          <span className="font-sans text-[12px] font-medium text-[#2b2b2b]">
            {uploading ? 'Menganalisis gambar...' : 'Pilih atau unggah gambar'}
          </span>
          <span className="font-sans text-[11px] text-[#2b2b2b]/60">PNG, JPG, WEBP · Maks. 10 MB</span>
        </label>
      ) : (
        <div className="flex flex-col gap-3 rounded-[12px] border border-black/10 bg-white p-3">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[8px] bg-[#f8f8f8]">
            <img
              src={fileData.url}
              alt={`Pratinjau ${slot.title}: ${fileData.name}`}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => onRemove(slot.key)}
              aria-label={`Hapus ${slot.title}`}
              className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black transition-colors"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="flex flex-col gap-1.5 min-w-0">
            <p className="truncate font-sans text-[12px] font-medium text-[#2b2b2b]">{fileData.name}</p>
            <p className="font-sans text-[11px] text-[#2b2b2bcc]">
              {fileData.width}×{fileData.height} · {fileData.orientation}
            </p>
            <div role="group" aria-label={`Palet warna ${slot.title}`} className="flex flex-wrap gap-1.5">
              {fileData.palette.map(color => (
                <span
                  key={color}
                  title={color}
                  className="h-4 w-4 rounded-full border border-black/10"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      <input
        id={inputId}
        name={slot.key}
        type="file"
        accept="image/*"
        onChange={(e) => onUpload(slot.key, e)}
        disabled={uploading}
        aria-describedby={helpId}
        className="sr-only"
      />

      {uploading && (
        <p role="status" className="font-sans text-[12px] text-[#2b2b2bcc]">
          Menganalisis gambar...
        </p>
      )}
      {error && (
        <p role="alert" className="font-sans text-[12px] text-[#8a3b2e]">
          {error}
        </p>
      )}
    </div>
  )
}

const INITIAL_IMAGE_STATE = {
  reference: { fileData: null, uploading: false, error: '' },
  person: { fileData: null, uploading: false, error: '' },
  background: { fileData: null, uploading: false, error: '' },
}

export default function SceneSwapPage() {
  const [images, setImages] = useState(INITIAL_IMAGE_STATE)
  const previewUrlsRef = useRef({ reference: null, person: null, background: null })

  const [form, setForm] = useState({
    swapMode: 'Ganti Orang & Background',
    lighting: 'Sesuaikan Otomatis dengan Background Baru',
    clothingMode: 'Pertahankan pakaian asli Foto Manusia',
    customClothing: '',
    format: 'Ikuti Rasio Gambar Referensi (Direkomendasikan)',
    subjectNotes: '',
    backgroundNotes: '',
  })

  const [prompt, setPrompt] = useState('')
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  const [showPrompt, setShowPrompt] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const urls = previewUrlsRef.current
    return () => {
      Object.values(urls).forEach(url => {
        if (url) URL.revokeObjectURL(url)
      })
    }
  }, [])

  const swapModes = [
    'Ganti Orang & Background',
    'Hanya Ganti Orang (Pertahankan BG Referensi)',
    'Hanya Ganti Background (Pertahankan Subjek)',
  ]

  const lightings = [
    'Sesuaikan Otomatis dengan Background Baru',
    'Ikuti Pencahayaan Gambar Referensi',
    'Studio Soft Light',
    'Natural Daylight / Outdoor',
    'Dramatic / Moody Cinematic',
  ]

  const clothingModes = [
    'Pertahankan pakaian asli Foto Manusia',
    'Ikuti pakaian pada Gambar Referensi',
    'Custom (deskripsikan pakaian baru)',
  ]

  const formats = [
    'Ikuti Rasio Gambar Referensi (Direkomendasikan)',
    'Portrait 2:3',
    'Portrait 4:5',
    'Square 1:1',
    'Story 9:16',
    'Landscape 16:9',
  ]

  const handleImageUpload = async (slotKey, event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setImages(prev => ({
        ...prev,
        [slotKey]: { ...prev[slotKey], error: 'Pilih file gambar (PNG, JPG, WEBP, atau SVG).' },
      }))
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setImages(prev => ({
        ...prev,
        [slotKey]: { ...prev[slotKey], error: 'Ukuran gambar maksimal 10 MB.' },
      }))
      return
    }

    setImages(prev => ({
      ...prev,
      [slotKey]: { ...prev[slotKey], uploading: true, error: '' },
    }))

    try {
      const analysis = await describeReferenceImage(file)
      if (previewUrlsRef.current[slotKey]) {
        URL.revokeObjectURL(previewUrlsRef.current[slotKey])
      }
      const url = URL.createObjectURL(file)
      previewUrlsRef.current[slotKey] = url

      setImages(prev => ({
        ...prev,
        [slotKey]: {
          fileData: { name: file.name, url, ...analysis },
          uploading: false,
          error: '',
        },
      }))
    } catch (error) {
      setImages(prev => ({
        ...prev,
        [slotKey]: {
          ...prev[slotKey],
          uploading: false,
          error: error.message || 'Gagal membaca gambar.',
        },
      }))
    }
  }

  const handleRemoveImage = (slotKey) => {
    if (previewUrlsRef.current[slotKey]) {
      URL.revokeObjectURL(previewUrlsRef.current[slotKey])
      previewUrlsRef.current[slotKey] = null
    }
    setImages(prev => ({
      ...prev,
      [slotKey]: { fileData: null, uploading: false, error: '' },
    }))
  }

  const hasAnyInput =
    Boolean(images.reference.fileData || images.person.fileData || images.background.fileData) ||
    Boolean(form.subjectNotes.trim() || form.backgroundNotes.trim())

  const handleGenerate = async (e) => {
    e.preventDefault()
    if (!hasAnyInput) return
    setLoading(true)
    await new Promise(r => setTimeout(r, 800))
    const imageSummary = {
      reference: images.reference.fileData,
      person: images.person.fileData,
      background: images.background.fileData,
    }
    setPrompt(SCENE_SWAP_PROMPT_TEMPLATE(form, imageSummary))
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

  const uploadedCount = [images.reference.fileData, images.person.fileData, images.background.fileData].filter(Boolean).length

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
              (AI SUBJECT & BACKGROUND REPLACEMENT SYSTEM)
            </p>
            <h1 className="font-serif text-[48px] md:text-[72px] leading-[0.9] tracking-[-0.04em] text-[#2b2b2b] mb-4" style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}>
              Scene Swap
            </h1>
            <p className="font-sans text-[15px] text-[#2b2b2bcc] leading-relaxed max-w-2xl mb-6">
              Ganti subjek manusia dan latar belakang berdasarkan gambar referensi. Unggah gambar referensi, foto orang pengganti, dan gambar background baru untuk menghasilkan Master Prompt yang presisi.
            </p>

            {/* Architecture info */}
            <div className="flex flex-wrap gap-3 mb-10">
              {['3-Image Composition', 'Identity Preservation', 'Background Replacement', 'Lighting Harmonization'].map(tag => (
                <span key={tag} className="font-sans text-[11px] font-medium tracking-[0.1em] text-[#2b2b2bcc] uppercase border border-black/10 rounded-full px-3 py-1 bg-white">
                  {tag}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Supported AIs */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.15 }} className="flex flex-wrap items-center gap-4 mb-8">
            <span className="font-sans text-[12px] text-[#2b2b2bcc] uppercase tracking-wide">Lampirkan 3 gambar + prompt ke:</span>
            {[
              { label: 'ChatGPT', href: 'https://chatgpt.com', logo: ASSETS.chatGptLogo },
            ].map(ai => (
              <a
                key={ai.label}
                href={ai.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 border border-black/10 rounded-full px-4 py-2 hover:border-black/30 transition-all bg-white"
              >
                <img src={ai.logo} alt={ai.label} className="h-4 w-auto object-contain" />
                <span className="font-sans text-[12px] text-[#2b2b2b]">{ai.label}</span>
              </a>
            ))}
          </motion.div>

          <motion.form
            onSubmit={handleGenerate}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col gap-6 bg-white border border-black/10 rounded-[20px] p-8 md:p-10 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.06)]"
          >
            {/* 3 Upload Slots */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-[#2b2b2b]" aria-hidden="true" />
                  <span className="font-sans text-[12px] font-medium text-[#2b2b2b] uppercase tracking-wider">
                    Unggah 3 Gambar Utama ({uploadedCount}/3 terunggah)
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {UPLOAD_SLOTS.map(slot => (
                  <ImageUploadCard
                    key={slot.key}
                    slot={slot}
                    imageState={images[slot.key]}
                    onUpload={handleImageUpload}
                    onRemove={handleRemoveImage}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField label="Mode Penggantian">
                <select
                  value={form.swapMode}
                  onChange={e => setForm(f => ({ ...f, swapMode: e.target.value }))}
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                >
                  {swapModes.map(mode => <option key={mode}>{mode}</option>)}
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField label="Pencahayaan & Color Grading">
                <select
                  value={form.lighting}
                  onChange={e => setForm(f => ({ ...f, lighting: e.target.value }))}
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                >
                  {lightings.map(light => <option key={light}>{light}</option>)}
                </select>
              </FormField>

              <FormField label="Pengaturan Pakaian">
                <select
                  value={form.clothingMode}
                  onChange={e => setForm(f => ({ ...f, clothingMode: e.target.value }))}
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                >
                  {clothingModes.map(c => <option key={c}>{c}</option>)}
                </select>
              </FormField>
            </div>

            {form.clothingMode === 'Custom (deskripsikan pakaian baru)' && (
              <FormField label="Deskripsi Pakaian Baru" hint="Jelaskan pakaian yang ingin dikenakan subjek pengganti">
                <input
                  type="text"
                  value={form.customClothing}
                  onChange={e => setForm(f => ({ ...f, customClothing: e.target.value }))}
                  placeholder="Contoh: Blazer hitam kasual dengan kaos putih dan celana chino krem"
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] placeholder:text-black/30 focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                />
              </FormField>
            )}

            <FormField label="Catatan Subjek & Pose (Opsional)" hint="Tambahkan instruksi spesifik tentang ekspresi, pose, atau detail orang pengganti">
              <textarea
                value={form.subjectNotes}
                onChange={e => setForm(f => ({ ...f, subjectNotes: e.target.value }))}
                placeholder="Contoh: Pertahankan senyum natural dari foto orang, arahkan pandangan ke kamera sesuai pose referensi..."
                rows={3}
                className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] placeholder:text-black/30 focus:outline-none focus:ring-1 focus:ring-black/20 transition-all resize-none"
              />
            </FormField>

            <FormField label="Catatan Background & Suasana (Opsional)" hint="Tambahkan instruksi penyesuaian background, blur/bokeh, atau pencahayaan">
              <textarea
                value={form.backgroundNotes}
                onChange={e => setForm(f => ({ ...f, backgroundNotes: e.target.value }))}
                placeholder="Contoh: Buat background sedikit bokeh f/2.8 agar subjek menonjol, tambahkan warm sunlight dari arah kanan..."
                rows={3}
                className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] placeholder:text-black/30 focus:outline-none focus:ring-1 focus:ring-black/20 transition-all resize-none"
              />
            </FormField>

            <button
              type="submit"
              disabled={loading || !hasAnyInput}
              className="group flex items-center justify-center gap-3 bg-[#2b2b2b] text-white rounded-[12px] py-4 px-8 font-sans text-[14px] font-medium tracking-wide uppercase transition-all hover:bg-black hover:scale-[1.01] active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
            >
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Sparkles className="w-4 h-4 text-white/70" />}
              Generate Scene Swap Prompt
            </button>
          </motion.form>

          {prompt && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-8 bg-white border border-black/10 rounded-[20px] overflow-hidden">
              <div className="flex items-center justify-between p-6 border-b border-black/5">
                <h3 className="font-sans text-[13px] font-medium text-[#2b2b2b] uppercase tracking-wide">Hasil Scene Swap Prompt</h3>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowPrompt(!showPrompt)}
                    aria-expanded={showPrompt}
                    aria-controls="scene-swap-prompt"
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
                  id="scene-swap-prompt"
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
