import { useState } from 'react'
import { Check, ChevronDown, ChevronUp, Copy } from 'lucide-react'
import { Button } from '@astryxdesign/core/Button'
import { Heading } from '@astryxdesign/core/Heading'
import { HStack } from '@astryxdesign/core/HStack'
import { Section } from '@astryxdesign/core/Section'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'

export default function PromptResult({ prompt, title = 'Hasil Master Prompt' }) {
  const [isExpanded, setIsExpanded] = useState(true)
  const [copyStatus, setCopyStatus] = useState('')

  if (!prompt) return null

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt)
      setCopyStatus('Prompt berhasil disalin.')
    } catch {
      setCopyStatus('Clipboard tidak tersedia. Pilih dan salin prompt secara manual.')
    }
  }

  return (
    <Section variant="muted" padding={6}>
      <VStack gap={4}>
        <HStack gap={3} justify="between" align="center" wrap="wrap">
          <Heading level={2}>{title}</Heading>
          <HStack gap={2} wrap="wrap">
            <Button
              label="Salin prompt"
              variant="secondary"
              icon={copyStatus === 'Prompt berhasil disalin.' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
              clickAction={handleCopy}
            />
            <Button
              label={isExpanded ? 'Sembunyikan' : 'Tampilkan'}
              variant="ghost"
              icon={isExpanded ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}
              aria-expanded={isExpanded}
              aria-controls="prompt-result-text"
              onClick={() => setIsExpanded((expanded) => !expanded)}
            />
          </HStack>
        </HStack>
        {isExpanded && (
          <Text
            id="prompt-result-text"
            as="p"
            type="code"
            style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
          >
            {prompt}
          </Text>
        )}
        <Text as="p" type="supporting" role="status" aria-live="polite">{copyStatus}</Text>
      </VStack>
    </Section>
  )
}