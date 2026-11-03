import CaseRegistrationWizard from "@/components/cases/CaseRegistrationWizard"

export default async function Page({ params }: { params: Promise<{ publicId: string }> }) {
  const { publicId } = await params
  return <CaseRegistrationWizard publicId={publicId} />
}