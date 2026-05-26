"use client"

import Link from "next/link"
import Image from "next/image"

import {
  ArrowLeft,
  BookOpen,
  Scale,
  ShieldCheck,
  FileText,
  Gavel,
  CalendarDays,
  Users,
  CircleHelp,
  Mail,
  Phone,
} from "lucide-react"

export default function HelpPage() {
  return (
    <main className="min-h-screen bg-[#f5f4ed]">

      {/* HEADER */}
      <header className="sticky top-0 z-50 bg-white border-b border-[#d6d3c4]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-20 flex items-center justify-between">

          {/* LOGO */}
          <div className="flex items-center gap-4">
            <Image
              src="/images/logos/kws-logo.png"
              alt="KWS Logo"
              width={48}
              height={48}
              className="w-11 h-11"
              priority
            />

            <div>
              <h1 className="text-[#546512] font-bold text-lg">
                Kenya Wildlife Service
              </h1>

              <p className="text-sm text-[#546512]/80">
                Legal & Litigation Management System
              </p>
            </div>
          </div>

          {/* BACK */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 border border-[#546512] text-[#546512] rounded-md hover:bg-[#546512] hover:text-white transition"
          >
            <ArrowLeft size={16} />
            Back Home
          </Link>

        </div>
      </header>

      {/* HERO */}
      <section className="bg-[#546512] text-white">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-16">

          <div className="max-w-3xl">

            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2 text-sm">
              <CircleHelp size={16} />
              User Help & Guidelines
            </div>

            <h1 className="mt-6 text-4xl md:text-5xl font-bold leading-tight">
              Legal System
              <br />
              User Guide
            </h1>

            <p className="mt-6 text-lg text-white/85 leading-relaxed">
              Guidance for legal officers, regional teams and authorized users
              on how to use the KWS Legal & Litigation Management System for
              litigation tracking, wildlife claims management and legal
              reporting.
            </p>

          </div>

        </div>
      </section>

      {/* CONTENT */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 md:px-6 grid lg:grid-cols-4 gap-8">

          {/* SIDEBAR */}
          <aside className="lg:col-span-1">

            <div className="sticky top-28 bg-white border border-[#e5e7eb] rounded-2xl p-6">

              <h3 className="text-lg font-semibold text-[#1f2937]">
                Quick Navigation
              </h3>

              <nav className="mt-5 space-y-3 text-sm">

                <a
                  href="#overview"
                  className="block text-[#546512] hover:underline"
                >
                  System Overview
                </a>

                <a
                  href="#roles"
                  className="block text-[#546512] hover:underline"
                >
                  User Roles & Access
                </a>

                <a
                  href="#cases"
                  className="block text-[#546512] hover:underline"
                >
                  Case Management
                </a>

                <a
                  href="#wildlife"
                  className="block text-[#546512] hover:underline"
                >
                  Wildlife Claims
                </a>

                <a
                  href="#hearings"
                  className="block text-[#546512] hover:underline"
                >
                  Hearings Management
                </a>

                <a
                  href="#support"
                  className="block text-[#546512] hover:underline"
                >
                  Support Contacts
                </a>

              </nav>

            </div>

          </aside>

          {/* MAIN CONTENT */}
          <div className="lg:col-span-3 space-y-8">

            {/* OVERVIEW */}
            <section
              id="overview"
              className="bg-white border border-[#e5e7eb] rounded-2xl p-8"
            >

              <div className="flex items-center gap-3">
                <BookOpen className="text-[#546512]" size={26} />

                <h2 className="text-2xl font-bold text-[#1f2937]">
                  System Overview
                </h2>
              </div>

              <p className="mt-5 text-gray-600 leading-relaxed">
                The KWS Legal & Litigation Management System is a centralized
                platform designed to support the Directorate of Legal Services
                in managing litigation matters, wildlife damage compensation
                claims, hearings, legal reporting and case tracking across all
                conservation areas and court stations.
              </p>

              <div className="mt-6 grid md:grid-cols-2 gap-5">

                <div className="border border-[#e5e7eb] rounded-xl p-5">
                  <Scale className="text-[#546512]" size={24} />

                  <h3 className="mt-4 font-semibold text-[#1f2937]">
                    Litigation Tracking
                  </h3>

                  <p className="mt-2 text-sm text-gray-600">
                    Manage court cases, appeals, legal proceedings and status
                    updates.
                  </p>
                </div>

                <div className="border border-[#e5e7eb] rounded-xl p-5">
                  <Gavel className="text-[#546512]" size={24} />

                  <h3 className="mt-4 font-semibold text-[#1f2937]">
                    Wildlife Claims
                  </h3>

                  <p className="mt-2 text-sm text-gray-600">
                    Track wildlife damage compensation claims and financial
                    exposure.
                  </p>
                </div>

              </div>

            </section>

            {/* ROLES */}
            <section
              id="roles"
              className="bg-white border border-[#e5e7eb] rounded-2xl p-8"
            >

              <div className="flex items-center gap-3">
                <Users className="text-[#546512]" size={26} />

                <h2 className="text-2xl font-bold text-[#1f2937]">
                  User Roles & Access
                </h2>
              </div>

              <div className="mt-6 overflow-x-auto">

                <table className="w-full border-collapse text-sm">

                  <thead>
                    <tr className="bg-[#f5f4ed] text-left">
                      <th className="p-4 font-semibold text-[#1f2937]">
                        Role
                      </th>

                      <th className="p-4 font-semibold text-[#1f2937]">
                        Access Level
                      </th>
                    </tr>
                  </thead>

                  <tbody>

                    <tr className="border-t border-[#e5e7eb]">
                      <td className="p-4">Super Admin</td>
                      <td className="p-4 text-gray-600">
                        Full system administration and configuration.
                      </td>
                    </tr>

                    <tr className="border-t border-[#e5e7eb]">
                      <td className="p-4">HOD Legal</td>
                      <td className="p-4 text-gray-600">
                        Access to all legal matters and reports across regions.
                      </td>
                    </tr>

                    <tr className="border-t border-[#e5e7eb]">
                      <td className="p-4">Regional Legal Officer</td>
                      <td className="p-4 text-gray-600">
                        Access to regional litigation and wildlife claims.
                      </td>
                    </tr>

                    <tr className="border-t border-[#e5e7eb]">
                      <td className="p-4">Legal Officer</td>
                      <td className="p-4 text-gray-600">
                        Manage assigned matters and hearings.
                      </td>
                    </tr>

                    <tr className="border-t border-[#e5e7eb]">
                      <td className="p-4">Legal Clerk</td>
                      <td className="p-4 text-gray-600">
                        Case registration and administrative support functions.
                      </td>
                    </tr>

                  </tbody>

                </table>

              </div>

            </section>

            {/* CASE MANAGEMENT */}
            <section
              id="cases"
              className="bg-white border border-[#e5e7eb] rounded-2xl p-8"
            >

              <div className="flex items-center gap-3">
                <FileText className="text-[#546512]" size={26} />

                <h2 className="text-2xl font-bold text-[#1f2937]">
                  Case Management
                </h2>
              </div>

              <div className="mt-6 space-y-5 text-gray-600 leading-relaxed">

                <p>
                  Each matter is registered as a case within the system and
                  assigned a unique reference number.
                </p>

                <p>
                  Legal officers may create, assign, update and monitor cases
                  depending on their assigned permissions and conservation area
                  access.
                </p>

                <div className="bg-[#f8f8f4] border border-[#e5e7eb] rounded-xl p-5">

                  <h3 className="font-semibold text-[#1f2937]">
                    Core Case Features
                  </h3>

                  <ul className="mt-4 space-y-2 text-sm list-disc list-inside">
                    <li>Litigation and wildlife claim registration</li>
                    <li>Status tracking and legal timelines</li>
                    <li>Hearing scheduling and updates</li>
                    <li>Attachments and legal documentation</li>
                    <li>Regional and station-based filtering</li>
                  </ul>

                </div>

              </div>

            </section>

            {/* WILDLIFE CLAIMS */}
            <section
              id="wildlife"
              className="bg-white border border-[#e5e7eb] rounded-2xl p-8"
            >

              <div className="flex items-center gap-3">
                <ShieldCheck className="text-[#546512]" size={26} />

                <h2 className="text-2xl font-bold text-[#1f2937]">
                  Wildlife Claims Management
                </h2>
              </div>

              <p className="mt-5 text-gray-600 leading-relaxed">
                Wildlife damage claims are tracked separately with support for
                compensation values, wildlife species involved, court progress,
                hearing dates and KWS savings calculations.
              </p>

              <div className="mt-6 bg-[#f8f8f4] border border-[#e5e7eb] rounded-xl p-5">

                <h3 className="font-semibold text-[#1f2937]">
                  Supported Incident Types
                </h3>

                <div className="mt-4 flex flex-wrap gap-3">

                  {[
                    "Crop Destruction",
                    "Livestock Predation",
                    "Human Injury",
                    "Human Fatality",
                    "Property Damage",
                  ].map((item) => (
                    <span
                      key={item}
                      className="px-3 py-2 rounded-full bg-[#e9edd7] text-[#546512] text-sm font-medium"
                    >
                      {item}
                    </span>
                  ))}

                </div>

              </div>

            </section>

            {/* HEARINGS */}
            <section
              id="hearings"
              className="bg-white border border-[#e5e7eb] rounded-2xl p-8"
            >

              <div className="flex items-center gap-3">
                <CalendarDays className="text-[#546512]" size={26} />

                <h2 className="text-2xl font-bold text-[#1f2937]">
                  Hearings Management
                </h2>
              </div>

              <p className="mt-5 text-gray-600 leading-relaxed">
                The system allows legal officers to track hearing schedules,
                update court appearances and maintain historical hearing records
                for all active matters.
              </p>

              <div className="mt-6 grid md:grid-cols-3 gap-5">

                <div className="border border-[#e5e7eb] rounded-xl p-5">
                  <h3 className="font-semibold text-[#1f2937]">
                    Last Hearing
                  </h3>

                  <p className="mt-2 text-sm text-gray-600">
                    Maintain records of completed court sessions.
                  </p>
                </div>

                <div className="border border-[#e5e7eb] rounded-xl p-5">
                  <h3 className="font-semibold text-[#1f2937]">
                    Next Hearing
                  </h3>

                  <p className="mt-2 text-sm text-gray-600">
                    Schedule upcoming court appearances and deadlines.
                  </p>
                </div>

                <div className="border border-[#e5e7eb] rounded-xl p-5">
                  <h3 className="font-semibold text-[#1f2937]">
                    Timeline
                  </h3>

                  <p className="mt-2 text-sm text-gray-600">
                    View historical case progress and legal milestones.
                  </p>
                </div>

              </div>

            </section>

            {/* SUPPORT */}
            <section
              id="support"
              className="bg-[#546512] text-white rounded-2xl p-8"
            >

              <h2 className="text-2xl font-bold">
                Support & Assistance
              </h2>

              <p className="mt-4 text-white/85 leading-relaxed">
                For account support, technical assistance or access requests,
                contact the Directorate of Legal Services system administrator.
              </p>

              <div className="mt-8 grid md:grid-cols-2 gap-5">

                <div className="bg-white/10 border border-white/20 rounded-xl p-5">
                  <div className="flex items-center gap-3">
                    <Mail size={20} />

                    <h3 className="font-semibold">
                      Email Support
                    </h3>
                  </div>

                  <p className="mt-3 text-white/85 text-sm">
                    legal.support@kws.go.ke
                  </p>
                </div>

                <div className="bg-white/10 border border-white/20 rounded-xl p-5">
                  <div className="flex items-center gap-3">
                    <Phone size={20} />

                    <h3 className="font-semibold">
                      Contact
                    </h3>
                  </div>

                  <p className="mt-3 text-white/85 text-sm">
                    Directorate of Legal Services
                  </p>
                </div>

              </div>

            </section>

          </div>

        </div>
      </section>

    </main>
  )
}