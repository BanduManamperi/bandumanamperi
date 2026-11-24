import { createClient } from "@/lib/supabase/server"
import type { User } from "@supabase/supabase-js"

export interface AuthResult {
  user: User | null
  error: string | null
}

export async function verifyAuth(): Promise<AuthResult> {
  const supabase = await createClient()
  
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error) {
    console.error("Auth verification error:", error)
    return { user: null, error: "Authentication failed" }
  }

  if (!user) {
    return { user: null, error: "Unauthorized: You must be logged in" }
  }

  return { user, error: null }
}

export async function requireAuth(): Promise<User> {
  const { user, error } = await verifyAuth()
  
  if (error || !user) {
    throw new Error(error || "Unauthorized")
  }
  
  return user
}

export async function requireAdmin(): Promise<User> {
  const user = await requireAuth()
  
  return user
}

export async function verifyApiAuth(request: Request): Promise<AuthResult> {
  const authHeader = request.headers.get("Authorization")
  
  if (!authHeader?.startsWith("Bearer ")) {
    return verifyAuth()
  }
  
  const token = authHeader.substring(7)
  const supabase = await createClient()
  
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(token)
  
  if (error || !user) {
    return { user: null, error: "Invalid or expired token" }
  }
  
  return { user, error: null }
}




