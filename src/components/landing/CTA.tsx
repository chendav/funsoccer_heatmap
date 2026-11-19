"use client"

import Link from "next/link"

import { Button } from "@/components/ui/button"
import { translations, type Language } from "@/lib/translations"

interface CTAProps {
  language: Language
}

export default function CTA({ language }: CTAProps) {
  const t = translations[language]

  return (
    <section id="cta-section" className="py-20 px-4 bg-blue-600">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
          {t.ctaTitle}
        </h2>
        <p className="text-xl text-blue-100 mb-10 max-w-3xl mx-auto">
          {t.ctaDescription}
        </p>

        <Button
          asChild
          size="lg"
          className="bg-white text-blue-600 hover:bg-gray-100 text-lg px-8 py-4"
        >
          <Link href="/dashboard">{t.useNow}</Link>
        </Button>

        <p className="text-blue-200 text-sm mt-6">
          {t.freeToUse} · {t.allFeaturesOpen}
        </p>
      </div>
    </section>
  )
}
