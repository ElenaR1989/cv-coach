import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import DashboardNavbar from "@/components/dashboard-navbar"

export const metadata = {
  title: "Jobs — HireFlow",
  description: "Browse jobs matched to your skills and career goals. Free to apply.",
}

type UnifiedJob = {
  id: string
  title: string
  company: string
  location: string
  job_type: string
  salary: string | null
  description: string
  apply_url: string
  posted_at: string
  source: "hireflow" | "adzuna" | "reed" | "jooble"
}

async function fetchAdzunaJobs(keyword: string, location: string): Promise<UnifiedJob[]> {
  const appId = process.env.ADZUNA_APP_ID
  const appKey = process.env.ADZUNA_APP_KEY
  if (!appId || !appKey) return []
  try {
    const params = new URLSearchParams({
      app_id: appId,
      app_key: appKey,
      results_per_page: "50",
      "content-type": "application/json",
    })
    if (keyword) params.set("what", keyword)
    if (location) params.set("where", location)
    const revalidate = keyword || location ? 600 : 3600
    const [res1, res2] = await Promise.all([
      fetch(`https://api.adzuna.com/v1/api/jobs/gb/search/1?${params}`, { next: { revalidate } }),
      fetch(`https://api.adzuna.com/v1/api/jobs/gb/search/2?${params}`, { next: { revalidate } }),
    ])
    const results1 = res1.ok ? (await res1.json()).results ?? [] : []
    const results2 = res2.ok ? (await res2.json()).results ?? [] : []
    const data = { results: [...results1, ...results2] }
    return (data.results ?? []).map((j: Record<string, unknown>) => ({
      id: `adzuna-${j.id}`,
      title: j.title as string,
      company: (j.company as Record<string, string>)?.display_name ?? "Unknown",
      location: (j.location as Record<string, unknown>)?.display_name as string ?? "UK",
      job_type: "full-time",
      salary: j.salary_min || j.salary_max
        ? `£${Number(j.salary_min ?? 0).toLocaleString()} – £${Number(j.salary_max ?? 0).toLocaleString()}`
        : null,
      description: j.description as string ?? "",
      apply_url: j.redirect_url as string ?? "",
      posted_at: j.created as string ?? new Date().toISOString(),
      source: "adzuna" as const,
    }))
  } catch {
    return []
  }
}

async function fetchReedJobs(keyword: string, location: string): Promise<UnifiedJob[]> {
  const apiKey = process.env.REED_API_KEY
  if (!apiKey) return []
  try {
    const params = new URLSearchParams({ resultsToTake: "100" })
    if (keyword) params.set("keywords", keyword)
    if (location) params.set("locationName", location)
    const credentials = Buffer.from(`${apiKey}:`).toString("base64")
    const res = await fetch(
      `https://www.reed.co.uk/api/1.0/search?${params}`,
      {
        headers: { Authorization: `Basic ${credentials}` },
        next: { revalidate: keyword || location ? 600 : 3600 },
      }
    )
    if (!res.ok) return []
    const data = await res.json()
    return (data.results ?? []).map((j: Record<string, unknown>) => ({
      id: `reed-${j.jobId}`,
      title: j.jobTitle as string,
      company: j.employerName as string ?? "Unknown",
      location: j.locationName as string ?? "UK",
      job_type: "full-time",
      salary: j.minimumSalary || j.maximumSalary
        ? `£${Number(j.minimumSalary ?? 0).toLocaleString()} – £${Number(j.maximumSalary ?? 0).toLocaleString()}`
        : null,
      description: j.jobDescription as string ?? "",
      apply_url: j.jobUrl as string ?? "",
      posted_at: j.date as string ?? new Date().toISOString(),
      source: "reed" as const,
    }))
  } catch {
    return []
  }
}

async function fetchJoobleJobs(keyword: string, location: string): Promise<UnifiedJob[]> {
  const apiKey = process.env.JOOBLE_API_KEY
  if (!apiKey) return []
  try {
    const body: Record<string, string | number> = { resultsOnPage: 100 }
    body.keywords = keyword || "jobs"
    body.location = location || "United Kingdom"
    const res = await fetch(`https://jooble.org/api/${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      next: { revalidate: keyword || location ? 600 : 3600 },
    })
    if (!res.ok) return []
    const data = await res.json()
    return (data.jobs ?? []).map((j: Record<string, unknown>, i: number) => ({
      id: `jooble-${i}-${j.title}`,
      title: j.title as string ?? "",
      company: j.company as string ?? "Unknown",
      location: j.location as string ?? "UK",
      job_type: "full-time",
      salary: j.salary as string || null,
      description: j.snippet as string ?? "",
      apply_url: j.link as string ?? "",
      posted_at: j.updated as string ?? new Date().toISOString(),
      source: "jooble" as const,
    }))
  } catch {
    return []
  }
}

type JobsPageProps = {
  searchParams: Promise<{ q?: string; location?: string }>
}

export default async function JobsPage({ searchParams }: JobsPageProps) {
  const { q, location } = await searchParams
  const keyword = q?.trim() ?? ""
  const locationFilter = location?.trim() ?? ""

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let dbQuery = supabase
    .from("job_postings")
    .select("*, employers(company_name, location, website)")
    .eq("status", "active")
    .order("created_at", { ascending: false })

  if (keyword) dbQuery = dbQuery.ilike("title", `%${keyword}%`)
  if (locationFilter) dbQuery = dbQuery.ilike("location", `%${locationFilter}%`)

  const { data: dbJobs } = await dbQuery

  const [adzunaJobs, reedJobs, joobleJobs] = await Promise.all([
    fetchAdzunaJobs(keyword, locationFilter),
    fetchReedJobs(keyword, locationFilter),
    fetchJoobleJobs(keyword, locationFilter),
  ])

  const externalJobs: UnifiedJob[] = [...adzunaJobs, ...reedJobs, ...joobleJobs]

  const jobTypeLabel: Record<string, string> = {
    "full-time": "Full-time",
    "part-time": "Part-time",
    "contract": "Contract",
    "apprenticeship": "Apprenticeship",
    "volunteer": "Volunteer",
  }

  const hireflowJobs: UnifiedJob[] = (dbJobs ?? []).map(job => ({
    id: job.id,
    title: job.title,
    company: (job as Record<string, unknown>).company_name as string || job.employers?.company_name || "HireFlow",
    location: job.location,
    job_type: job.job_type,
    salary: job.salary_min || job.salary_max
      ? job.salary_min && job.salary_max
        ? `£${Number(job.salary_min).toLocaleString()} – £${Number(job.salary_max).toLocaleString()}`
        : job.salary_min ? `From £${Number(job.salary_min).toLocaleString()}` : `Up to £${Number(job.salary_max).toLocaleString()}`
      : null,
    description: job.description,
    apply_url: job.apply_url || "",
    posted_at: job.created_at,
    source: "hireflow" as const,
  }))

  const allJobs = [...hireflowJobs, ...externalJobs]

  return (
    <div className="min-h-screen bg-[#050816] text-white">
      <div className="mx-auto max-w-6xl px-6">
        <DashboardNavbar />
      </div>
      <div className="mx-auto max-w-3xl px-6 py-8">

        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Jobs board</h1>
          <p className="text-white/50 mb-6">Jobs matched to real career paths. Free to apply.</p>

          <form method="GET" className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              name="q"
              defaultValue={keyword}
              placeholder="Job title or keyword"
              className="flex-1 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-cyan-500/50"
            />
            <input
              type="text"
              name="location"
              defaultValue={locationFilter}
              placeholder="City or postcode"
              className="w-full sm:w-48 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-white/30 outline-none focus:border-cyan-500/50"
            />
            <button
              type="submit"
              style={{ backgroundColor: "#06b6d4", color: "#000" }}
              className="rounded-xl px-6 py-2.5 text-sm font-bold transition hover:opacity-90 whitespace-nowrap"
            >
              Search
            </button>
            {(keyword || locationFilter) && (
              <a href="/jobs" className="rounded-xl border border-white/15 px-4 py-2.5 text-sm text-white/50 transition hover:text-white whitespace-nowrap">
                Clear
              </a>
            )}
          </form>
        </div>

        {/* Quiz nudge */}
        <div className="mb-6 flex items-center justify-between gap-4 rounded-2xl border border-violet-500/20 bg-violet-500/5 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🧭</span>
            <div>
              <p className="text-sm font-semibold text-white">Not sure what job is right for you?</p>
              <p className="text-xs text-white/40">Take the 2-min quiz — we match you to roles you can realistically get.</p>
            </div>
          </div>
          <Link href="/career-quiz" className="shrink-0 rounded-xl border border-violet-400/30 px-4 py-2 text-xs font-semibold text-violet-300 transition hover:bg-violet-500/10 whitespace-nowrap">
            Take the quiz →
          </Link>
        </div>

        {allJobs.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/4 p-12 text-center">
            <p className="text-4xl mb-4">🚀</p>
            <h2 className="text-lg font-bold mb-2">Jobs coming soon</h2>
            <p className="text-sm text-white/40 mb-6 max-w-sm mx-auto">More employer vacancies are being added. In the meantime, search thousands of jobs using our Job Boards search.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/dashboard/search"
                style={{ backgroundColor: "#06b6d4", color: "#000" }}
                className="inline-block rounded-xl px-6 py-3 text-sm font-bold transition hover:opacity-90">
                Search external job boards →
              </Link>
              <Link href="/career-quiz"
                className="inline-block rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-white/60 transition hover:text-white">
                Take the free career quiz →
              </Link>
            </div>
            <p className="text-xs text-white/25 mt-6">Are you an employer? <Link href="/employer/signup" className="text-cyan-400 hover:underline">Post a job for free →</Link></p>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {allJobs.map(job => (
                <div key={job.id} className="block rounded-2xl border border-white/10 bg-white/4 p-5 hover:border-cyan-500/40 hover:bg-white/6 transition">
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-lg font-bold text-white">{job.title}</h2>
                      {job.source !== "hireflow" && (
                        <span className="shrink-0 rounded-full bg-white/6 px-2 py-0.5 text-xs text-white/30">{job.source === "adzuna" ? "via Adzuna" : job.source === "reed" ? "via Reed" : "via Jooble"}</span>
                      )}
                    </div>
                    <p className="text-sm text-cyan-400 font-medium mt-0.5">{job.company}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <span className="rounded-full bg-white/8 px-3 py-1 text-xs text-white/50">{job.location}</span>
                      <span className="rounded-full bg-white/8 px-3 py-1 text-xs text-white/50">{jobTypeLabel[job.job_type] ?? job.job_type}</span>
                      {job.salary && <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300">{job.salary}</span>}
                    </div>
                    <p className="mt-3 text-sm text-white/50 line-clamp-2">{job.description}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <p className="text-xs text-white/25">
                      Posted {new Date(job.posted_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                    {job.source === "hireflow" && !job.apply_url ? (
                      <Link href={user ? `/dashboard` : `/signup`}
                        style={{ backgroundColor: "#06b6d4", color: "#000" }}
                        className="rounded-xl px-5 py-2 text-sm font-bold transition hover:opacity-90">
                        {user ? "Apply with HireFlow →" : "Sign up to apply →"}
                      </Link>
                    ) : (
                      <a href={job.apply_url} target="_blank" rel="noreferrer noopener"
                        style={{ backgroundColor: "#06b6d4", color: "#000" }}
                        className="rounded-xl px-5 py-2 text-sm font-bold transition hover:opacity-90">
                        Apply now →
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {externalJobs.length > 0 && (
              <p className="mt-6 text-center text-xs text-white/20">
                Jobs sourced from{" "}
                <a href="https://www.adzuna.co.uk" target="_blank" rel="noreferrer" className="underline hover:text-white/40">Adzuna</a>
                {", "}
                <a href="https://www.reed.co.uk" target="_blank" rel="noreferrer" className="underline hover:text-white/40">Reed</a>
                {" and "}
                <a href="https://jooble.org" target="_blank" rel="noreferrer" className="underline hover:text-white/40">Jooble</a>
              </p>
            )}
          </>
        )}

        <div className="mt-10 text-center">
          <p className="text-sm text-white/30">Not sure what job is right for you?</p>
          <Link href="/career-quiz" className="text-sm text-cyan-400 hover:underline">Take the free career quiz →</Link>
        </div>
      </div>
    </div>
  )
}
