"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Check } from "lucide-react"
import { translations, type Language } from "@/lib/translations"

interface PricingProps {
  language: Language
}

export default function Pricing({ language }: PricingProps) {
  const t = translations[language]

  const features = [
    t.basicData,
    t.speedStats,
    t.simpleHeatmap,
    t.historyComparison,
    t.progressReport,
    t.tacticalAnalysis,
    t.socialShare,
  ]

  return (
    <section className="py-20 px-4 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            {t.pricingTitle}
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            {t.pricingDescription}
          </p>
        </div>

        <Card className="mx-auto max-w-2xl border-0 shadow-lg">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-2xl font-bold text-gray-900">
              {t.freeVersion}
            </CardTitle>
            <CardDescription className="text-gray-600">
              {t.freeVersionDesc}
            </CardDescription>
            <div className="mt-6 flex items-baseline justify-center gap-3">
              <span className="text-5xl font-bold text-gray-900">¥0</span>
              <span className="text-lg font-semibold text-green-600">{t.freeForever}</span>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="mb-8 grid gap-3 sm:grid-cols-2">
              {features.map((feature, featureIndex) => (
                <li key={featureIndex} className="flex items-center gap-3">
                  <Check className="h-5 w-5 text-green-600 flex-shrink-0" />
                  <span className="text-gray-700">{feature}</span>
                </li>
              ))}
            </ul>
            <Button className="w-full bg-gray-900 hover:bg-gray-800">
              {t.useNow}
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  )
} 
