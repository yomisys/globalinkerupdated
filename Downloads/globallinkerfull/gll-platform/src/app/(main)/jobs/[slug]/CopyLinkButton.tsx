'use client'

import { Share2 } from 'lucide-react'

export default function CopyLinkButton() {
  return (
    <button
      className="btn-outline w-full justify-center mt-3 text-sm py-2.5 flex items-center gap-2"
      onClick={() => navigator.clipboard?.writeText(window.location.href)}
    >
      <Share2 size={14} /> Copy Link
    </button>
  )
}
