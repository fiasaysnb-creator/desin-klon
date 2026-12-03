import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ASSETS } from '../constants'

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { label: 'HOME', to: '/' },
    { label: 'FEATURED TOOLS', to: '/#works' },
    { label: 'ABOUT PLATFORM', to: '/#about' },
  ]

  const closeMenu = () => setMenuOpen(false)

  return (
    <>
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? 'bg-[#f6f6f6]/90 backdrop-blur-md border-b border-black/5 shadow-sm' : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex-shrink-0">
            <img
              src={ASSETS.logo}
              alt="Social Vibe Media"
              className="h-10 md:h-12 w-auto max-w-[200px] object-contain block select-none"
            />
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8 font-sans text-[13px] tracking-normal text-[#2b2b2bcc]">
            {navLinks.map((link) => (
              <Link key={link.label} to={link.to} className="hover:text-[#2b2b2b] transition-colors uppercase">
                {link.label}
              </Link>
            ))}
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 group relative z-[70]"
            aria-label="Toggle menu"
          >
            <div className={`w-6 h-[2px] bg-[#2b2b2b] transition-all duration-300 ${menuOpen ? 'rotate-45 translate-y-[3px]' : 'mb-1.5'}`} />
            <div className={`w-6 h-[2px] bg-[#2b2b2b] transition-all duration-300 ${menuOpen ? '-rotate-45 -translate-y-[1px]' : ''}`} />
          </button>
        </div>
      </motion.nav>

      {/* Mobile menu overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[55] bg-white/95 backdrop-blur-md md:hidden pt-32 px-8 flex flex-col gap-8"
          >
            <div className="flex flex-col gap-6 font-sans text-[24px] tracking-tight text-[#2b2b2b]">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={closeMenu}
                  className="hover:text-black transition-colors uppercase py-2 border-b border-black/10"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                to="/chat"
                onClick={closeMenu}
                className="hover:text-black transition-colors uppercase py-2 border-b border-black/10"
              >
                PULSECHAT
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
