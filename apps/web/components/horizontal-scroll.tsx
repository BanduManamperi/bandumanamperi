"use client"

import { useCallback, useRef, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { CursorNav } from "@/components/cursor-nav"
import { PageTurnHint } from "@/components/page-turn-hint"
import { registerGoToPanel, setActivePanelId } from "@/components/horizontal-scroll-store"

const easeInOutCubic = (t: number): number =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

export function HorizontalScroll({ children }: { children: React.ReactNode }) {
    const ref = useRef<HTMLDivElement>(null)
    const lockedRef = useRef(false)
    const animatingRef = useRef(false)
    const settleTimerRef = useRef<number | null>(null)
    const currentPanelRef = useRef(0)
    const rafRef = useRef<number | null>(null)

    const [activeIndex, setActiveIndex] = useState(0)
    const [panelCount, setPanelCount] = useState(1)

    const pathname = usePathname()
    const router = useRouter()

    const syncHash = useCallback((index: number) => {
        const el = ref.current
        if (!el) return
        const id = el.querySelectorAll<HTMLElement>("[data-panel]")[index]?.id
        const hash = index > 0 && id ? `#${id}` : ""
        if (window.location.hash === hash) return
        const { pathname, search } = window.location
        window.history.replaceState(window.history.state, "", `${pathname}${search}${hash}`)
    }, [])

    const showPanel = useCallback((index: number) => {
        currentPanelRef.current = index
        setActiveIndex(index)
        const panels = ref.current?.querySelectorAll<HTMLElement>("[data-panel]")
        setActivePanelId(panels?.[index]?.id || null)
    }, [])

    const animateTo = useCallback((targetLeft: number, onDone: () => void) => {
        const el = ref.current
        if (!el) return
        if (rafRef.current) cancelAnimationFrame(rafRef.current)

        const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
        if (reduce) {
            el.scrollLeft = targetLeft
            onDone()
            return
        }

        const start = el.scrollLeft
        const dist = targetLeft - start
        const duration = 700
        const t0 = performance.now()

        const step = (now: number) => {
            const p = Math.min((now - t0) / duration, 1)
            el.scrollLeft = start + dist * easeInOutCubic(p)
            if (p < 1) {
                rafRef.current = requestAnimationFrame(step)
            } else {
                el.scrollLeft = targetLeft
                rafRef.current = null
                onDone()
            }
        }

        rafRef.current = requestAnimationFrame(step)
    }, [])

    const goTo = useCallback((index: number, managed = false) => {
        const el = ref.current
        if (!el) return
        const pw = el.clientWidth
        if (!pw) return
        const count = Math.max(1, Math.round(el.scrollWidth / pw))
        const clamped = Math.max(0, Math.min(index, count - 1))
        if (clamped === currentPanelRef.current && el.scrollLeft === clamped * pw) return

        lockedRef.current = true
        animatingRef.current = true
        showPanel(clamped)
        animateTo(clamped * pw, () => {
            animatingRef.current = false
            syncHash(clamped)
            if (managed) {
                if (settleTimerRef.current == null) lockedRef.current = false
            } else {
                setTimeout(() => { lockedRef.current = false }, 80)
            }
        })
    }, [animateTo, showPanel, syncHash])

    const goHome = useCallback((managed = false) => {
        const el = ref.current
        if (el) el.scrollLeft = 0
        lockedRef.current = true
        animatingRef.current = false
        router.push("/")
        if (!managed) {
            setTimeout(() => { lockedRef.current = false }, 500)
        }
    }, [router])

    const goPrev = useCallback(() => {
        if (currentPanelRef.current === 0 && pathname !== "/") {
            goHome()
        } else {
            goTo(currentPanelRef.current - 1)
        }
    }, [goTo, goHome, pathname])

    const goNext = useCallback(() => {
        goTo(currentPanelRef.current + 1)
    }, [goTo])

    const goToPanelId = useCallback((id: string) => {
        const el = ref.current
        if (!el) return
        const panels = Array.from(el.querySelectorAll<HTMLElement>("[data-panel]"))
        const idx = panels.findIndex((p) => p.id === id)
        if (idx >= 0) goTo(idx)
    }, [goTo])

    const scrollerRef = useCallback((el: HTMLDivElement) => {
        ref.current = el
        registerGoToPanel(goToPanelId)

        const measure = () => setPanelCount(el.querySelectorAll("[data-panel]").length || 1)

        const applyRoute = () => {
            measure()
            const pw = el.clientWidth || 1
            const hash = window.location.hash.slice(1)
            const panel = hash ? document.getElementById(hash) : null

            if (panel) {
                const targetLeft =
                    el.scrollLeft +
                    panel.getBoundingClientRect().left -
                    el.getBoundingClientRect().left
                el.scrollLeft = targetLeft
                showPanel(Math.round(targetLeft / pw))
            } else {
                el.scrollLeft = 0
                showPanel(0)
            }
        }

        const routeFrame = requestAnimationFrame(applyRoute)
        window.addEventListener("resize", measure)

        const onScroll = () => {
            if (rafRef.current || !el.clientWidth) return
            const idx = Math.round(el.scrollLeft / el.clientWidth)
            showPanel(idx)
            syncHash(idx)
        }
        el.addEventListener("scroll", onScroll, { passive: true })

        const SETTLE_MS = 150

        const onWheel = (e: WheelEvent) => {
            e.preventDefault()

            const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY

            if (settleTimerRef.current != null) clearTimeout(settleTimerRef.current)
            settleTimerRef.current = window.setTimeout(() => {
                settleTimerRef.current = null
                if (!animatingRef.current) lockedRef.current = false
            }, SETTLE_MS)

            if (lockedRef.current) return
            if (Math.abs(raw) < 3) return

            const pw = el.clientWidth
            if (!pw) return

            const total = Math.round(el.scrollWidth / pw)
            const dir = Math.sign(raw)
            const next = Math.max(0, Math.min(currentPanelRef.current + dir, total - 1))

            if (next === currentPanelRef.current) {
                if (dir < 0 && currentPanelRef.current === 0 && pathname !== "/") {
                    lockedRef.current = true
                    goHome(true)
                }
                return
            }

            goTo(next, true)
        }
        el.addEventListener("wheel", onWheel, { passive: false })

        const onKey = (e: KeyboardEvent) => {
            const t = e.target as HTMLElement | null
            if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) {
                return
            }
            if (e.key === "ArrowRight" || e.key === "PageDown") {
                e.preventDefault()
                goNext()
            } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
                e.preventDefault()
                goPrev()
            }
        }
        window.addEventListener("keydown", onKey)

        return () => {
            cancelAnimationFrame(routeFrame)
            window.removeEventListener("resize", measure)
            el.removeEventListener("scroll", onScroll)
            el.removeEventListener("wheel", onWheel)
            window.removeEventListener("keydown", onKey)
        }
    }, [pathname, goTo, goHome, goNext, goPrev, goToPanelId, showPanel, syncHash])

    const canPrev = activeIndex > 0 || pathname !== "/"
    const canNext = activeIndex < panelCount - 1

    return (
        <>
            <div
                id="main-scroll"
                ref={scrollerRef}
                className="flex h-dvh w-screen flex-row overflow-x-scroll overflow-y-hidden pb-[var(--bottom-nav-height)]"
                style={{ scrollbarWidth: "none" } as React.CSSProperties}
            >
                {children}
            </div>
            <CursorNav
                canPrev={canPrev}
                canNext={canNext}
                onPrev={goPrev}
                onNext={goNext}
            />
            <PageTurnHint page={activeIndex} pages={panelCount} />
        </>
    )
}
