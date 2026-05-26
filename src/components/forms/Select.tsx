import { LucideIcon, ChevronDown } from "lucide-react"
import { ChangeEvent } from "react"

interface Option {
  value: string
  label: string
}

interface SelectProps {
  label: string
  name: string
  value: string
  onChange: (e: ChangeEvent<HTMLSelectElement>) => void
  options: Option[]
  span?: boolean
  error?: string
  disabled?: boolean
  placeholder?: string
  icon?: LucideIcon
}

export default function Select({
  label,
  name,
  value,
  disabled,
  onChange,
  options,
  span,
  error,
  placeholder = "- select -",
  icon: Icon,
}: SelectProps) {
  return (
    <div className={`w-full ${span ? "md:col-span-2" : ""}`}>
      
      {/* LABEL */}
      <label className="mb-1 block font-medium text-[#546512]">
        {label}
      </label>

      {/* SELECT WRAPPER */}
      <div className="relative">

        {/* LEFT ICON */}
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#546512]">
            <Icon size={18} />
          </div>
        )}

        {/* RIGHT DROPDOWN ICON */}
        <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
          <ChevronDown size={18} />
        </div>

        {/* SELECT */}
        <select
          name={name}
          value={value}
          disabled={disabled}
          onChange={onChange}
          className={`
            w-full appearance-none rounded-xl border bg-white
            py-2 text-sm shadow-sm transition
            focus:outline-none focus:ring-2
            disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed

            ${Icon ? "pl-10" : "pl-4"} pr-10

            ${
              error
                ? "border-red-400 focus:ring-red-200"
                : "border-gray-300 focus:border-[#546512] focus:ring-[#546512]/20"
            }
          `}
        >
          <option value="">{placeholder}</option>

          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {/* ERROR */}
      {error && (
        <p className="mt-1 text-xs font-medium text-red-500">
          {error}
        </p>
      )}
    </div>
  )
}