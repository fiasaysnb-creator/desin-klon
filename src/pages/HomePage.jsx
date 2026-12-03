import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { TOOLS, ASSETS } from '../constants'
import Layout from '../components/Layout'

// Hero Section
function HeroSection() {
  return (
    <section className="min-h-screen relative flex flex-col items-center justify-center pt-24 pb-12 px-6 overflow-hidden">
      {/* Noise background */}
      <div
        className="absolute inset-0 z-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'repeat',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto w-full">
        {/* Eyebrow label */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex justify-center mb-12"
        >
          <span className="font-sans text-[11px] md:text-[13px] font-medium tracking-[0.2em] text-[#2b2b2bcc] uppercase border border-black/10 rounded-full px-4 py-1.5">
            (AI CREATIVE TOOLS PLATFORM)
          </span>
        </motion.div>

        {/* Main title */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-center"
        >
          <h1
            className="font-serif text-[64px] sm:text-[80px] md:text-[112px] lg:text-[128px] leading-[0.88] tracking-[-0.04em] text-[#2b2b2b]"
            style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
          >
            Social
            <br />
            <span className="italic">Vibe</span>
            <br />
            Media
          </h1>
        </motion.div>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="text-center font-sans text-[14px] md:text-[16px] text-[#2b2b2bcc] mt-8 max-w-md mx-auto leading-relaxed"
        >
          Turning ideas into refined digital experiences — powered by AI tools.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10"
        >
          <a
            href="#works"
            onClick={e => { e.preventDefault(); document.getElementById('works')?.scrollIntoView({ behavior: 'smooth' }) }}
            className="group flex items-center gap-2 bg-[#2b2b2b] text-white rounded-[12px] py-3.5 px-8 font-sans text-[13px] font-medium tracking-wide uppercase transition-all hover:bg-black hover:scale-[1.02] active:scale-95 shadow-sm"
          >
            Explore Tools
            <ArrowUpRight className="w-4 h-4 text-white/70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
          <Link
            to="/chat"
            className="flex items-center gap-2 border border-black/15 rounded-[12px] py-3.5 px-8 font-sans text-[13px] font-medium tracking-wide uppercase transition-all hover:border-black/40 hover:scale-[1.02] active:scale-95 text-[#2b2b2b]"
          >
            PulseChat
          </Link>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="font-sans text-[11px] tracking-[0.2em] uppercase text-[#2b2b2b]/40">Scroll</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-[1px] h-8 bg-[#2b2b2b]/20"
        />
      </motion.div>
    </section>
  )
}

// Featured Tools Section
function FeaturedToolsSection() {
  return (
    <section id="works" className="py-24 border-t border-black/10">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-24 relative">
          <div className="flex flex-col items-center mx-auto md:mx-0 text-center md:text-left">
            <h2
              className="font-serif italic text-[60px] md:text-[100px] leading-[0.8] tracking-[-0.04em] text-[#2b2b2b]"
              style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
            >
              Featured
            </h2>
            <h2
              className="font-serif italic text-[60px] md:text-[100px] leading-[0.8] tracking-[-0.04em] text-[#2b2b2b] md:ml-16"
              style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
            >
              Tools
            </h2>
          </div>
          <p className="text-[11px] md:text-[13px] font-sans font-medium tracking-[0.2em] text-[#2b2b2bcc] uppercase max-w-[200px] text-center md:text-right mt-8 md:mt-0">
            (EXPLORE OUR AI TOOLS)
          </p>
        </div>

        {/* Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-x-10 md:gap-y-20">
          {TOOLS.map((tool, i) => (
            <motion.div
              key={tool.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
            >
              {tool.external ? (
                <a href={tool.link} target="_blank" rel="noopener noreferrer" className="group block">
                  <ToolCard tool={tool} />
                </a>
              ) : (
                <Link to={tool.link} className="group block">
                  <ToolCard tool={tool} />
                </Link>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function ToolCard({ tool }) {
  return (
    <div className="flex flex-col gap-4">
      {/* Image */}
      <div className="relative aspect-[4/3] rounded-[12px] overflow-hidden bg-[#f0f0f0] border border-black/5">
        <img
          src={tool.image}
          alt={tool.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {tool.isNew && (
          <div className="absolute top-3 right-3 bg-[#2b2b2b] text-white text-[10px] font-sans font-bold tracking-[0.15em] uppercase px-3 py-1 rounded-full">
            NEW
          </div>
        )}
      </div>
      {/* Meta */}
      <div>
        <p className="font-sans text-[11px] font-medium tracking-[0.15em] text-[#2b2b2bcc] uppercase mb-1">
          {tool.id} — {tool.category}
        </p>
        <h3 className="font-serif text-[22px] text-[#2b2b2b] group-hover:translate-x-1 transition-transform duration-300">
          {tool.title}
        </h3>
      </div>
    </div>
  )
}

// About Section
function AboutSection() {
  return (
    <section id="about" className="py-32 bg-[#f6f6f6] border-t border-black/10">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-24 items-start">
        {/* Left: Text */}
        <div className="flex flex-col gap-12 z-10">
          <p className="font-sans text-[11px] md:text-[13px] font-medium tracking-[0.2em] text-[#2b2b2bcc] uppercase">
            (ABOUT PLATFORM)
          </p>
          <div className="flex flex-col gap-4 mt-6">
            <motion.h3
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="font-serif text-[48px] md:text-[56px] leading-[1.0] tracking-[-0.03em] text-[#2b2b2b]"
              style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
            >
              Platform AI untuk{' '}
              <span className="italic">kreator</span>{' '}
              & desainer digital
            </motion.h3>
          </div>
          <div className="flex flex-col gap-8 text-xl md:text-xl leading-relaxed text-[#2b2b2b]/80">
            {[
              'Platform ini membantu Anda membuat prompt AI profesional untuk menghasilkan desain berkualitas tinggi dengan lebih cepat dan konsisten.',
              'Setiap tools telah dirancang menggunakan prompt framework yang telah dioptimalkan sehingga mampu menghasilkan output visual premium tanpa harus menyusun prompt secara manual.',
              'Pilih tools yang dibutuhkan, masukkan konten Anda, lalu generate prompt siap pakai hanya dalam beberapa detik.',
            ].map((text, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: i * 0.2 }}
                className="text-[16px]"
              >
                {text}
              </motion.p>
            ))}
          </div>
        </div>

        {/* Right: Image mockup */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="flex flex-col gap-6 md:pt-48 self-start"
        >
          <div className="relative rounded-[20px] md:rounded-[22px] overflow-hidden border border-black/5 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.1)] bg-white">
            <img
              src={ASSETS.desktopMockup}
              alt="Platform Desktop"
              className="w-full h-auto object-cover"
            />
          </div>
          <div className="relative rounded-[20px] md:rounded-[22px] overflow-hidden border border-black/5 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.1)] bg-white ml-6">
            <img
              src={ASSETS.appMockup}
              alt="Platform Mobile"
              className="w-full h-auto object-cover"
            />
          </div>
        </motion.div>
      </div>
    </section>
  )
}

// Featured AI Tools Detail Section
function FeaturedAISection() {
  const featured = TOOLS.slice(0, 3)

  return (
    <section className="py-32 border-t border-black/10">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col items-center text-center gap-6 mb-24">
          <p className="font-sans text-[11px] md:text-[13px] font-medium tracking-[0.2em] text-[#2b2b2bcc] uppercase">
            (FEATURED TOOLS)
          </p>
          <h2
            className="font-serif italic text-[60px] md:text-[100px] leading-[0.8] tracking-[-0.04em] text-[#2b2b2b]"
            style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
          >
            Featured
            <br />AI
            <br />Tools
          </h2>
        </div>

        <div className="flex flex-col items-center gap-12 md:gap-24 w-full max-w-3xl mx-auto">
          {featured.map((tool, i) => (
            <motion.div
              key={tool.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: i * 0.2 }}
              className="w-full"
            >
              <div className="flex flex-col gap-8 w-full border border-black/10 bg-white/50 p-8 md:p-12 rounded-[12px] group hover:-translate-y-2 hover:shadow-[0_12px_40px_-12px_rgba(0,0,0,0.1)] transition-all duration-300">
                <div className="flex flex-col gap-2">
                  <h4 className="font-sans text-[11px] md:text-[13px] font-medium tracking-[0.2em] text-[#2b2b2bcc] uppercase">
                    {tool.subtitle}
                  </h4>
                  <h3
                    className="font-serif text-[32px] md:text-[40px] text-[#2b2b2b]"
                    style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
                  >
                    {tool.title}
                  </h3>
                </div>
                <p className="font-sans text-[14px] md:text-[16px] text-[#2b2b2bcc] leading-relaxed">
                  {tool.description}
                </p>
                <Link
                  to={tool.link}
                  className="group/btn self-start flex items-center gap-2 bg-[#2b2b2b] text-white rounded-[12px] py-3 px-6 font-sans text-[13px] font-medium tracking-wide uppercase transition-all hover:bg-black hover:scale-[1.02] active:scale-95"
                >
                  Buka Tool
                  <ArrowUpRight className="w-4 h-4 text-white/70 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// Footer
function Footer() {
  return (
    <footer className="border-t border-black/10 py-12 px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col items-center md:items-start gap-2">
          <img
            src={ASSETS.logo}
            alt="Social Vibe Media"
            className="h-8 w-auto object-contain block select-none opacity-70"
          />
          <p className="font-sans text-[12px] text-[#2b2b2bcc]">
            © 2026 Social Vibe Media. All rights reserved.
          </p>
        </div>
        <div className="flex items-center gap-6 font-sans text-[12px] tracking-wide uppercase text-[#2b2b2bcc]">
          <a href="#works" onClick={e => { e.preventDefault(); document.getElementById('works')?.scrollIntoView({ behavior: 'smooth' }) }} className="hover:text-[#2b2b2b] transition-colors cursor-pointer">Tools</a>
          <a href="#about" onClick={e => { e.preventDefault(); document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' }) }} className="hover:text-[#2b2b2b] transition-colors cursor-pointer">About</a>
          <Link to="/chat" className="hover:text-[#2b2b2b] transition-colors">PulseChat</Link>
        </div>
      </div>
    </footer>
  )
}

export default function HomePage() {
  return (
    <Layout>
      <HeroSection />
      <FeaturedToolsSection />
      <AboutSection />
      <FeaturedAISection />
      <Footer />
    </Layout>
  )
}
