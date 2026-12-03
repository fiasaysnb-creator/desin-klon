import { useRef, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { Button } from '@astryxdesign/core/Button'
import { Section } from '@astryxdesign/core/Section'
import { Selector } from '@astryxdesign/core/Selector'
import { TextArea } from '@astryxdesign/core/TextArea'
import { TextInput } from '@astryxdesign/core/TextInput'
import { VStack } from '@astryxdesign/core/VStack'
import PromptResult from '../components/PromptResult'
import ToolPage from '../components/ToolPage'

const makePrompt = (form) => `# MASTER PROMPT: COPY DESIGN GENERATOR

## PRODUK / LAYANAN
${form.product}

## TARGET AUDIENS
${form.audience}

## TUJUAN KAMPANYE
${form.objective}

## FORMAT MEDIA
${form.format}

## TONE OF VOICE
${form.tone}

## PENAWARAN / INFORMASI PENTING
${form.offer || 'Gunakan hanya informasi yang tersedia; jangan mengarang klaim atau diskon.'}

## CALL TO ACTION
${form.cta || 'Sarankan CTA yang relevan dan spesifik.'}

## CATATAN TAMBAHAN
${form.notes || 'Tidak ada catatan tambahan.'}

## OUTPUT
Buat copy desain dalam empat bagian: HOOK, BODY, CTA, dan CATATAN VISUAL DESAINER. Sesuaikan panjang copy dengan format media, utamakan keterbacaan, dan jangan membuat klaim produk yang tidak didukung brief.`

export default function BikinCopyDesignPage() {
  const [form, setForm] = useState({
    product: '',
    audience: '',
    objective: 'Meningkatkan awareness',
    format: 'Instagram Feed',
    tone: 'Profesional dan hangat',
    offer: '',
    cta: '',
    notes: '',
  })
  const [prompt, setPrompt] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const formRef = useRef(null)
  const update = (field) => (value) => {
    setForm((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => ({ ...current, [field]: '' }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const errors = {
      product: form.product.trim() ? '' : 'Masukkan produk atau layanan yang akan dipromosikan.',
      audience: form.audience.trim() ? '' : 'Tentukan target audiens untuk copy ini.',
    }
    setFieldErrors(errors)
    const firstInvalidField = Object.keys(errors).find((field) => errors[field])
    if (firstInvalidField) {
      formRef.current?.elements.namedItem(firstInvalidField)?.focus()
      return
    }
    setPrompt(makePrompt(form))
  }

  return (
    <ToolPage
      eyebrow="HOOK × BODY × CTA × CATATAN VISUAL DESAINER"
      title="Bikin Copy Design"
      description="Siapkan arahan copy untuk desain marketing dengan struktur yang jelas dan sesuai media."
    >
      <form ref={formRef} onSubmit={handleSubmit} aria-labelledby="tool-heading">
        <Section variant="section" padding={6}>
          <VStack gap={5}>
            <TextArea
              label="Produk atau layanan"
              htmlName="product"
              value={form.product}
              onChange={update('product')}
              description="Sertakan manfaat dan fakta produk yang boleh digunakan."
              status={fieldErrors.product ? { type: 'error', message: fieldErrors.product } : undefined}
              placeholder="Jelaskan produk, manfaat utama, dan pembeda yang sudah terverifikasi."
              rows={4}
              width="100%"
              isRequired
            />
            <TextInput
              label="Target audiens"
              htmlName="audience"
              value={form.audience}
              onChange={update('audience')}
              status={fieldErrors.audience ? { type: 'error', message: fieldErrors.audience } : undefined}
              placeholder="Contoh: Pemilik usaha kecil yang baru mulai berjualan online"
              width="100%"
              isRequired
            />
            <Selector
              label="Tujuan kampanye"
              htmlName="objective"
              options={['Meningkatkan awareness', 'Mendapatkan leads', 'Mendorong penjualan', 'Mengumumkan produk baru']}
              value={form.objective}
              onChange={update('objective')}
              width="100%"
            />
            <Selector
              label="Format media"
              htmlName="format"
              options={['Instagram Feed', 'Instagram Story', 'Carousel Instagram', 'Poster atau flyer', 'Banner digital', 'Landing page']}
              value={form.format}
              onChange={update('format')}
              width="100%"
            />
            <Selector
              label="Tone of voice"
              htmlName="tone"
              options={['Profesional dan hangat', 'Kasual dan fun', 'Inspiratif', 'Langsung dan persuasif', 'Edukatif']}
              value={form.tone}
              onChange={update('tone')}
              width="100%"
            />
            <TextArea
              label="Penawaran atau informasi penting"
              htmlName="offer"
              value={form.offer}
              onChange={update('offer')}
              placeholder="Harga, periode promo, syarat, atau detail lain yang sudah pasti."
              rows={3}
              width="100%"
              isOptional
            />
            <TextInput
              label="CTA yang diinginkan"
              htmlName="cta"
              value={form.cta}
              onChange={update('cta')}
              placeholder="Contoh: Pesan sekarang melalui WhatsApp"
              width="100%"
              isOptional
            />
            <TextArea
              label="Catatan visual untuk desainer"
              htmlName="notes"
              value={form.notes}
              onChange={update('notes')}
              placeholder="Warna, aset wajib, komposisi, atau batasan brand."
              rows={3}
              width="100%"
              isOptional
            />
            <Button
              label="Generate Copy Design"
              type="submit"
              variant="primary"
              icon={<Sparkles aria-hidden="true" />}
            />
          </VStack>
        </Section>
      </form>
      <PromptResult key={prompt} prompt={prompt} title="Hasil Prompt Copy Design" />
    </ToolPage>
  )
}