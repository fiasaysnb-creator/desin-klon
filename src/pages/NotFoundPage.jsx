import { Button } from '@astryxdesign/core/Button'
import { Heading } from '@astryxdesign/core/Heading'
import { Section } from '@astryxdesign/core/Section'
import { Text } from '@astryxdesign/core/Text'
import { VStack } from '@astryxdesign/core/VStack'
import Layout from '../components/Layout'

export default function NotFoundPage() {
  return (
    <Layout>
      <Section width="100%" maxWidth="100%" paddingInline={6} paddingBlock={12} variant="transparent">
        <VStack gap={4}>
          <Text type="label" color="secondary">404</Text>
          <Heading level={1} type="display-1">Halaman tidak ditemukan</Heading>
          <Text color="secondary">Alamat yang dibuka tidak tersedia di Social Vibe Media.</Text>
          <Button label="Kembali ke beranda" href="/" variant="primary" />
        </VStack>
      </Section>
    </Layout>
  )
}