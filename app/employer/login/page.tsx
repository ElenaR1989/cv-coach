"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import BrandLogo from "@/components/brand-logo"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"

export default function EmployerLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleLogin = async () => {
    if (!email || !password) { setError("Please fill in all fields."); return }
    setLoading(true)
    setError("")
    const supabase = createClient()
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
    if (signInError) { setError("Invalid email or password."); setLoading(false); return }
    router.push("/employer/dashboard")
  }

  return (
    <div className="min-h-screen bg-[#050816] text-white">
      <div className="mx-auto max-w-md px-6 py-16">
        <Link href="/" className="inline-block mb-10">
          <BrandLogo textClassName="font-semibold text-sm" />
        </Link>

        <h1 className="text-2xl font-bold mb-1">Employer sign in</h1>
        <p className="text-sm text-white/40 mb-8">Sign in to manage your job postings.</p>

        <div className="space-y-4">
          <input type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:border-cyan-400/50 transition" />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleLogin()}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:border-cyan-400/50 transition" />
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button onClick={handleLogin} disabled={loading}
            style={{ backgroundColor: "#06b6d4", color: "#000" }}
            className="w-full rounded-xl py-3 text-sm font-bold transition hover:opacity-90 disabled:opacity-50">
            {loading ? "Signing in…" : "Sign in →"}
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-white/40">
          Don't have an account? <Link href="/employer/signup" className="text-cyan-400 hover:underline">Post a job for free →</Link>
        </p>
      </div>
    </div>
  )
}
