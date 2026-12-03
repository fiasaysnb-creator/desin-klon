import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { Center } from '@astryxdesign/core/Center'
import { Text } from '@astryxdesign/core/Text'

const HomePage = lazy(() => import('./pages/HomePage'))
const StyleClonePage = lazy(() => import('./pages/StyleClonePage'))
const PostinganPage = lazy(() => import('./pages/PostinganPage'))
const PoseSyncPage = lazy(() => import('./pages/PoseSyncPage'))
const SceneSwapPage = lazy(() => import('./pages/SceneSwapPage'))
const ImageReplacePage = lazy(() => import('./pages/ImageReplacePage'))
const PhotoboothStudioPage = lazy(() => import('./pages/PhotoboothStudioPage'))
const CarouselStudioPage = lazy(() => import('./pages/CarouselStudioPage'))
const CloneWebsitePage = lazy(() => import('./pages/CloneWebsitePage'))
const BikinCopyDesignPage = lazy(() => import('./pages/BikinCopyDesignPage'))
const ChatPage = lazy(() => import('./pages/ChatPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

const PAGE_TITLES = {
  '/': 'Social Vibe Media',
  '/style-clone': 'Style Clone',
  '/postingan': 'Postingan',
  '/pose-sync': 'Pose Sync',
  '/scene-swap': 'Scene Swap',
  '/image-replace': 'Image Replace',
  '/photobooth-studio': 'Photobooth Studio',
  '/carousel-studio': 'Carousel Studio',
  '/clone-website': 'Clone Website',
  '/bikin-copy-design': 'Bikin Copy Design',
  '/chat': 'PulseChat',
}

function PageTitle() {
  const { pathname } = useLocation()

  useEffect(() => {
    const title = PAGE_TITLES[pathname] || 'Halaman tidak ditemukan'
    document.title = title === 'Social Vibe Media' ? title : `${title} | Social Vibe Media`
  }, [pathname])

  return null
}

function ScrollToHash() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
      return undefined
    }

    const id = decodeURIComponent(hash.slice(1))
    let frame = 0
    let attempts = 0

    const scrollToTarget = () => {
      const target = document.getElementById(id)
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }
      // Halaman lazy dimuat setelah navigasi, jadi coba beberapa frame.
      if (attempts++ < 60) frame = requestAnimationFrame(scrollToTarget)
    }

    frame = requestAnimationFrame(scrollToTarget)
    return () => cancelAnimationFrame(frame)
  }, [pathname, hash])

  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <PageTitle />
      <ScrollToHash />
      <Suspense fallback={<Center minHeight="100vh"><Text>Memuat halaman...</Text></Center>}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/style-clone" element={<StyleClonePage />} />
          <Route path="/postingan" element={<PostinganPage />} />
          <Route path="/pose-sync" element={<PoseSyncPage />} />
          <Route path="/scene-swap" element={<SceneSwapPage />} />
          <Route path="/image-replace" element={<ImageReplacePage />} />
          <Route path="/photobooth-studio" element={<PhotoboothStudioPage />} />
          <Route path="/carousel-studio" element={<CarouselStudioPage />} />
          <Route path="/clone-website" element={<CloneWebsitePage />} />
          <Route path="/bikin-copy-design" element={<BikinCopyDesignPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
