import Link from "next/link"
import Image from "next/image"

export const metadata = {
  title: "Post Jobs Free — HireFlow for Employers",
  description: "Post your vacancies free until March 2027. No recruitment fees. No placement fees. AI writes your job advert in minutes.",
}

export default function EmployersPage() {
  return (
    <main className="min-h-screen bg-[#050816] text-white">
      <div className="mx-auto max-w-5xl px-6 py-8">

        {/* Nav */}
        <header className="mb-12 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <Image src="/logo.png" alt="HireFlow" width={32} height={32} className="rounded-md" />
            <span className="font-semibold text-sm">HireFlow</span>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/jobs" className="text-white/50 hover:text-white transition">Jobs Board</Link>
            <Link href="/employer/signup"
              style={{ backgroundColor: "#06b6d4", color: "#000" }}
              className="rounded-xl px-4 py-2 font-bold text-sm transition hover:opacity-90">
              Post a job free →
            </Link>
          </div>
        </header>

        {/* Hero */}
        <section className="text-center py-12">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
            🎉 Free to post until 31 March 2027
          </div>
          <h1 className="text-4xl font-bold sm:text-5xl lg:text-6xl mt-4 mb-6">
            Advertise your vacancies.<br />Pay nothing until 2027.
          </h1>
          <p className="text-lg text-white/60 max-w-2xl mx-auto leading-8">
            Post jobs on HireFlow for free until 31 March 2027. No recruitment fees. No placement fees. AI writes your job advert in minutes — just tell us the role and we do the rest.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/employer/signup"
              style={{ backgroundColor: "#06b6d4", color: "#000" }}
              className="rounded-xl px-6 py-3 font-bold text-sm transition hover:opacity-90">
              Post your first job free →
            </Link>
            <Link href="/jobs"
              className="rounded-xl border border-white/20 px-6 py-3 font-semibold text-sm text-white transition hover:bg-white/10">
              See the jobs board
            </Link>
          </div>
          <p className="mt-4 text-xs text-white/30">Free until 31 March 2027 · From £19/job after that · 1 month notice before any changes</p>
        </section>

        {/* How it works */}
        <section className="py-16">
          <h2 className="text-2xl font-bold text-center mb-10">How it works</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { step: "1", title: "Create your free account", desc: "Sign up in 2 minutes. No credit card required. Just your company name and email." },
              { step: "2", title: "AI writes your job advert", desc: "Tell us the role, location and requirements. Our AI generates a professional job description instantly." },
              { step: "3", title: "Go live on the jobs board", desc: "Your vacancy appears on HireFlow's jobs board immediately after a quick review. Applications come straight to you." },
            ].map(({ step, title, desc }) => (
              <div key={step} className="rounded-2xl border border-white/10 bg-white/4 p-6">
                <div className="mb-4 inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold" style={{ backgroundColor: "#06b6d4", color: "#000" }}>{step}</div>
                <h3 className="font-bold mb-2">{title}</h3>
                <p className="text-sm text-white/50 leading-6">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Benefits */}
        <section className="py-10 rounded-3xl border border-white/10 bg-white/4 px-8 mb-16">
          <h2 className="text-2xl font-bold mb-8 text-center">Why employers choose HireFlow</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {[
              { icon: "🆓", title: "Free until March 2027", desc: "Post as many jobs as you need at no cost. We'll give you at least 1 month's notice before any pricing changes." },
              { icon: "🤖", title: "AI-written job adverts", desc: "No more staring at a blank page. Enter the basics and get a professional, engaging job description in seconds." },
              { icon: "🎯", title: "Reach motivated candidates", desc: "HireFlow attracts job seekers who are actively improving their applications — not passive browsers." },
              { icon: "📋", title: "Applications straight to you", desc: "Candidates apply directly — no middleman, no recruiter markup, no placement fees. Ever." },
              { icon: "🔍", title: "Searchable jobs board", desc: "Your vacancy appears on our searchable jobs board alongside hundreds of other live UK and US listings." },
              { icon: "📊", title: "Simple dashboard", desc: "Manage all your job postings from one place. Edit, pause, or close vacancies any time." },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="flex gap-4">
                <span className="text-2xl shrink-0">{icon}</span>
                <div>
                  <h3 className="font-semibold mb-1">{title}</h3>
                  <p className="text-sm text-white/50 leading-6">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section className="py-10 text-center mb-16">
          <h2 className="text-2xl font-bold mb-4">Simple, transparent pricing</h2>
          <p className="text-white/50 mb-8">No surprises. No hidden fees.</p>
          <div className="grid gap-6 sm:grid-cols-2 max-w-2xl mx-auto">
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-6 text-left">
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400 mb-2">Now — March 2027</p>
              <p className="text-4xl font-bold mb-1">Free</p>
              <p className="text-sm text-white/50 mb-4">Post unlimited jobs at no cost</p>
              <ul className="space-y-2 text-sm text-white/60">
                <li>✅ Unlimited job postings</li>
                <li>✅ AI job description writer</li>
                <li>✅ Applications direct to you</li>
                <li>✅ Dashboard access</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/4 p-6 text-left">
              <p className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-2">From April 2027</p>
              <p className="text-4xl font-bold mb-1">£19<span className="text-lg font-normal text-white/40">/job</span></p>
              <p className="text-sm text-white/50 mb-4">Pay only when you post</p>
              <ul className="space-y-2 text-sm text-white/60">
                <li>✅ Everything in free</li>
                <li>✅ Priority listing</li>
                <li>✅ No subscription needed</li>
                <li>✅ No placement fees</li>
              </ul>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-10 mb-16">
          <h2 className="text-2xl font-bold text-center mb-8">Common questions</h2>
          <div className="space-y-5 max-w-2xl mx-auto">
            {[
              { q: "How long does it take to post a job?", a: "About 2 minutes. Create your account, fill in the role details, and AI generates the description. It goes live after a quick review." },
              { q: "Where does my job appear?", a: "Your vacancy appears on HireFlow's searchable jobs board, visible to all job seekers browsing by keyword and location." },
              { q: "How do I receive applications?", a: "Candidates apply directly through HireFlow. Applications are sent straight to your email — no middleman involved." },
              { q: "When does the free period end?", a: "Free posting runs until 31 March 2027. We'll give you at least 1 month's notice before any pricing changes are introduced." },
              { q: "Is there a limit on how many jobs I can post?", a: "No limit during the free period. Post as many vacancies as you need." },
            ].map(({ q, a }) => (
              <div key={q} className="rounded-2xl border border-white/10 bg-white/4 p-5">
                <h3 className="font-semibold mb-2">{q}</h3>
                <p className="text-sm text-white/50 leading-6">{a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="text-center py-12 rounded-3xl border border-cyan-500/20 bg-cyan-500/5 mb-12">
          <h2 className="text-3xl font-bold mb-4">Ready to post your first job?</h2>
          <p className="text-white/50 mb-8">Free until 31 March 2027. No credit card. No commitment.</p>
          <Link href="/employer/signup"
            style={{ backgroundColor: "#06b6d4", color: "#000" }}
            className="rounded-xl px-8 py-4 font-bold text-sm transition hover:opacity-90 inline-block">
            Get started free →
          </Link>
        </section>

        <footer className="text-center text-xs text-white/25 py-6">
          <p>© 2026 HireFlow · <Link href="/" className="hover:text-white/50">Home</Link> · <Link href="/jobs" className="hover:text-white/50">Jobs Board</Link> · <Link href="/employer/signup" className="hover:text-white/50">Post a Job</Link></p>
        </footer>
      </div>
    </main>
  )
}
