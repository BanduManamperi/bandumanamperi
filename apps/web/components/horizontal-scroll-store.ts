type Listener = () => void

let activePanelId: string | null = null
let goToFn: (id: string) => void = () => {}
const listeners = new Set<Listener>()

export function subscribe(listener: Listener): () => void {
    listeners.add(listener)
    return () => {
        listeners.delete(listener)
    }
}

export function getActivePanelId(): string | null {
    return activePanelId
}

export function getServerActivePanelId(): null {
    return null
}

export function setActivePanelId(id: string | null): void {
    if (id !== activePanelId) {
        activePanelId = id
        listeners.forEach((l) => l())
    }
}

export function registerGoToPanel(fn: (id: string) => void): void {
    goToFn = fn
}

export function goToPanel(id: string): void {
    goToFn(id)
}
