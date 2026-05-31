import { Image, FileText, Film } from 'lucide-react'

export function ImgPlaceholder({ label = 'screenshot.png', className = '' }) {
  return (
    <div className={`bg-gray-100 border border-gray-200 rounded-lg flex flex-col items-center justify-center gap-1.5 p-4 ${className}`}>
      <Image size={28} className="text-gray-400" />
      <span className="text-xs text-gray-500 font-mono">{label}</span>
    </div>
  )
}

export function FilePlaceholder({ label = 'archivo.txt', className = '' }) {
  return (
    <div className={`bg-gray-100 border border-gray-200 rounded-lg flex items-center gap-3 px-4 py-3 ${className}`}>
      <FileText size={22} className="text-gray-400 flex-shrink-0" />
      <span className="text-sm text-gray-600 font-mono truncate">{label}</span>
    </div>
  )
}

export function VideoPlaceholder({ label = 'video.mp4', className = '' }) {
  return (
    <div className={`bg-gray-800 rounded-lg flex flex-col items-center justify-center gap-2 ${className}`}>
      <Film size={32} className="text-gray-400" />
      <span className="text-xs text-gray-500 font-mono">{label}</span>
    </div>
  )
}
