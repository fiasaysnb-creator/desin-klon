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

const makePrompt = (form) => `# MASTER PROMPT: WEBSITE BUILDER & VISUAL REVERSE ENGINEERING

## WEBSITE BRIEF
${form.brief}

## BRAND / BUSINESS
${form.business || 'Use the brand details provided in the brief.'}

## TARGET AUDIENCE
${form.audience || 'Infer the primary audience from the brief.'}

## REFERENCE WEBSITE
${form.reference || 'No reference URL provided. Establish a distinct visual direction from the brief.'}

## REQUIRED PAGES AND FEATURES
${form.pages || 'Propose the essential pages and interactions for this business.'}

## VISUAL DIRECTION
${form.style || 'Create a polished, accessible design that fits the brand and audience.'}

## TECH STACK
${form.stack}

## BUILD REQUIREMENTS
- Start with a responsive layout and a clear information hierarchy.
- Match the reference structure only where it supports the new business goals.
- Use semantic HTML, accessible labels, visible keyboard focus, and descriptive image text.
- Build working navigation and interactive states; do not leave placeholder controls.
- Keep the implementation modular so new sections and pages can be added later.`

export default function CloneWebsitePage() {
  const [form, setForm] = useState({
    brief: '',
    business: '',
    audience: '',
    reference: '',
    pages: '',
    style: '',
    stack: 'React + Vite',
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
    if (!form.brief.trim()) {
      setFieldErrors({ brief: 'Masukkan brief website sebelum membuat prompt.' })
      formRef.current?.elements.namedItem('brief')?.focus()
      return
    }
    setFieldErrors({})
    setPrompt(makePrompt(form))
  }

  return (
    <ToolPage
      eyebrow="AI WEBSITE BUILDER & VISUAL REVERSE ENGINEERING"
      title="Clone Website"
      description="Susun brief, referensi, dan kebutuhan teknis menjadi master prompt website yang siap dikembangkan."
    >
      <form ref={formRef} onSubmit={handleSubmit} aria-labelledby="tool-heading">
        <Section variant="section" padding={6}>
          <VStack gap={5}>
            <TextArea
              label="Brief website"
              htmlName="brief"
              value={form.brief}
              onChange={update('brief')}
              description="Jelaskan tujuan website, produk atau layanan, dan hasil yang ingin dicapai."
              status={fieldErrors.brief ? { type: 'error', message: fieldErrors.brief } : undefined}
              placeholder="Contoh: Website untuk studio fotografi keluarga dengan pemesanan sesi online..."
              rows={5}
              width="100%"
              isRequired
            />
            <TextInput
              label="Nama brand atau bisnis"
              htmlName="business"
              value={form.business}
              onChange={update('business')}
              placeholder="Nama brand dan konteks singkat"
              width="100%"
              isOptional
            />
            <TextInput
              label="Target audiens"
              htmlName="audience"
              value={form.audience}
              onChange={update('audience')}
              placeholder="Siapa yang akan menggunakan website ini?"
              width="100%"
              isOptional
            />
            <TextInput
              label="URL website referensi"
              htmlName="reference"
              type="url"
              value={form.reference}
              onChange={update('reference')}
              placeholder="https://contoh.com"
              width="100%"
              isOptional
            />
            <TextArea
              label="Halaman dan fitur yang dibutuhkan"
              htmlName="pages"
              value={form.pages}
              onChange={update('pages')}
              placeholder="Contoh: Beranda, layanan, portofolio, booking, FAQ..."
              rows={3}
              width="100%"
              isOptional
            />
            <TextArea
              label="Arah visual"
              htmlName="style"
              value={form.style}
              onChange={update('style')}
              placeholder="Warna, suasana, tipografi, atau detail dari referensi yang perlu dipertahankan."
              rows={3}
              width="100%"
              isOptional
            />
            <Selector
              label="Tech stack"
              htmlName="stack"
              options={['React + Vite', 'Next.js', 'HTML, CSS, JavaScript']}
              value={form.stack}
              onChange={update('stack')}
              width="100%"
            />
            <Button
              label="Generate Master Prompt"
              type="submit"
              variant="primary"
              icon={<Sparkles aria-hidden="true" />}
            />
          </VStack>
        </Section>
      </form>
      <PromptResult key={prompt} prompt={prompt} />
    </ToolPage>
  )
}