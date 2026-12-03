import { useState, useCallback, useEffect, useRef, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Copy,
  Check,
  ArrowLeft,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Download,
  Search,
  Upload,
  X,
  Camera,
  Image as ImageIcon,
} from 'lucide-react'
import FormField from '../components/FormField'
import ImageUploadCard from '../components/ImageUploadCard'
import Layout from '../components/Layout'
import { copyToClipboard } from '../utils/clipboard'
import { ASSETS } from '../constants'
import { PHOTOBOOTH_UNITS, PHOTOBOOTH_BACKGROUNDS } from '../data/photoboothAssets'

const PAGE_SIZE = 12

const ALT_ANGLE_SPECS = {
  'Side-Angle 45° Diagonal (Sudut Samping Dinamis)':
    'Shoot from a 40–45° diagonal side angle, showing depth between the photobooth hardware in the foreground, the posing subjects in the midground, and the full-bleed event backdrop.',
  'Low Angle (Dari Bawah — Lebih Megah & Editorial)':
    'Lower the camera to hip/waist level tilted slightly upward (~15°), giving an editorial luxury wedding/event feel to both the photobooth setup and the subjects.',
  'Behind-The-Shoulder Booth View (Dari Samping Belakang Booth)':
    'Position the camera just beside/slightly behind the photobooth screen looking toward the subjects, showing the subjects reacting and posing toward the photobooth lens.',
  'Wide Full-Set Shot (Tampilkan Seluruh Venue & Dekorasi)':
    'Pull back to a 24–28mm wide editorial framing showing the entire photobooth tripod, floor texture, side florals, subjects, and full-width backdrop.',
}

function getSourceLabel(selectedAsset, customUpload, fallback) {
  if (customUpload?.file) return `[UPLOADED: ${customUpload.file.name}]`
  if (selectedAsset) return `[ASET: ${selectedAsset.name}]`
  return fallback
}

const PHOTOBOOTH_PROMPT_TEMPLATE = (data, sources) => {
  const boothLabel = getSourceLabel(sources.boothAsset, sources.boothUpload, '[IMAGE 1: Unit Photobooth]')
  const personLabel = sources.personUpload?.file
    ? `[IMAGE 2: ${sources.personUpload.file.name}]`
    : '[IMAGE 2: Foto Subjek Manusia]'
  const bgLabel = getSourceLabel(sources.bgAsset, sources.bgUpload, '[IMAGE 3: Background Event]')

  const isMulti = data.subjectType === 'multi'
  const keepSubjectClothes = data.clothingMode === 'Pertahankan pakaian asli dari Foto Subjek (IMAGE 2)'

  return `
# PHOTOBOOTH BRAND STUDIO — EDITORIAL SCENE COMPOSITING

Create a realistic, editorial event/wedding photograph that combines the 3 attached reference images (Photobooth Unit + Subject Person(s) + Event Backdrop) into a single natural, cohesive scene.

## STRICT ROLE ASSIGNMENT (3 ATTACHED IMAGES)
1. **IMAGE 1 — PHOTOBOOTH UNIT & HARDWARE (${boothLabel})**:
   - Place this **EXACT photobooth machine, wood/metal finish, screen frame, tripod legs, and top studio flash/bowl reflector** in the scene at: **${data.boothPosition}**.
   - **STRICT HARDWARE PRESERVATION**: Keep the exact shape, material, and design of the photobooth unit from IMAGE 1. DO NOT invent extra umbrellas, duplicate booths, or alter the booth structure.
   ${data.brandName.trim() ? `- **BRANDING / SCREEN DISPLAY**: Display the brand name/logo **"${data.brandName.trim()}"** cleanly on the photobooth front screen or subtle nameplate.` : '- Keep the original screen/logo appearance from IMAGE 1.'}
2. **IMAGE 2 — SUBJECT PERSON(S) WITH STRICT FACE IDENTITY LOCK (${personLabel})**:
   - **HIGHEST PRIORITY — ZERO FACE ALTERATION**: Copy the **exact, unaltered faces** of the person(s) from IMAGE 2 (exact eyes, eyebrows, nose, lips, jawline, cheekbones, skin tone, makeup, and hair/headpiece). NEVER morph or alter facial identity.
   - Subject Count: ${isMulti ? 'Multi-subject (2+ people)' : 'Single subject (1 person)'}.
   - Pose & Interaction: **${data.posePreset}**.
   - Face & Gaze Direction: **${data.gazeDirection}**.
   - Outfit: ${keepSubjectClothes ? 'Keep the exact original outfit from IMAGE 2, naturally fitted and draped to the pose.' : data.clothingMode}.
3. **IMAGE 3 — FULL-BLEED EVENT BACKDROP (${bgLabel})**:
   - Use IMAGE 3 as the **100% full-bleed edge-to-edge background** behind the subjects and photobooth unit (no rectangular inset borders, no leftover studio walls).
   - Set Decor & Floor: **${data.decorPreset}**.

## LIGHTING, DEPTH & REALISM
- Camera & Format: **${data.format}**, shot on 35mm/50mm editorial prime lens with natural depth of field (slight natural softness on the foreground photobooth edge or background depending on focus on subjects).
- Lighting & Color Grading: **${data.lightingMode}** — match the warm/natural ambient venue light, soft window/fill light, and realistic floor contact shadows under both the subjects’ feet/shoes and the photobooth tripod legs.
- Technical Notes: ${data.technicalNotes || 'Photorealistic candid event photography, natural skin texture, clean edge blending, zero AI artifacts or cutout look.'}
`.trim()
}

const PHOTOBOOTH_ALT_ANGLE_TEMPLATE = (data, sources) => {
  const boothLabel = getSourceLabel(sources.boothAsset, sources.boothUpload, '[IMAGE 1: Unit Photobooth]')
  const personLabel = sources.personUpload?.file
    ? `[IMAGE 2: ${sources.personUpload.file.name}]`
    : '[IMAGE 2: Foto Subjek Manusia]'
  const bgLabel = getSourceLabel(sources.bgAsset, sources.bgUpload, '[IMAGE 3: Background Event]')
  const angleSpec = ALT_ANGLE_SPECS[data.altAngle] || Object.values(ALT_ANGLE_SPECS)[0]

  return `
# PROMPT #2 — ALTERNATE CAMERA ANGLE (${data.altAngle.toUpperCase()})

Re-shoot the exact same photobooth brand scene from a **DIFFERENT CAMERA ANGLE** while keeping the same photobooth unit, subjects, pose, and backdrop.

## CAMERA REPOSITIONING
- **Target Angle**: ${data.altAngle}
- **Direction**: ${angleSpec}

## LOCKED SCENE ELEMENTS
1. **Photobooth Unit (${boothLabel})**: Exact same unit, tripod, top flash, and ${data.brandName.trim() ? `branding "${data.brandName.trim()}"` : 'original screen'}, viewed from the new 3D camera angle.
2. **Subjects — STRICT FACE IDENTITY LOCK (${personLabel})**: 100% unaltered facial identity from IMAGE 2, keeping pose (${data.posePreset}) and gaze (${data.gazeDirection}).
3. **Full-Bleed Backdrop (${bgLabel})**: Same full-width event backdrop and decor (${data.decorPreset}) adjusted for the new perspective.
4. **Lighting & Format**: ${data.lightingMode}, ${data.format}, photorealistic candid editorial quality.
`.trim()
}

function AssetGalleryPicker({ title, subtitle, items, selectedAsset, onSelect, customUpload, onCustomSelect, onCustomClear, uploadLabel }) {
  const [query, setQuery] = useState('')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter((item) => item.label.toLowerCase().includes(q) || item.name.toLowerCase().includes(q))
  }, [items, query])

  const visibleItems = filtered.slice(0, visibleCount)
  const hasMore = visibleCount < filtered.length

  return (
    <div className="flex flex-col gap-4 rounded-[20px] border border-black/10 bg-white p-6 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.06)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-sans text-[13px] font-medium text-[#2b2b2b] uppercase tracking-wider">{title}</h2>
          <p className="font-sans text-[12px] text-[#2b2b2bcc] mt-1">{subtitle}</p>
        </div>
        <span className="font-sans text-[11px] text-[#2b2b2bcc] border border-black/10 rounded-full px-3 py-1 bg-[#f8f8f8]">
          {filtered.length} aset tersedia
        </span>
      </div>

      {/* Selected preview bar */}
      {(selectedAsset || customUpload) && (
        <div className="flex items-center justify-between gap-4 rounded-[12px] border border-[#2b2b2b]/20 bg-[#f8f8f8] p-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={customUpload ? customUpload.previewUrl : selectedAsset.url}
              alt={customUpload ? customUpload.file.name : selectedAsset.label}
              className="h-14 w-14 rounded-[8px] object-cover border border-black/10 bg-white shrink-0"
            />
            <div className="min-w-0">
              <p className="font-sans text-[11px] uppercase tracking-wider text-[#2b2b2bcc]">
                {customUpload ? 'Upload Kustom Terpilih' : 'Aset Galeri Terpilih'}
              </p>
              <p className="truncate font-sans text-[13px] font-medium text-[#2b2b2b]">
                {customUpload ? customUpload.file.name : selectedAsset.name}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {!customUpload && selectedAsset && (
              <a
                href={selectedAsset.url}
                download={selectedAsset.name}
                className="inline-flex items-center gap-1.5 rounded-[8px] border border-black/15 bg-white px-3 py-1.5 font-sans text-[11px] font-medium uppercase text-[#2b2b2b] hover:border-black/40 transition-colors"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                Unduh
              </a>
            )}
            <button
              type="button"
              onClick={() => (customUpload ? onCustomClear() : onSelect(null))}
              aria-label={`Hapus pilihan ${title}`}
              className="inline-flex items-center justify-center rounded-[8px] border border-black/15 bg-white p-1.5 text-[#2b2b2b] hover:bg-black hover:text-white transition-colors"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Search + Custom upload */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#2b2b2b]/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setVisibleCount(PAGE_SIZE)
            }}
            placeholder="Cari nama aset (mis. Everybooth, Mirror, Floral...)"
            className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[10px] pl-10 pr-4 py-2.5 text-[13px] text-[#2b2b2b] placeholder:text-black/35 focus:outline-none"
          />
        </div>
        <label className="inline-flex items-center justify-center gap-2 rounded-[10px] border border-black/15 bg-[#f8f8f8] px-4 py-2.5 font-sans text-[12px] font-medium uppercase text-[#2b2b2b] cursor-pointer hover:border-black/40 transition-colors shrink-0">
          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
          {uploadLabel}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (file) onCustomSelect(file)
            }}
            className="sr-only"
          />
        </label>
      </div>

      {/* Thumbnail grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
        {visibleItems.map((item) => {
          const isSelected = !customUpload && selectedAsset?.name === item.name
          return (
            <button
              key={item.name}
              type="button"
              onClick={() => {
                if (customUpload) onCustomClear()
                onSelect(item)
              }}
              title={item.name}
              className={`group relative aspect-square rounded-[10px] overflow-hidden border bg-[#f8f8f8] transition-all ${
                isSelected ? 'border-[#2b2b2b] ring-2 ring-[#2b2b2b]' : 'border-black/10 hover:border-black/40'
              }`}
            >
              <img
                src={item.url}
                alt={item.label}
                loading="lazy"
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </button>
          )
        })}
      </div>

      {hasMore && (
        <button
          type="button"
          onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
          className="self-center rounded-full border border-black/15 px-5 py-2 font-sans text-[12px] font-medium uppercase tracking-wide text-[#2b2b2b] hover:border-black/40 transition-colors"
        >
          Tampilkan lebih banyak ({filtered.length - visibleCount} tersisa)
        </button>
      )}
    </div>
  )
}

function PromptOutputCard({ id, title, content }) {
  const [isExpanded, setIsExpanded] = useState(true)
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)

  const handleCopy = useCallback(async () => {
    try {
      await copyToClipboard(content)
      setCopied(true)
      setCopyError(false)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
      setCopyError(true)
    }
  }, [content])

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-8 bg-white border border-black/10 rounded-[20px] overflow-hidden">
      <div className="flex items-center justify-between gap-4 p-6 border-b border-black/5">
        <h3 className="font-sans text-[13px] font-medium text-[#2b2b2b] uppercase tracking-wide">{title}</h3>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            aria-expanded={isExpanded}
            aria-controls={id}
            className="flex items-center gap-1 font-sans text-[12px] text-[#2b2b2bcc] hover:text-[#2b2b2b] transition-colors uppercase"
          >
            {isExpanded ? <><ChevronUp className="w-4 h-4" />Sembunyikan</> : <><ChevronDown className="w-4 h-4" />Tampilkan</>}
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
      {isExpanded && (
        <pre
          id={id}
          className="p-6 font-mono text-[13px] text-[#2b2b2b]/80 whitespace-pre-wrap leading-relaxed bg-[#f8f8f8] overflow-auto max-h-[500px]"
        >
          {content}
        </pre>
      )}
    </motion.div>
  )
}

export default function PhotoboothStudioPage() {
  const [selectedBooth, setSelectedBooth] = useState(PHOTOBOOTH_UNITS[0] || null)
  const [selectedBg, setSelectedBg] = useState(PHOTOBOOTH_BACKGROUNDS[0] || null)
  const [uploads, setUploads] = useState({ booth: null, person: null, bg: null })
  const uploadsRef = useRef(uploads)

  useEffect(() => {
    uploadsRef.current = uploads
  }, [uploads])

  useEffect(() => {
    return () => {
      Object.values(uploadsRef.current).forEach((item) => {
        if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl)
      })
    }
  }, [])

  const handleFileSelect = (key) => (file) => {
    setUploads((prev) => {
      if (prev[key]?.previewUrl) URL.revokeObjectURL(prev[key].previewUrl)
      return { ...prev, [key]: { file, previewUrl: URL.createObjectURL(file) } }
    })
  }

  const handleFileClear = (key) => () => {
    setUploads((prev) => {
      if (prev[key]?.previewUrl) URL.revokeObjectURL(prev[key].previewUrl)
      return { ...prev, [key]: null }
    })
  }

  const [form, setForm] = useState({
    brandName: '',
    boothPosition: 'Foreground Kiri Menyerong ke Kanan (Seperti Referensi)',
    subjectType: 'multi',
    posePreset: 'Candid Romantis Saling Menatap / Pegang Gelas',
    gazeDirection: 'Sesuai Pose Pilihan',
    clothingMode: 'Pertahankan pakaian asli dari Foto Subjek (IMAGE 2)',
    decorPreset: 'Bunga Putih & Daun Hijau di Samping Booth & Lantai',
    lightingMode: 'Natural Window Light + Soft Studio Fill',
    format: 'Portrait 2:3 (Editorial Photobooth)',
    enableAltAngle: false,
    altAngle: 'Side-Angle 45° Diagonal (Sudut Samping Dinamis)',
    technicalNotes: '',
  })

  const [prompt, setPrompt] = useState('')
  const [altPrompt, setAltPrompt] = useState('')
  const [loading, setLoading] = useState(false)

  const boothPositions = [
    'Foreground Kiri Menyerong ke Kanan (Seperti Referensi)',
    'Foreground Kanan Menyerong ke Kiri',
    'Samping Kiri Set (Full View)',
    'Samping Kanan Set (Full View)',
  ]

  const posePresets = [
    'Candid Romantis Saling Menatap / Pegang Gelas',
    'Pose Ceria & Angkat Tangan (Party Vibes)',
    'Pose Formal Elegan Menghadap Kamera',
    'Ikuti Pose Asli dari Foto Subjek (IMAGE 2)',
  ]

  const gazeDirections = [
    'Sesuai Pose Pilihan',
    'Semua Menghadap Kamera',
    'Saling Bertatapan Satu Sama Lain',
    'Subjek Kiri Menoleh ke Kanan, Subjek Kanan ke Kamera',
  ]

  const clothingModes = [
    'Pertahankan pakaian asli dari Foto Subjek (IMAGE 2)',
    'Pakaian Pesta / Wedding Formal Elegan',
    'Smart Casual Modern',
  ]

  const decorPresets = [
    'Bunga Putih & Daun Hijau di Samping Booth & Lantai',
    'Minimalis Tanpa Dekorasi Tambahan (Fokus Background)',
    'Karpet Event & Lampu Ambient Hangat',
  ]

  const lightingModes = [
    'Natural Window Light + Soft Studio Fill',
    'Auto Match dengan Background Baru',
    'Warm Wedding Reception Ambient',
    'Crisp Studio Strobe Editorial',
  ]

  const formats = [
    'Portrait 2:3 (Editorial Photobooth)',
    'Portrait 4:5 (Instagram Feed)',
    'Square 1:1 (1080×1080px)',
    'Landscape 3:2',
    'Story 9:16 (1080×1920px)',
  ]

  const hasBooth = Boolean(selectedBooth || uploads.booth)
  const hasBg = Boolean(selectedBg || uploads.bg)
  const canGenerate = hasBooth && Boolean(uploads.person) && hasBg

  const handleGenerate = async (e) => {
    e.preventDefault()
    if (!canGenerate) return
    setLoading(true)
    await new Promise((r) => setTimeout(r, 700))
    const sources = {
      boothAsset: selectedBooth,
      boothUpload: uploads.booth,
      personUpload: uploads.person,
      bgAsset: selectedBg,
      bgUpload: uploads.bg,
    }
    setPrompt(PHOTOBOOTH_PROMPT_TEMPLATE(form, sources))
    setAltPrompt(form.enableAltAngle ? PHOTOBOOTH_ALT_ANGLE_TEMPLATE(form, sources) : '')
    setLoading(false)
  }

  return (
    <Layout>
      <div className="min-h-screen pt-28 pb-20 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
            <Link
              to="/"
              className="inline-flex items-center gap-2 font-sans text-[13px] text-[#2b2b2bcc] hover:text-[#2b2b2b] transition-colors mb-10 uppercase tracking-wide"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali
            </Link>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p className="font-sans text-[11px] md:text-[13px] font-medium tracking-[0.2em] text-[#2b2b2bcc] uppercase mb-4">
              (PHOTOBOOTH BRAND VISUAL & ASSET STUDIO)
            </p>
            <h1
              className="font-serif text-[48px] md:text-[72px] leading-[0.9] tracking-[-0.04em] text-[#2b2b2b] mb-4"
              style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
            >
              Photobooth Studio
            </h1>
            <p className="font-sans text-[15px] text-[#2b2b2bcc] leading-relaxed max-w-2xl mb-6">
              Pilih unit photobooth dan background langsung dari koleksi aset brand Anda, unggah foto subjek/klien, lalu generate prompt foto editorial photobooth yang siap pakai.
            </p>

            <div className="flex flex-wrap gap-3 mb-10">
              {['118 Unit Photobooth', '58 Event Backdrops', 'Face Identity Lock', 'Brand Mockup Ready'].map((tag) => (
                <span
                  key={tag}
                  className="font-sans text-[11px] font-medium tracking-[0.1em] text-[#2b2b2bcc] uppercase border border-black/10 rounded-full px-3 py-1 bg-white"
                >
                  {tag}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Supported AIs */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.15 }} className="flex flex-wrap items-center gap-4 mb-10">
            <span className="font-sans text-[12px] text-[#2b2b2bcc] uppercase tracking-wide">
              Unduh aset terpilih, lalu lampirkan 3 gambar + prompt ke:
            </span>
            {[{ label: 'ChatGPT', href: 'https://chatgpt.com', logo: ASSETS.chatGptLogo }].map((ai) => (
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

          <div className="flex flex-col gap-6 mb-8">
            {/* 1. Photobooth Unit Picker */}
            <AssetGalleryPicker
              title="1. Unit Photobooth (IMAGE 1)"
              subtitle="Pilih unit photobooth dari folder aset brand Anda atau unggah unit sendiri."
              items={PHOTOBOOTH_UNITS}
              selectedAsset={selectedBooth}
              onSelect={setSelectedBooth}
              customUpload={uploads.booth}
              onCustomSelect={handleFileSelect('booth')}
              onCustomClear={handleFileClear('booth')}
              uploadLabel="Upload Unit Lain"
            />

            {/* 2. Person Upload */}
            <div className="rounded-[20px] border border-black/10 bg-white p-6 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.06)]">
              <div className="flex items-center gap-2 mb-4">
                <Camera className="w-4 h-4 text-[#2b2b2b]" aria-hidden="true" />
                <h2 className="font-sans text-[13px] font-medium text-[#2b2b2b] uppercase tracking-wider">
                  2. Foto Manusia / Klien (IMAGE 2)
                </h2>
              </div>
              <ImageUploadCard
                stepNumber="IMAGE 2"
                title="Foto Manusia (Subjek)"
                subtitle="Wajah akan dikunci 100% sesuai foto ini tanpa perubahan identitas."
                fileData={uploads.person}
                onFileSelect={handleFileSelect('person')}
                onFileClear={handleFileClear('person')}
                required
              />
            </div>

            {/* 3. Background Picker */}
            <AssetGalleryPicker
              title="3. Background Event (IMAGE 3)"
              subtitle="Pilih backdrop dari koleksi aset background atau unggah background event sendiri."
              items={PHOTOBOOTH_BACKGROUNDS}
              selectedAsset={selectedBg}
              onSelect={setSelectedBg}
              customUpload={uploads.bg}
              onCustomSelect={handleFileSelect('bg')}
              onCustomClear={handleFileClear('bg')}
              uploadLabel="Upload BG Lain"
            />
          </div>

          {/* Configuration Form */}
          <motion.form
            onSubmit={handleGenerate}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col gap-6 bg-white border border-black/10 rounded-[20px] p-8 md:p-10 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.06)]"
          >
            <div className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-[#2b2b2b]" aria-hidden="true" />
              <h2 className="font-sans text-[13px] font-medium text-[#2b2b2b] uppercase tracking-wider">
                Pengaturan Brand, Pose & Scene
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField label="Nama Brand / Teks Layar (Opsional)" hint="Kosongkan untuk mempertahankan tampilan layar asli aset">
                <input
                  type="text"
                  value={form.brandName}
                  onChange={(e) => setForm((f) => ({ ...f, brandName: e.target.value }))}
                  placeholder="Contoh: SOCIAL VIBE BOOTH"
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] placeholder:text-black/30 focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                />
              </FormField>
              <FormField label="Posisi Unit Photobooth">
                <select
                  value={form.boothPosition}
                  onChange={(e) => setForm((f) => ({ ...f, boothPosition: e.target.value }))}
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                >
                  {boothPositions.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </FormField>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField label="Jenis Subjek">
                <select
                  value={form.subjectType}
                  onChange={(e) => setForm((f) => ({ ...f, subjectType: e.target.value }))}
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                >
                  <option value="multi">Multi Subject (Pasangan / 2+ Orang)</option>
                  <option value="single">Single Subject (1 Orang)</option>
                </select>
              </FormField>
              <FormField label="Pose & Aktivitas di Photobooth">
                <select
                  value={form.posePreset}
                  onChange={(e) => setForm((f) => ({ ...f, posePreset: e.target.value }))}
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                >
                  {posePresets.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </FormField>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField label="Arah Wajah & Tatapan">
                <select
                  value={form.gazeDirection}
                  onChange={(e) => setForm((f) => ({ ...f, gazeDirection: e.target.value }))}
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                >
                  {gazeDirections.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="Pengaturan Pakaian">
                <select
                  value={form.clothingMode}
                  onChange={(e) => setForm((f) => ({ ...f, clothingMode: e.target.value }))}
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                >
                  {clothingModes.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </FormField>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <FormField label="Dekorasi Tambahan">
                <select
                  value={form.decorPreset}
                  onChange={(e) => setForm((f) => ({ ...f, decorPreset: e.target.value }))}
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                >
                  {decorPresets.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="Pencahayaan">
                <select
                  value={form.lightingMode}
                  onChange={(e) => setForm((f) => ({ ...f, lightingMode: e.target.value }))}
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                >
                  {lightingModes.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="Format Output">
                <select
                  value={form.format}
                  onChange={(e) => setForm((f) => ({ ...f, format: e.target.value }))}
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                >
                  {formats.map((fmt) => (
                    <option key={fmt}>{fmt}</option>
                  ))}
                </select>
              </FormField>
            </div>

            <div className="flex flex-col gap-3 rounded-[12px] border border-black/10 bg-[#f8f8f8] p-4">
              <label className="flex items-center justify-between gap-4 cursor-pointer">
                <div>
                  <span className="block font-sans text-[12px] font-medium text-[#2b2b2b] uppercase tracking-wider">
                    Angle Kamera Kedua (Prompt #2) — Opsional
                  </span>
                  <span className="block font-sans text-[12px] text-[#2b2b2bcc] mt-0.5">
                    Aktifkan jika ingin menghasilkan prompt ke-2 dengan sudut pengambilan gambar berbeda namun unit booth, subjek & background tetap sama.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={form.enableAltAngle}
                  onChange={(e) => setForm((f) => ({ ...f, enableAltAngle: e.target.checked }))}
                  className="h-5 w-5 shrink-0 accent-[#2b2b2b] cursor-pointer"
                />
              </label>
              {form.enableAltAngle && (
                <FormField label="Pilih Angle Kamera Kedua">
                  <select
                    value={form.altAngle}
                    onChange={(e) => setForm((f) => ({ ...f, altAngle: e.target.value }))}
                    className="w-full bg-white border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                  >
                    {Object.keys(ALT_ANGLE_SPECS).map((angle) => (
                      <option key={angle}>{angle}</option>
                    ))}
                  </select>
                </FormField>
              )}
            </div>

            <FormField label="Catatan Teknis Tambahan (Opsional)">
              <input
                type="text"
                value={form.technicalNotes}
                onChange={(e) => setForm((f) => ({ ...f, technicalNotes: e.target.value }))}
                placeholder="Contoh: Lantai beton industrial, efek flash lembut, atau warna bunga disesuaikan dengan tema..."
                className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] placeholder:text-black/30 focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
              />
            </FormField>

            {!canGenerate && (
              <p className="font-sans text-[12px] text-[#2b2b2bcc]">
                Pastikan Unit Photobooth, Foto Manusia (IMAGE 2), dan Background Event sudah terpilih atau terunggah untuk mengaktifkan tombol Generate.
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !canGenerate}
              className="group flex items-center justify-center gap-3 bg-[#2b2b2b] text-white rounded-[12px] py-4 px-8 font-sans text-[14px] font-medium tracking-wide uppercase transition-all hover:bg-black hover:scale-[1.01] active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
            >
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Sparkles className="w-4 h-4 text-white/70" />}
              Generate Photobooth Prompt
            </button>
          </motion.form>

          {prompt && (
            <>
              <PromptOutputCard
                id="photobooth-studio-prompt"
                title="Prompt #1 — Photobooth Brand Scene"
                content={prompt}
              />
              {altPrompt && (
                <PromptOutputCard
                  id="photobooth-studio-alt-prompt"
                  title={`Prompt #2 — Angle Berbeda (${form.altAngle})`}
                  content={altPrompt}
                />
              )}
            </>
          )}
        </div>
      </div>
    </Layout>
  )
}
