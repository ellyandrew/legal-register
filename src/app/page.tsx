"use client"

import Image from "next/image"
import Link from "next/link"

import {
  Scale,
  ShieldCheck,
  Gavel,
  Landmark,
  FolderKanban,
  BarChart3,
  CalendarDays,
  ArrowRight,
} from "lucide-react"

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f5f4ed] flex flex-col">

      {/* NAVBAR */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-[#d6d3c4]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Image
              src="/images/logos/kws-logo.png"
              alt="KWS Logo"
              width={52}
              height={52}
              className="w-11 h-11 md:w-13 md:h-13"
              priority
            />
            <div className="leading-tight">
              <h1 className="text-[#546512] font-bold text-base md:text-lg">
                Kenya Wildlife Service
              </h1>
              <p className="text-sm text-[#546512]/80">
                Legal & Litigation Management System
              </p>
            </div>
          </div>
          <div className="flex items-center">
            <Link
              href="/login"
              className="px-5 py-2.5 rounded-md bg-[#546512] text-white hover:opacity-90 transition font-medium"
            >
              Login
            </Link>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden">
        {/* BACKGROUND */}
        <div className="absolute inset-0">
          <Image
            src="/images/hero/kws-hero1.png"
            alt="KWS Background"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[#1d2408]/85" />
        </div>

        {/* CONTENT */}
        <div className="relative max-w-7xl mx-auto px-4 md:px-6 py-20 lg:py-28">

          <div className="grid lg:grid-cols-2 gap-14 items-center">

            {/* LEFT CONTENT */}
            <div className="text-white">

              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2 text-sm backdrop-blur">
                <ShieldCheck size={16} />
                Directorate of Legal Services
              </div>

              <h1 className="mt-6 text-4xl md:text-6xl font-bold leading-tight tracking-tight">
                Legal & Litigation
                <br />
                Management System
              </h1>

              <p className="mt-6 text-lg text-white/85 max-w-2xl leading-relaxed">
                Centralized management of litigation matters, wildlife damage
                claims, hearings, legal reporting and case tracking across all
                KWS conservation areas and court stations.
              </p>

              <div className="mt-10 flex flex-wrap gap-4">

                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 bg-white text-[#546512] px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition"
                >
                  Login
                  <ArrowRight size={18} />
                </Link>

                {/* <Link
                  href="/help"
                  className="inline-flex items-center gap-2 border border-white/30 px-6 py-3 rounded-lg text-white hover:bg-white hover:text-[#546512] transition"
                >
                  User Guide
                </Link> */}

              </div>

            </div>

            {/* RIGHT DASHBOARD PREVIEW */}
            <div className="grid sm:grid-cols-2 gap-5">

              {/* CARD */}
              <div className="bg-white/95 backdrop-blur rounded-2xl border border-white/30 p-6 shadow-lg">
                <div className="flex items-center justify-between">
                  <Scale className="text-[#546512]" size={28} />
                  <span className="text-xs font-medium text-amber-700 bg-amber-100 px-2 py-1 rounded-full">
                    Active
                  </span>
                </div>

                <h3 className="mt-5 text-3xl font-bold text-[#1f2937]">
                  214
                </h3>

                <p className="mt-1 text-sm text-gray-600">
                  Active Litigation Cases
                </p>
              </div>

              {/* CARD */}
              <div className="bg-white/95 backdrop-blur rounded-2xl border border-white/30 p-6 shadow-lg">
                <div className="flex items-center justify-between">
                  <Landmark className="text-[#546512]" size={28} />
                  <span className="text-xs font-medium text-blue-700 bg-blue-100 px-2 py-1 rounded-full">
                    Hearings
                  </span>
                </div>

                <h3 className="mt-5 text-3xl font-bold text-[#1f2937]">
                  18
                </h3>

                <p className="mt-1 text-sm text-gray-600">
                  Hearings This Week
                </p>
              </div>

              {/* CARD */}
              <div className="bg-white/95 backdrop-blur rounded-2xl border border-white/30 p-6 shadow-lg">
                <div className="flex items-center justify-between">
                  <FolderKanban className="text-[#546512]" size={28} />
                  <span className="text-xs font-medium text-green-700 bg-green-100 px-2 py-1 rounded-full">
                    Claims
                  </span>
                </div>

                <h3 className="mt-5 text-3xl font-bold text-[#1f2937]">
                  KES 94M
                </h3>

                <p className="mt-1 text-sm text-gray-600">
                  Wildlife Claims Tracked
                </p>
              </div>

              {/* CARD */}
              <div className="bg-white/95 backdrop-blur rounded-2xl border border-white/30 p-6 shadow-lg">
                <div className="flex items-center justify-between">
                  <BarChart3 className="text-[#546512]" size={28} />
                  <span className="text-xs font-medium text-[#546512] bg-[#e9edd7] px-2 py-1 rounded-full">
                    Savings
                  </span>
                </div>

                <h3 className="mt-5 text-3xl font-bold text-[#1f2937]">
                  KES 31M
                </h3>

                <p className="mt-1 text-sm text-gray-600">
                  Estimated KWS Savings
                </p>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* LEGAL MODULES */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 md:px-6">

          {/* HEADER */}
          <div className="max-w-3xl">
            <p className="text-[#546512] font-semibold uppercase tracking-wider text-sm">
              System Modules
            </p>

            <h2 className="mt-3 text-3xl md:text-4xl font-bold text-[#1f2937]">
              Comprehensive Legal Operations Platform
            </h2>

            <p className="mt-4 text-gray-600 leading-relaxed">
              Built to support litigation tracking, wildlife damage claims,
              hearings management, legal reporting and regional legal operations
              across the Kenya Wildlife Service.
            </p>
          </div>

          {/* MODULE GRID */}
          <div className="mt-14 grid md:grid-cols-2 xl:grid-cols-3 gap-6">

            <div className="bg-white border border-[#e5e7eb] rounded-2xl p-7 hover:shadow-lg transition">
              <Scale className="text-[#546512]" size={30} />

              <h3 className="mt-5 text-xl font-semibold text-[#1f2937]">
                Litigation Tracking
              </h3>

              <p className="mt-3 text-gray-600 leading-relaxed">
                Manage court cases, appeals, legal proceedings and case
                timelines across all court levels.
              </p>
            </div>

            <div className="bg-white border border-[#e5e7eb] rounded-2xl p-7 hover:shadow-lg transition">
              <Gavel className="text-[#546512]" size={30} />

              <h3 className="mt-5 text-xl font-semibold text-[#1f2937]">
                Wildlife Claims
              </h3>

              <p className="mt-3 text-gray-600 leading-relaxed">
                Track wildlife damage compensation claims including injuries,
                crop destruction and property damage matters.
              </p>
            </div>

            <div className="bg-white border border-[#e5e7eb] rounded-2xl p-7 hover:shadow-lg transition">
              <CalendarDays className="text-[#546512]" size={30} />

              <h3 className="mt-5 text-xl font-semibold text-[#1f2937]">
                Hearings Management
              </h3>

              <p className="mt-3 text-gray-600 leading-relaxed">
                Schedule hearings, manage court appearances and monitor upcoming
                legal events and deadlines.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#d6d3c4] bg-white">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-5 flex flex-col md:flex-row items-center justify-between gap-3">

          <p className="text-sm text-[#546512]">
            © {new Date().getFullYear()} Kenya Wildlife Service
          </p>

          <p className="text-sm text-[#546512]/80 text-center">
            Directorate of Legal Services — Legal & Litigation Management System
          </p>

        </div>
      </footer>

    </main>
  )
}