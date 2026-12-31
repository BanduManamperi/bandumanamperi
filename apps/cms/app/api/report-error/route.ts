import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export const runtime = "edge"

interface ErrorReport {
  errorMessage: string
  errorStack?: string
  errorType: string
  userMessage?: string
  context: {
    url: string
    timestamp: string
    userAgent: string
    userId?: string
    userEmail?: string
    operation?: string
    [key: string]: any
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as ErrorReport

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const enhancedReport = {
      ...body,
      context: {
        ...body.context,
        userId: user?.id,
        userEmail: user?.email,
        timestamp: new Date().toISOString(),
      }
    }

    console.error("=== USER ERROR REPORT ===")
    console.error(JSON.stringify(enhancedReport, null, 2))
    console.error("========================")

    return NextResponse.json(
      { 
        success: true, 
        message: "Error report received. Thank you for your feedback!" 
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("Failed to process error report:", error)
    return NextResponse.json(
      { 
        success: false, 
        message: "Failed to submit error report" 
      },
      { status: 500 }
    )
  }
}


