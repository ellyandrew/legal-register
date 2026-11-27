import {
  BriefcaseBusiness,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react"

type AssignedRegion = {
  advocate_region_id: string | number
  region: {
    region_id: number
    region_name: string
  }
}

export type AdvocateProfile = {
  full_name: string
  law_firm: string
  email: string
  phone: string | null
  address: string | null
  has_access: boolean
  advocateRegions: AssignedRegion[]
}

type AdvocateProfileCardProps = {
  advocate: AdvocateProfile | null
}

export default function AdvocateProfileCard({ advocate }: AdvocateProfileCardProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="border-b border-gray-200 bg-[#fafbf7] px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#546512]/10 text-[#546512]">
            <BriefcaseBusiness size={19} />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Advocate Profile</h2>
            <p className="mt-0.5 text-sm text-gray-500">
              Advocate record and assigned regions
            </p>
          </div>
        </div>
      </div>

      {!advocate ? (
        <p className="px-6 py-5 text-sm text-gray-500">
          No advocate profile is linked to this account.
        </p>
      ) : (
        <div className="space-y-6 p-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <ProfileField
              label="Advocate name"
              value={advocate.full_name}
              icon={UserRound}
            />
            <ProfileField
              label="Law firm"
              value={advocate.law_firm}
              icon={BriefcaseBusiness}
            />
            <ProfileField
              label="Email"
              value={advocate.email}
              icon={Mail}
            />
            <ProfileField
              label="Phone"
              value={advocate.phone}
              icon={Phone}
            />
            <ProfileField
              label="Address"
              value={advocate.address}
              icon={MapPin}
            />
            <ProfileField
              label="Advocate access"
              value={advocate.has_access ? "Enabled" : "Not enabled"}
              icon={ShieldCheck}
            />
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-gray-700">
              Assigned regions
            </h3>
            {advocate.advocateRegions.length > 0 ? (
              <ul className="flex flex-wrap gap-2">
                {advocate.advocateRegions.map(
                  ({ advocate_region_id, region }) => (
                    <li
                      key={advocate_region_id}
                      className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm text-gray-700"
                    >
                      {region.region_name}
                    </li>
                  )
                )}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">No regions are assigned.</p>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

function ProfileField({
  label,
  value,
  icon: Icon,
}: {
  label: string
  value: string | null
  icon: typeof UserRound
}) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4">
      <Icon className="mt-0.5 shrink-0 text-gray-500" size={16} />
      <div className="min-w-0">
        <p className="text-xs text-gray-500">{label}</p>
        <p className="break-words text-sm font-medium text-gray-800">
          {value || "—"}
        </p>
      </div>
    </div>
  )
}
