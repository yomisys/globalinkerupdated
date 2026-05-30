'use client'

export default function PrintButton() {
  return (
    <button onClick={() => window.print()} className="btn-navy text-sm px-4 py-2">
      Print Certificate
    </button>
  )
}
