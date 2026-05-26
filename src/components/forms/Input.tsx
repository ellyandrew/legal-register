import { ChangeEvent } from "react"
import { LucideIcon } from "lucide-react"

interface InputProps {
  label: string
  name: string
  value: string | number
  onChange: (e: ChangeEvent<HTMLInputElement>) => void
  type?: string
  placeholder?: string
  error?: string
  span?: boolean
  icon?: LucideIcon 
}

export default function Input({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
  error,
  span,
  icon: Icon 
}: InputProps) {
  return (
    <div className={span ? "md:col-span-2" : ""}>
      <label className="font-medium text-[#546512] mb-1 block">{label}</label>

      <div className="relative">
        {/* ICON */}
        {Icon && (
          <Icon
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#546512]"
          />
        )}

        {/* INPUT */}
        <input
          type={type}
          name={name}
          value={value}
          placeholder={placeholder}
          onChange={onChange}
          className={`w-full rounded-lg border py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#546512]
            ${Icon ? "pl-10 pr-3" : "px-3"} 
            ${error ? "border-red-500" : "border-gray-300"}
          `}
        />
      </div>

      {/* ERROR */}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  )
}