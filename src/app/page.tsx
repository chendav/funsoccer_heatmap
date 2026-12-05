"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import Hero from "@/components/landing/Hero";
import Features from "@/components/landing/Features";
import HowToUse from "@/components/landing/HowToUse";
import Testimonials from "@/components/landing/Testimonials";
import Pricing from "@/components/landing/Pricing";
import CTA from "@/components/landing/CTA";
import Footer from "@/components/landing/Footer";
import LanguageToggle from "@/components/landing/LanguageToggle";
import LoginButton from "@/components/auth/LoginButton";
import { translations, type Language } from "@/lib/translations";

export default function Home() {
  const [language, setLanguage] = useState<Language>("zh");

  useEffect(() => {
    const requestedLanguage = new URLSearchParams(window.location.search).get("lang");
    if (requestedLanguage === "en" || requestedLanguage === "zh") setLanguage(requestedLanguage);
  }, []);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === "zh" ? "en" : "zh"));
  };

  return (
    <div className="min-h-screen" lang={language}>
      {/* Header with language toggle */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="landing-header max-w-6xl mx-auto px-4 py-4 flex gap-4 items-center">
          <div className="mr-auto flex items-center gap-3">
            <span className="landing-brand-icon">
              <Image src="/logo_funsoccer.png" alt="" width={32} height={32} className="w-8 h-8" />
            </span>
            <h1 className="text-xl md:text-2xl font-bold text-gray-900">{translations[language].productName}</h1>
          </div>
          <LoginButton className="landing-account" language={language} />
          <LanguageToggle language={language} onToggle={toggleLanguage} />
        </div>
      </header>

      <Hero language={language} />
      <Features language={language} />

      {/* Mobile App Showcase */}
      <section id="app-showcase" className="scroll-mt-20 py-20 px-4 bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              {language === "zh" ? "强大的移动端体验" : "Powerful Mobile Experience"}
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              {language === "zh"
                ? "全功能手机应用，随时随地查看您的足球数据分析，包括热力图、统计数据、球员排名等完整功能"
                : "Full-featured mobile app with complete football data analysis on the go, including heatmaps, statistics, player rankings and more"}
            </p>
          </div>

          <div className="relative">
            <div className="flex justify-center">
              <a
                href={`https://funsoccer-v14-demo.vercel.app/${language === "en" ? "?lang=en" : ""}`}
                className="group block max-w-5xl w-full rounded-2xl text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
              >
                <div className="relative">
                  <Image
                    src={language === "en" ? "/app-pages-en.webp" : "/app_pages.png"}
                    alt=""
                    width={2142}
                    height={844}
                    className="w-full h-auto rounded-2xl shadow-2xl border border-gray-200"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent rounded-2xl pointer-events-none"></div>
                </div>
                <span className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white group-hover:bg-blue-700">
                  {language === "zh" ? "体验比赛演示" : "Try the match demo"}
                  <span aria-hidden="true">→</span>
                </span>
              </a>
            </div>

            <div className="mt-5 text-center">
              <a
                id="give-feedback"
                href={`https://funsoccer-v14-demo.vercel.app/feedback.html?source=landing_page&lang=${language}`}
                className="inline-flex min-h-11 scroll-mt-24 items-center rounded px-2 font-semibold text-blue-700 underline underline-offset-4 hover:text-blue-900 focus-visible:outline-2 focus-visible:outline-blue-600"
              >
                {language === "zh" ? "提供反馈" : "Give Feedback"}
              </a>
              <p className="text-sm text-gray-600">
                {language === "zh" ? "帮助我们改善你的踢球体验。" : "Help us improve your football experience."}
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 mt-16">
              <div className="text-center">
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {language === "zh" ? "实时数据分析" : "Real-time Analytics"}
                </h3>
                <p className="text-gray-600">
                  {language === "zh"
                    ? "查看详细的跑动距离、速度分析和体能消耗数据"
                    : "View detailed running distance, speed analysis and fitness consumption data"}
                </p>
              </div>

              <div className="text-center">
                <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {language === "zh" ? "热力图可视化" : "Heatmap Visualization"}
                </h3>
                <p className="text-gray-600">
                  {language === "zh"
                    ? "直观的场地热力图显示，清晰展示球员活动区域"
                    : "Intuitive field heatmap display showing player activity areas clearly"}
                </p>
              </div>

              <div className="text-center">
                <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {language === "zh" ? "球员排名对比" : "Player Rankings"}
                </h3>
                <p className="text-gray-600">
                  {language === "zh"
                    ? "与队友进行数据对比，激励自己不断提升表现"
                    : "Compare data with teammates and motivate yourself to improve performance"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <HowToUse language={language} />
      <Testimonials language={language} />
      <Pricing language={language} />
      <CTA language={language} />
      <Footer language={language} />
    </div>
  );
}
