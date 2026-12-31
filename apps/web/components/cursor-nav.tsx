"use client"

import { useCallback, useRef, useState, useSyncExternalStore } from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"

const EDGE_ZONE = 80

const FINE_POINTER = "(pointer: fine)"

function subscribeToPointer(onChange: () => void) {
    const mq = window.matchMedia(FINE_POINTER)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
}

const hasFinePointer = () => window.matchMedia(FINE_POINTER).matches
const hasFinePointerOnServer = () => false

type Props = {
    canPrev: boolean
    canNext: boolean
    onPrev: () => void
    onNext: () => void
}

export function CursorNav({ canPrev, canNext, onPrev, onNext }: Props) {
    const enabled = useSyncExternalStore(subscribeToPointer, hasFinePointer, hasFinePointerOnServer)
    const [visible, setVisible] = useState(false)
    const [dir, setDir] = useState<"left" | "right">("right")

    const pos = useRef({ x: 0, y: 0 })
    const target = useRef({ x: 0, y: 0 })
    const down = useRef<{ x: number; y: number } | null>(null)

    const followRef = useCallback((el: HTMLDivElement) => {
        document.body.style.cursor = visible ? "none" : ""

        let raf = 0
        const follow = () => {
            const p = pos.current
            const t = target.current
            p.x += (t.x - p.x) * 0.25
            p.y += (t.y - p.y) * 0.25
            el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`
            raf = requestAnimationFrame(follow)
        }
        raf = requestAnimationFrame(follow)

        const onMove = (e: PointerEvent) => {
            target.current = { x: e.clientX, y: e.clientY }

            const inLeftZone = e.clientX <= EDGE_ZONE
            const inRightZone = e.clientX >= window.innerWidth - EDGE_ZONE

            if (inLeftZone && canPrev) {
                setDir("left")
                setVisible(true)
            } else if (inRightZone && canNext) {
                setDir("right")
                setVisible(true)
            } else {
                setVisible(false)
            }
        }

        const onDown = (e: PointerEvent) => {
            down.current = { x: e.clientX, y: e.clientY }
        }

        const onClick = (e: MouseEvent) => {
            const d = down.current
            if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return

            const inLeftZone = e.clientX <= EDGE_ZONE
            const inRightZone = e.clientX >= window.innerWidth - EDGE_ZONE

            if (inLeftZone && canPrev) onPrev()
            else if (inRightZone && canNext) onNext()
        }

        const onLeave = () => setVisible(false)

        window.addEventListener("pointermove", onMove, { passive: true })
        window.addEventListener("pointerdown", onDown, { passive: true })
        window.addEventListener("click", onClick)
        window.addEventListener("blur", onLeave)
        document.documentElement.addEventListener("pointerleave", onLeave)

        return () => {
            cancelAnimationFrame(raf)
            window.removeEventListener("pointermove", onMove)
            window.removeEventListener("pointerdown", onDown)
            window.removeEventListener("click", onClick)
            window.removeEventListener("blur", onLeave)
            document.documentElement.removeEventListener("pointerleave", onLeave)
            document.body.style.cursor = ""
        }
    }, [visible, canPrev, canNext, onPrev, onNext])

    if (!enabled) return null

    return (
        <div
            ref={followRef}
            aria-hidden
            className={`pointer-events-none fixed left-0 top-0 z-[9990] flex h-12 w-12 items-center justify-center rounded-full border border-foreground/15 bg-background/60 text-foreground backdrop-blur-md transition-[opacity,scale] duration-200 ${
                visible ? "scale-100 opacity-100" : "scale-75 opacity-0"
            }`}
        >
            {dir === "right" ? (
                <ArrowRight className="h-4 w-4" />
            ) : (
                <ArrowLeft className="h-4 w-4" />
            )}
        </div>
    )
}
