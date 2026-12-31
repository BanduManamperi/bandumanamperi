"use client"

import { ErrorBoundary } from "@/components/error-boundary"
import { ReactNode } from "react"

export function ProtectedErrorBoundary({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary
      onError={(error, errorInfo) => {
        console.error("Protected area error:", error, errorInfo)
      }}
    >
      {children}
    </ErrorBoundary>
  )
}


