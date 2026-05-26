import { ChangeEvent } from "react"

interface TextareaProps {
  label: string
  name: string
  value: string
  onChange: (e: ChangeEvent<HTMLTextAreaElement>) => void
  span?: boolean
  error?: string
}

export default function Textarea({ label, name, value, onChange, span, error }: TextareaProps) {
  return (
    <div className={span ? "md:col-span-2" : ""}>
      <label className="font-medium text-[#546512] mb-1 block">{label}</label>
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        rows={4}
        className={`w-full rounded-lg border px-3 py-2 text-sm ${
          error ? "border-red-500" : "border-gray-300"
        } focus:outline-none focus:ring-2 focus:ring-[#546512] bg-white`}
      />
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  )
}