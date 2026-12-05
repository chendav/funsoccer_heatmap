"use client"

import { Button } from "@/components/ui/button"
import { Globe } from "lucide-react"

interface LanguageToggleProps {
  language: "zh" | "en"
  onToggle: () => void
}

export default function LanguageToggle({ language, onToggle }: LanguageToggleProps) {
  return (
    <Button 
      variant="ghost" 
      size="sm" 
      className="landing-language flex items-center gap-2 hover:bg-gray-100 transition-colors"
      onClick={onToggle}
    >
      <Globe className="h-4 w-4" />
      <span className="font-medium" lang={language === "zh" ? "en" : "zh"}>{language === "zh" ? "English" : "中文"}</span>
    </Button>
  )
}
