import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-black">
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm">
        <h1 className="text-4xl font-bold text-center mb-12 bg-gradient-to-r from-indigo-400 to-purple-600 bg-clip-text text-transparent">EventSmart OS</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          <Link href="/organizer" className="block group px-8 py-12 rounded-2xl border border-indigo-500/20 bg-indigo-950/20 hover:bg-indigo-900/40 transition">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <span>🛡️</span> Organizer Dashboard
            </h2>
            <p className="text-indigo-200/60">Global command center for tracking density and predicting crowd bottlenecks.</p>
          </Link>

          <Link href="/attendee" className="block group px-8 py-12 rounded-2xl border border-purple-500/20 bg-purple-950/20 hover:bg-purple-900/40 transition">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <span>📱</span> Attendee App
            </h2>
            <p className="text-purple-200/60">Live optimized navigation and smart routing nudges to get to your destination.</p>
          </Link>
        </div>
      </div>
    </main>
  );
}
