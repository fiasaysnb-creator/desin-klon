import { useRef, useState } from 'react'
import { Upload, X, RefreshCw } from 'lucide-react'

function formatBytes(bytes) {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function ImageUploadCard({
  stepNumber,
  title,
  subtitle,
  required = false,
  fileData,
  onFileSelect,
  onFileClear,
}) {
  const inputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleFiles = (files) => {
    const file = files?.[0]
    if (!file || !file.type.startsWith('image/')) return
    onFileSelect(file)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    handleFiles(e.dataTransfer.files)
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setIsDragging(true)
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`relative rounded-[16px] border bg-white p-4 flex flex-col gap-3 transition-all ${
        isDragging
          ? 'border-[#2b2b2b] ring-2 ring-[#2b2b2b]/20 bg-[#f8f8f8]'
          : fileData
          ? 'border-[#2b2b2b] ring-1 ring-[#2b2b2b]'
          : 'border-black/10 hover:border-black/30'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files)
          e.target.value = ''
        }}
      />

      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="font-sans text-[10px] font-medium tracking-[0.15em] text-[#2b2b2bcc] uppercase">
            {stepNumber} {required ? '• WAJIB' : '• OPSIONAL'}
          </span>
          <h3 className="font-sans text-[13px] font-medium text-[#2b2b2b] mt-0.5">{title}</h3>
          <p className="font-sans text-[11px] text-[#2b2b2bcc] leading-snug mt-0.5">{subtitle}</p>
        </div>
        {fileData && (
          <button
            type="button"
            onClick={onFileClear}
            aria-label={`Hapus ${title}`}
            className="p-1.5 rounded-full bg-[#f6f6f6] hover:bg-black/10 text-[#2b2b2b] transition-colors shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {fileData ? (
        <div className="relative aspect-[4/3] rounded-[10px] overflow-hidden bg-[#f8f8f8] border border-black/5 group">
          <img
            src={fileData.previewUrl}
            alt={title}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 bg-[#2b2b2b]/90 text-white text-[11px] font-sans font-medium uppercase tracking-wide px-3 py-1.5 rounded-[8px] opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity hover:bg-black"
          >
            <RefreshCw className="w-3 h-3" />
            Ganti
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="aspect-[4/3] rounded-[10px] border border-dashed border-black/20 bg-[#f8f8f8] hover:bg-[#f0f0f0] hover:border-black/40 transition-all flex flex-col items-center justify-center gap-2 p-4 text-center cursor-pointer"
        >
          <div className="w-9 h-9 rounded-full bg-white border border-black/10 flex items-center justify-center text-[#2b2b2b]">
            <Upload className="w-4 h-4" />
          </div>
          <span className="font-sans text-[12px] font-medium text-[#2b2b2b]">
            Upload / Drag & Drop
          </span>
          <span className="font-sans text-[10px] text-[#2b2b2bcc]">
            PNG, JPG, WEBP
          </span>
        </button>
      )}

      {fileData && (
        <div className="flex items-center justify-between text-[11px] font-sans text-[#2b2b2bcc] truncate pt-0.5">
          <span className="truncate max-w-[70%]">{fileData.file.name}</span>
          <span className="shrink-0">{formatBytes(fileData.file.size)}</span>
        </div>
      )}
    </div>
  )
}
