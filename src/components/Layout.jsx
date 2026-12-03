import Navbar from './Navbar'

export default function Layout({ children, className = '' }) {
  return (
    <div className={`min-h-screen bg-[#f6f6f6] text-[#2b2b2b] ${className}`}>
      <Navbar />
      <main>{children}</main>
    </div>
  )
}
