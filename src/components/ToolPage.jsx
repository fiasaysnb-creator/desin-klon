import { ArrowLeft } from 'lucide-react'
import { Button } from '@astryxdesign/core/Button'
import { Section } from '@astryxdesign/core/Section'
import { Text } from '@astryxdesign/core/Text'
import { Heading } from '@astryxdesign/core/Heading'
import { VStack } from '@astryxdesign/core/VStack'
import Layout from './Layout'

export default function ToolPage({ eyebrow, title, description, children }) {
  return (
    <Layout>
      <Section width="100%" maxWidth="100%" paddingInline={6} paddingBlock={12} variant="transparent">
        <VStack gap={6}>
          <Button href="/" label="Kembali" variant="ghost" icon={<ArrowLeft aria-hidden="true" />} />
          <VStack gap={2}>
            <Text type="label" color="secondary">{eyebrow}</Text>
            <Heading id="tool-heading" level={1} type="display-1">{title}</Heading>
            <Text type="large" color="secondary">{description}</Text>
          </VStack>
          {children}
        </VStack>
      </Section>
    </Layout>
  )
}