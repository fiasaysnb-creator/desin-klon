import { useState, useCallback, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Copy, Check, ArrowLeft, Sparkles, ChevronDown, ChevronUp } from 'lucide-react'
import FormField from '../components/FormField'
import ImageUploadCard from '../components/ImageUploadCard'
import Layout from '../components/Layout'
import { copyToClipboard } from '../utils/clipboard'
import { ASSETS } from '../constants'

const REPLACE_PROMPT_TEMPLATE = (data, uploads) => {
  const refName = uploads.reference ? `[IMAGE 1: ${uploads.reference.file.name}]` : '[IMAGE 1: Gambar Referensi]'
  const personName = uploads.person ? `[IMAGE 2: ${uploads.person.file.name}]` : '[IMAGE 2: Foto Subjek Manusia]'
  const bgSource = uploads.background
    ? `[IMAGE 3: ${uploads.background.file.name}]`
    : data.backgroundMode

  const isMulti = data.subjectType === 'multi'
  const keepSubjectClothes = data.clothingMode === 'Pertahankan pakaian dari Foto Subjek (Image 2)'
  const formatInstruction =
    data.format === 'Ikuti Rasio Gambar Referensi (Direkomendasikan)'
      ? 'Match IMAGE 1’s exact aspect ratio and camera crop (e.g. if IMAGE 1 is landscape knee-up/mid-thigh framing, keep that exact landscape framing and crop).'
      : `${data.format} (Preserve IMAGE 1’s subject-to-camera distance and mid-thigh/waist crop without zooming out to full-body unless IMAGE 1 is full-body).`

  return `
# STRICT 3-IMAGE COMPOSITING & RE-POSE INSTRUCTION

Generate a single photorealistic image by strictly combining the 3 attached images according to their exact assigned roles below.

## STRICT ROLE ASSIGNMENT (DO NOT MIX ROLES)
- **IMAGE 1 (${refName}) — BASE SCENE, PROPS/ORNAMENTS & MICRO-POSE (LOCKED)**:
  - **LOCK** the entire scene layout, camera angle, camera distance/crop, and **ALL existing props, ornaments, and equipment** from IMAGE 1 in their exact positions and shapes (e.g. ornate mirror, wooden photobooth, bowl reflector light, textured panels).
  - **STRICT ANTI-HALLUCINATION**: DO NOT invent or add any new props/equipment (no studio umbrellas, no extra lights, no duplicate mini-booths), and DO NOT delete existing props like mirrors or panels.
  - **LOCK** every micro-pose detail from IMAGE 1: exact torso lean, exact shoulder tilt, exact position of **BOTH** left and right arms/hands, and exact **head turn & gaze direction** (e.g. if the left person looks at the right person, keep that exact gaze; if the right person raises an arm, keep that exact raised arm).
  - **ONLY remove/replace**: (a) the people, and (b) the plain wall/background behind the subjects and props.
- **IMAGE 2 (${personName}) — STRICT FACE IDENTITY LOCK${keepSubjectClothes ? ' & OUTFIT' : ''}**:
  - **HIGHEST PRIORITY — ZERO FACE ALTERATION**: Copy the **exact, unaltered faces** of the person(s) in IMAGE 2. Preserve 100% of their exact eye shape, eyebrows, nose, lips, smile/teeth, jawline, cheekbones, facial proportions, skin tone, makeup, and hair/headpiece.
  - **NEVER** blend, morph, average, beautify, or mix IMAGE 2’s faces with IMAGE 1’s original faces. IMAGE 1’s faces must be 100% discarded and replaced by IMAGE 2’s exact faces.
  - **CRITICAL: COMPLETELY DISCARD IMAGE 2's original pose, arm position, hand placement, and white studio background.** Re-pose the body/arms to match IMAGE 1 while keeping the faces 100% identical to IMAGE 2.
- **IMAGE 3 (${bgSource}) — FULL-BLEED NEW BACKDROP (EDGE-TO-EDGE)**:
  - Replace **100% of the background wall/environment** behind IMAGE 1's subjects and props with IMAGE 3, extending **full-bleed edge-to-edge** across the entire frame (far-left to far-right, top to bottom).
  - **CRITICAL: DO NOT paste IMAGE 3 as a rectangular inset/box in the center**, and **DO NOT leave any strips of IMAGE 1's original white wall** on the left or right edges.
  - Keep IMAGE 1's props and ornaments (panels, mirrors, booths, lights) cleanly layered in the foreground/midground in front of the full-width IMAGE 3 background.

## CONFIGURATION
- Subject Count: ${isMulti ? 'Multi-subject (2+ people — map left-to-right person positions, hand placements, and gaze directions strictly to IMAGE 1)' : 'Single subject (1 person)'}
- Outfit Rule: ${keepSubjectClothes ? 'Keep the exact outfit/attire from IMAGE 2, naturally re-draped and folded to fit IMAGE 1’s pose (including raised/lowered arms).' : 'Adopt the outfit style from IMAGE 1 while preserving IMAGE 2’s facial identity and body proportions.'}
- Lighting & Color Grading: ${data.lightingMode}
- Output Aspect Ratio & Crop: ${formatInstruction}
- Face & Gaze Direction: ${data.gazeDirection}
- Facial Expression: ${data.expressionMode}
- Pose & Hand Rule: ${data.poseStrictness}
- Custom Subject Notes: ${data.subjectNotes || 'Preserve 100% facial likeness, hair/headpiece, and skin tone from IMAGE 2 while strictly adopting the configured pose, hand placement, and gaze.'}

## STEP-BY-STEP EXECUTION
1. **RE-POSE SUBJECTS & SET FACE DIRECTION (HIGHEST PRIORITY)**:
   - Pose & Hand Rule: **${data.poseStrictness}**.
   - Face & Gaze Direction: **${data.gazeDirection}**.
   - Facial Expression: **${data.expressionMode}**.
   ${isMulti ? '- For multi-subject: apply the exact left-to-right pose, hand placement, and face/gaze direction specified above without reverting to IMAGE 2’s original static pose.' : ''}
   - Never leave the subjects in IMAGE 2’s original static pose.
2. **STRICT FACE IDENTITY LOCK (100% FAITHFUL TO IMAGE 2)**:
   - Every face in the output MUST be immediately and unmistakably recognizable as the exact person(s) from IMAGE 2 (${personName}).
   - Lock exact facial landmarks (eyes, nose, mouth, jawline, skin tone, makeup, and hair/headpiece) from IMAGE 2 without any facial drift, distortion, or blending with IMAGE 1’s faces.
   - Keep ${keepSubjectClothes ? 'original clothing details from IMAGE 2' : 'target clothing'}.
3. **COMPOSITE IMAGE 3 FULL-BLEED BEHIND IMAGE 1 PROPS & SUBJECTS**:
   - Replace 100% of the background behind the subjects and props with ${bgSource} spanning edge-to-edge across the entire image (no rectangular cutout/inset border, no leftover white wall strips from IMAGE 1).
   - Keep all IMAGE 1 ornaments, props, and foreground elements intact in front of the new background.
   - If IMAGE 1 contains a mirror or screen reflection, keep it consistent with the new subjects/background without duplicating props.
   - Generate realistic floor/prop contact shadows, ambient occlusion, and clean hair/edge blending (no cutout/sticker look).
4. **LIGHTING HARMONIZATION**:
   - Apply ${data.lightingMode} so skin tones, highlights, and rim lighting match the ambient light of IMAGE 3.

## TECHNICAL CONSTRAINTS
${data.technicalNotes || 'Photorealistic, ultra-high detail, natural skin texture, clean edges, zero hallucinated props, zero duplicate objects.'}
`.trim()
}

const ALT_ANGLE_SPECS = {
  'Side-Angle 45° Diagonal (Sudut Samping Dinamis)':
    'Reposition the camera ~40–45° diagonally to the left/front-left of the scene (three-quarter perspective), showing depth between the foreground props (photobooth/mirror), the subjects, and the full-bleed background.',
  'Low Angle (Dari Bawah — Terlihat Lebih Megah)':
    'Lower the camera to waist/hip height tilted slightly upward (low-angle shot ~15–20° upward), making the subjects and tall background florals/decor feel grand, heroic, and editorial.',
  'High Angle 30° (Dari Atas — Menangkap Set Lebih Luas)':
    'Elevate the camera slightly above eye level (~25–30° downward tilt), capturing the subjects, props, and floor/carpet perspective from an elevated candid angle.',
  'Medium Close-Up (Fokus Wajah, Ekspresi & Detail Pakaian)':
    'Move the camera closer (85mm portrait lens look, chest/waist-up framing with creamy shallow depth of field f/2.0), emphasizing facial expressions, traditional headpiece/outfit details, while keeping partial foreground props and blurred background.',
  'Wide Shot (Tarik Kamera Mundur — Tampilkan Dekorasi Penuh)':
    'Pull the camera back to a wider 24–28mm lens perspective, showing the full-body subjects, complete left-to-right props/ornaments, floor carpet, and expansive background environment.',
}

const ALT_ANGLE_PROMPT_TEMPLATE = (data, uploads) => {
  const refName = uploads.reference ? `[IMAGE 1: ${uploads.reference.file.name}]` : '[IMAGE 1: Gambar Referensi]'
  const personName = uploads.person ? `[IMAGE 2: ${uploads.person.file.name}]` : '[IMAGE 2: Foto Subjek Manusia]'
  const bgSource = uploads.background ? `[IMAGE 3: ${uploads.background.file.name}]` : data.backgroundMode
  const angleSpec = ALT_ANGLE_SPECS[data.altAngle] || ALT_ANGLE_SPECS['Side-Angle 45° Diagonal (Sudut Samping Dinamis)']
  const keepSubjectClothes = data.clothingMode === 'Pertahankan pakaian dari Foto Subjek (Image 2)'

  return `
# PROMPT #2 — ALTERNATE CAMERA ANGLE (${data.altAngle.toUpperCase()})

Re-shoot the exact same composited scene from a **DIFFERENT CAMERA ANGLE** while keeping the same subjects, poses, props, and background.

## CAMERA REPOSITIONING (PRIMARY CHANGE)
- **Target Camera Angle**: ${data.altAngle}
- **Camera Direction**: ${angleSpec}
- Keep realistic 3D perspective, parallax, and foreshortening across subjects, props, and background consistent with this new camera viewpoint.

## LOCKED SCENE ELEMENTS (DO NOT CHANGE)
1. **Subjects — STRICT FACE IDENTITY LOCK (from IMAGE 2: ${personName})**:
   - **ZERO FACE ALTERATION**: Keep 100% exact, unaltered facial identity from IMAGE 2 (exact eyes, eyebrows, nose, lips, jawline, cheekbones, skin tone, makeup, hair/headpiece) — never blend with IMAGE 1’s faces or alter facial structure.
   - Keep ${keepSubjectClothes ? 'original outfit from IMAGE 2' : 'outfit from IMAGE 1'}.
   - Maintain the **exact pose (${data.poseStrictness}), face/gaze direction (${data.gazeDirection}), and expression (${data.expressionMode})**, simply viewed from the new camera angle.
2. **Props & Ornaments (from IMAGE 1: ${refName})**:
   - Keep all existing props/ornaments from IMAGE 1 (mirrors, wooden photobooth, bowl reflector light, textured panels) in their 3D positions relative to the subjects, rendered accurately from the new camera perspective.
   - DO NOT invent new equipment (no umbrellas, no duplicate booths).
3. **Full-Bleed Background (from IMAGE 3: ${bgSource})**:
   - Use ${bgSource} as the full-bleed edge-to-edge background behind the subjects and props (no rectangular inset borders), adjusted naturally for the new camera angle and depth of field.
4. **Lighting & Output**:
   - Lighting: ${data.lightingMode}
   - Format: ${data.format}
   - Quality: Photorealistic, ultra-high detail, consistent shadows and skin texture.
`.trim()
}

function PromptOutputCard({ id, title, content, defaultExpanded = true }) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded)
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

export default function ImageReplacePage() {
  const [uploads, setUploads] = useState({
    reference: null,
    person: null,
    background: null,
  })
  const uploadsRef = useRef(uploads)

  useEffect(() => {
    uploadsRef.current = uploads
  }, [uploads])

  const [form, setForm] = useState({
    subjectType: 'single',
    gazeDirection: 'Ikuti Arah Tatapan Referensi (IMAGE 1)',
    expressionMode: 'Ikuti Ekspresi Referensi (IMAGE 1)',
    poseStrictness: 'Ikuti Pose & Posisi Tangan Referensi (IMAGE 1) 100%',
    subjectNotes: '',
    backgroundMode: 'Gunakan Foto Background Upload (Image 3)',
    clothingMode: 'Pertahankan pakaian dari Foto Subjek (Image 2)',
    lightingMode: 'Auto Match dengan Background Baru',
    format: 'Ikuti Rasio Gambar Referensi (Direkomendasikan)',
    enableAltAngle: false,
    altAngle: 'Side-Angle 45° Diagonal (Sudut Samping Dinamis)',
    technicalNotes: '',
  })

  const [prompt, setPrompt] = useState('')
  const [altPrompt, setAltPrompt] = useState('')
  const [loading, setLoading] = useState(false)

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
      return {
        ...prev,
        [key]: { file, previewUrl: URL.createObjectURL(file) },
      }
    })
  }

  const handleFileClear = (key) => () => {
    setUploads((prev) => {
      if (prev[key]?.previewUrl) URL.revokeObjectURL(prev[key].previewUrl)
      return { ...prev, [key]: null }
    })
  }

  const backgroundModes = [
    'Gunakan Foto Background Upload (Image 3)',
    'Pertahankan Background Referensi (Image 1)',
    'Transparan (PNG / Tanpa Background)',
    'Studio Putih Bersih',
    'Outdoor Natural Bokeh',
  ]

  const clothingModes = [
    'Pertahankan pakaian dari Foto Subjek (Image 2)',
    'Ikuti gaya pakaian dari Referensi (Image 1)',
  ]

  const lightingModes = [
    'Auto Match dengan Background Baru',
    'Ikuti Pencahayaan Referensi (Image 1)',
    'Natural Daylight Soft',
    'Studio Dramatic Rim Light',
    'Golden Hour Warm',
  ]

  const formats = [
    'Ikuti Rasio Gambar Referensi (Direkomendasikan)',
    'Portrait 4:5 (1080×1350px)',
    'Portrait 2:3',
    'Square 1:1 (1080×1080px)',
    'Landscape 16:9 (1920×1080px)',
    'Story 9:16 (1080×1920px)',
  ]

  const gazeDirections = [
    'Ikuti Arah Tatapan Referensi (IMAGE 1)',
    'Semua Menghadap Kamera',
    'Subjek Kiri Menoleh ke Kanan, Subjek Kanan ke Kamera',
    'Subjek Kanan Menoleh ke Kiri, Subjek Kiri ke Kamera',
    'Saling Bertatapan Satu Sama Lain',
    'Menghadap Serong Kiri (3/4 Left)',
    'Menghadap Serong Kanan (3/4 Right)',
  ]

  const expressionModes = [
    'Ikuti Ekspresi Referensi (IMAGE 1)',
    'Senyum Lebar / Bahagia Natural',
    'Senyum Tipis / Elegan & Kalem',
    'Tertawa Ceria / Candid',
    'Serius / Editorial High-Fashion',
  ]

  const poseStrictnessOptions = [
    'Ikuti Pose & Posisi Tangan Referensi (IMAGE 1) 100%',
    'Ikuti Pose Utama Referensi, Posisi Tangan Lebih Rileks',
    'Saling Bergandengan / Merangkul (Tetap di Komposisi Referensi)',
  ]

  const canGenerate = Boolean(uploads.reference && uploads.person)

  const handleGenerate = async (e) => {
    e.preventDefault()
    if (!canGenerate) return
    setLoading(true)
    await new Promise((r) => setTimeout(r, 800))
    setPrompt(REPLACE_PROMPT_TEMPLATE(form, uploads))
    setAltPrompt(form.enableAltAngle ? ALT_ANGLE_PROMPT_TEMPLATE(form, uploads) : '')
    setLoading(false)
  }

  return (
    <Layout>
      <div className="min-h-screen pt-28 pb-20 px-6">
        <div className="max-w-4xl mx-auto">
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
              (AI SUBJECT & BACKGROUND REPLACEMENT SYSTEM)
            </p>
            <h1
              className="font-serif text-[48px] md:text-[72px] leading-[0.9] tracking-[-0.04em] text-[#2b2b2b] mb-4"
              style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
            >
              Image Replace
            </h1>
            <p className="font-sans text-[15px] text-[#2b2b2bcc] leading-relaxed max-w-xl mb-6">
              Upload gambar referensi, foto manusia pengganti, dan foto background baru untuk menghasilkan master prompt komposisi AI yang presisi dan natural.
            </p>

            <div className="flex flex-wrap gap-3 mb-10">
              {['3-Image Compositing', 'Face & Identity Lock', 'Background Swap', 'Lighting Harmonization'].map((tag) => (
                <span
                  key={tag}
                  className="font-sans text-[11px] font-medium tracking-[0.1em] text-[#2b2b2bcc] uppercase border border-black/10 rounded-full px-3 py-1 bg-white"
                >
                  {tag}
                </span>
              ))}
            </div>
          </motion.div>

          {/* 3-Image Upload Grid */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mb-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <ImageUploadCard
                stepNumber="01"
                title="Gambar Referensi"
                subtitle="Acuan pose, framing & komposisi"
                required
                fileData={uploads.reference}
                onFileSelect={handleFileSelect('reference')}
                onFileClear={handleFileClear('reference')}
              />
              <ImageUploadCard
                stepNumber="02"
                title="Foto Manusia (Subjek)"
                subtitle="Orang pengganti yang akan dimasukkan"
                required
                fileData={uploads.person}
                onFileSelect={handleFileSelect('person')}
                onFileClear={handleFileClear('person')}
              />
              <ImageUploadCard
                stepNumber="03"
                title="Foto Background"
                subtitle="Latar belakang baru pengganti"
                fileData={uploads.background}
                onFileSelect={handleFileSelect('background')}
                onFileClear={handleFileClear('background')}
              />
            </div>
          </motion.div>

          {/* Subject Type Selector */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-6">
            <div className="grid grid-cols-2 gap-4">
              {[
                { value: 'single', label: 'Single Subject', img: ASSETS.singleSubject, desc: '1 orang' },
                { value: 'multi', label: 'Multi Subject', img: ASSETS.multiSubject, desc: '2+ orang' },
              ].map((opt) => {
                const isSelected = form.subjectType === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, subjectType: opt.value }))}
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

          {/* Configuration Form */}
          <motion.form
            onSubmit={handleGenerate}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col gap-6 bg-white border border-black/10 rounded-[20px] p-8 md:p-10 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.06)]"
          >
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
              <FormField label="Ekspresi Wajah">
                <select
                  value={form.expressionMode}
                  onChange={(e) => setForm((f) => ({ ...f, expressionMode: e.target.value }))}
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                >
                  {expressionModes.map((ex) => (
                    <option key={ex}>{ex}</option>
                  ))}
                </select>
              </FormField>
            </div>

            <FormField label="Pengaturan Pose & Tangan">
              <select
                value={form.poseStrictness}
                onChange={(e) => setForm((f) => ({ ...f, poseStrictness: e.target.value }))}
                className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
              >
                {poseStrictnessOptions.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </FormField>

            <FormField
              label="Instruksi Penyesuaian Subjek"
              hint="Opsional — detail tambahan seperti ekspresi, arah pandangan, atau penyesuaian baju"
            >
              <textarea
                value={form.subjectNotes}
                onChange={(e) => setForm((f) => ({ ...f, subjectNotes: e.target.value }))}
                placeholder="Contoh: Pastikan wajah menghadap kamera dengan senyum natural, pertahankan gaya rambut dan kacamata subjek..."
                rows={3}
                className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] placeholder:text-black/30 focus:outline-none focus:ring-1 focus:ring-black/20 transition-all resize-none"
              />
            </FormField>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField label="Mode Background">
                <select
                  value={form.backgroundMode}
                  onChange={(e) => setForm((f) => ({ ...f, backgroundMode: e.target.value }))}
                  className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
                >
                  {backgroundModes.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="Preservasi Pakaian">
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField label="Pencahayaan & Color Grading">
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
                    Aktifkan jika ingin menghasilkan prompt ke-2 dengan sudut pengambilan gambar berbeda namun subjek, pose, ornamen & background tetap sama.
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

            <FormField label="Catatan Teknis Tambahan" hint="Opsional — misal efek bokeh, bayangan lantai, atau tone warna">
              <input
                type="text"
                value={form.technicalNotes}
                onChange={(e) => setForm((f) => ({ ...f, technicalNotes: e.target.value }))}
                placeholder="Contoh: Tambahkan depth of field f/2.8 dan soft shadow di lantai..."
                className="w-full bg-[#f8f8f8] border border-black/10 focus:border-black/30 rounded-[12px] p-4 text-[14px] text-[#2b2b2b] placeholder:text-black/30 focus:outline-none focus:ring-1 focus:ring-black/20 transition-all"
              />
            </FormField>

            {!canGenerate && (
              <p className="font-sans text-[12px] text-[#2b2b2bcc]">
                Upload minimal <strong>Gambar Referensi</strong> dan <strong>Foto Manusia (Subjek)</strong> untuk mengaktifkan tombol generate.
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !canGenerate}
              className="group flex items-center justify-center gap-3 bg-[#2b2b2b] text-white rounded-[12px] py-4 px-8 font-sans text-[14px] font-medium tracking-wide uppercase transition-all hover:bg-black hover:scale-[1.01] active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4 text-white/70" />
              )}
              Generate Image Replace Prompt
            </button>
          </motion.form>

          {prompt && (
            <>
              <PromptOutputCard
                id="image-replace-prompt"
                title="Prompt #1 — Angle Sesuai Referensi"
                content={prompt}
                defaultExpanded
              />
              {altPrompt && (
                <PromptOutputCard
                  id="image-replace-alt-prompt"
                  title={`Prompt #2 — Angle Berbeda (${form.altAngle})`}
                  content={altPrompt}
                  defaultExpanded
                />
              )}
            </>
          )}
        </div>
      </div>
    </Layout>
  )
}
