"use client"

import { useRef, useState } from "react"
import { Play, X } from "lucide-react"
import { translations, type Language } from "@/lib/translations"

export default function ProductFilm({ language }: { language: Language }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [playing, setPlaying] = useState(false)
  const t = translations[language]

  return (
    <>
      <button
        type="button"
        id="watch-film"
        aria-haspopup="dialog"
        aria-controls="product-film"
        onClick={() => {
          dialog.current?.showModal()
          setPlaying(true)
        }}
        className="group mb-8 inline-flex !w-auto cursor-pointer items-center gap-3 rounded-full border border-white/40 bg-black/65 py-2 pl-2 pr-5 text-white shadow-lg backdrop-blur-md hover:border-[#48f6de] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#48f6de]"
      >
        <span className="grid size-9 place-items-center rounded-full bg-[#48f6de] text-slate-950 group-hover:bg-white">
          <Play aria-hidden="true" className="ml-0.5 size-4 fill-current" />
        </span>
        <span className="font-semibold">{t.watchFilm}</span>
        <span className="border-l border-white/30 pl-3 text-sm tabular-nums text-slate-200">01:30</span>
      </button>
      <dialog
        ref={dialog}
        id="product-film"
        aria-label={t.filmTitle}
        className="fixed inset-0 m-auto h-dvh max-h-none w-screen max-w-none overflow-hidden bg-[#030609] text-white shadow-2xl backdrop:bg-black/85 sm:h-fit sm:w-[min(94vw,155dvh,1440px)] sm:rounded-xl"
        onClose={() => setPlaying(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close()
        }}
      >
        <button
          type="button"
          aria-label={t.closeFilm}
          onClick={() => dialog.current?.close()}
          className="absolute top-[max(.75rem,env(safe-area-inset-top))] right-[max(.75rem,env(safe-area-inset-right))] z-10 grid size-11 !w-11 cursor-pointer place-items-center rounded-full bg-black/65 text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-[#48f6de]"
        >
          <X aria-hidden="true" className="size-6" />
        </button>
        {playing && (
          <iframe
            title={t.filmTitle}
            src={`/film/v4/player.html?lang=${language}`}
            allow="autoplay; fullscreen"
            allowFullScreen
            className="block h-full w-full border-0 bg-[#030609] sm:aspect-video sm:h-auto"
          />
        )}
      </dialog>
    </>
  )
}
