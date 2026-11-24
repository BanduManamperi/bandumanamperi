"use client"

import { useCallback, useState } from "react"
import { DocsNav } from "@/components/docs/docs-nav"
import { TableOfContents } from "@/components/docs/table-of-contents"
import { EditOnGitHub } from "@/components/docs/edit-on-github"

interface Heading {
  id: string
  text: string
  level: number
}

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [headings, setHeadings] = useState<Heading[]>([])

  const watchHeadings = useCallback((contentContainer: HTMLDivElement) => {
    const extractHeadings = () => {
      const headingElements = contentContainer.querySelectorAll("h1, h2, h3")
      const extracted: Heading[] = []
      const idCounts = new Map<string, number>()

      headingElements.forEach((el) => {
        const text = el.textContent?.trim() || ""
        if (!text) return

        let baseId = el.id
        if (!baseId) {
          baseId = slugify(text)
        }

        let uniqueId = baseId
        const count = idCounts.get(baseId) || 0
        if (count > 0) {
          uniqueId = `${baseId}-${count}`
        }
        idCounts.set(baseId, count + 1)

        if (el.id !== uniqueId) {
          el.id = uniqueId
        }

        extracted.push({
          id: uniqueId,
          text: text,
          level: parseInt(el.tagName.charAt(1)),
        })
      })

      setHeadings(extracted)
    }

    const timer = setTimeout(extractHeadings, 200)

    const observer = new MutationObserver(() => {
      setTimeout(extractHeadings, 100)
    })
    observer.observe(contentContainer, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['id']
    })

    return () => {
      clearTimeout(timer)
      observer.disconnect()
    }
  }, [])

  return (
    <>
      <main className="@container/main flex flex-1 flex-col bg-background rounded-2xl">
        <div className="flex h-[calc(100vh-3.5rem)]">
          <DocsNav />
          <div className="flex-1 overflow-y-auto">
            <div className="container max-w-4xl mx-auto px-6 py-12">
              <div ref={watchHeadings} className="prose prose-slate dark:prose-invert max-w-none">
                {children}
              </div>
              <EditOnGitHub />
            </div>
          </div>
          {headings.length > 0 && (
            <div className="hidden xl:block">
              <TableOfContents headings={headings} />
            </div>
          )}
        </div>
      </main>
    </>
  )
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim()
}
