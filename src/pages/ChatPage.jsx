import { ArrowUpRight, MessageCircle } from 'lucide-react'
import { Button } from '@astryxdesign/core/Button'
import { Heading } from '@astryxdesign/core/Heading'
import { Section } from '@astryxdesign/core/Section'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'
import ToolPage from '../components/ToolPage'

export default function ChatPage() {
  return (
    <ToolPage
      eyebrow="REAL-TIME COMMUNITY CHAT"
      title="PulseChat"
      description="Ruang percakapan Social Vibe berjalan sebagai layanan terpisah."
    >
      <Section variant="section" padding={6}>
        <VStack gap={4}>
          <MessageCircle aria-hidden="true" />
          <Heading level={2}>Lanjutkan ke PulseChat</Heading>
          <Text color="secondary">
            PulseChat memakai akun dan layanan real-time tersendiri. Buka aplikasi chat untuk masuk atau membuat akun.
          </Text>
          <Button
            label="Buka PulseChat"
            href="https://chat.socialvibemedia.my.id/"
            target="_blank"
            rel="noopener noreferrer"
            variant="primary"
            icon={<ArrowUpRight aria-hidden="true" />}
          />
        </VStack>
      </Section>
    </ToolPage>
  )
}