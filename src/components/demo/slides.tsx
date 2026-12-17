"use client";
// Full-screen slides for Presenter mode: the symposium content the live demo can't show
// (business challenges, course concepts, estimated vs actual impact, cost, prompt engineering).
import type { ReactNode } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowRight, Banknote, Bot, ChefHat, CheckCircle2, Clock, Database, Globe, LayoutDashboard, Leaf,
  MessageCircle, PackageX, Smartphone, Sparkles, TrendingUp, Users, UserX,
} from "lucide-react";
import Logo from "../logo";
import { CASE_STUDY, TEAM, type SlideId } from "./present-steps";

const Frame = ({ children, dark = false }: { children: ReactNode; dark?: boolean }) => (
  <section className={`min-h-dvh w-full ${dark ? "bg-brand text-white" : "bg-cream text-ink"}`}>
    <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col justify-center px-6 pb-20 pt-10 lg:px-10">{children}</div>
  </section>
);
const Kicker = ({ children, light = false }: { children: ReactNode; light?: boolean }) => (
  <p className={`font-display text-sm font-extrabold uppercase tracking-[0.2em] lg:text-base ${light ? "text-accent" : "text-brand"}`}>{children}</p>
);
const H = ({ children }: { children: ReactNode }) => (
  <h2 className="mt-2 font-display text-3xl font-extrabold leading-[1.05] tracking-tight lg:text-5xl">{children}</h2>
);
const Source = ({ children }: { children: ReactNode }) => <p className="pt-6 text-xs text-ink/50 lg:text-sm">Sources: {children}</p>;
const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`rounded-card bg-white p-5 shadow-sm ring-1 ring-black/5 ${className}`}>{children}</div>
);
const Tag = ({ n }: { n: number }) => (
  <span title={`Required technology ${n}`} className="ml-auto grid size-6 shrink-0 place-items-center rounded-full bg-ink text-xs font-extrabold text-white">{n}</span>
);

const Box = ({ icon: Icon, t, d, n }: { icon: typeof Globe; t: string; d: string; n: number }) => (
  <Card className="p-4">
    <p className="flex items-center gap-2 font-display text-lg font-extrabold"><Icon className="size-5 text-brand" />{t}<Tag n={n} /></p>
    <p className="text-sm text-ink/65">{d}</p>
  </Card>
);

function Title() {
  return (
    <Frame dark>
      <div className="grid items-center gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <Kicker light>AI in Business Symposium 2026 · Restaurants and food services</Kicker>
          <h1 className="mt-4 font-display text-6xl font-extrabold uppercase italic leading-[0.9] lg:text-8xl">Well<span className="text-accent">burger</span></h1>
          <p className="mt-5 font-display text-2xl font-bold lg:text-3xl">AI-powered ordering and operations for {CASE_STUDY}</p>
          <p className="mt-4 max-w-xl text-white/80 lg:text-lg">
            Wellburger is a fictional prototype brand: no {CASE_STUDY} logos or trademarks are used. The business case comes from our Business Modernisation Project proposal.
          </p>
        </div>
        <Logo className="mx-auto size-48 drop-shadow-2xl lg:size-72" title="Wellburger" />
      </div>
      <div className="mt-8 border-t border-white/20 pt-6">
        <p className="text-xs font-bold uppercase tracking-widest text-white/60">Team</p>
        <p className="mt-1 text-lg font-semibold lg:text-xl">{TEAM.join(" · ")}</p>
        <p className="mt-1 text-sm text-white/70">CIT3021 Foundation of Information Systems · School of Computing and Information Technology, University of Technology, Jamaica</p>
      </div>
    </Frame>
  );
}

function Jamaica() {
  const stats = [["−0.6%", "Labour productivity"], ["−0.2%", "Capital productivity"], ["−0.4%", "Total factor productivity"]];
  return (
    <Frame>
      <Kicker>Why it matters for Jamaica</Kicker>
      <H>Jamaica became less productive every year from 2001 to 2019</H>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map(([v, l]) => (
          <Card key={l} className="p-6">
            <p className="font-display text-5xl font-extrabold text-brand lg:text-7xl">{v}</p>
            <p className="mt-2 font-display text-lg font-bold">{l}</p>
            <p className="text-sm text-ink/60">average change per year</p>
          </Card>
        ))}
      </div>
      <div className="mt-6 grid gap-4 text-lg sm:grid-cols-3 lg:text-xl">
        <p><b>The cause:</b> manual processes and slow technology adoption, especially in MSMEs.</p>
        <p><b>The opening:</b> 97.2% of Jamaicans have a mobile phone, so customers are already reachable.</p>
        <p><b>The tools:</b> AI, no-code builders and the cloud make modernising affordable without big IT budgets.</p>
      </div>
      <Source>Jamaica Productivity Centre (2021), cited in the symposium brief · Bank of Jamaica, National Financial Inclusion Study (2024)</Source>
    </Frame>
  );
}

function Challenges() {
  const items = [
    [Clock, "Peak-hour bottlenecks", "Cashiers key in every order and handle cash, so queues build at busy branches like Constant Spring, Barbican and Portmore."],
    [PackageX, "Disconnected inventory", "Tills aren't linked to the stock room. Manual counts mean late restocking and more food waste."],
    [UserX, "No customer data", "Most sales are anonymous, so there are no profiles to personalise deals or track buying habits."],
    [Banknote, "A cash-reliant market", "About 40% of Jamaicans are underbanked and 42.9% of adults don't use digital payments. Card-only apps shut them out."],
  ] as const;
  return (
    <Frame>
      <Kicker>The business</Kicker>
      <H>{CASE_STUDY}: busy restaurants, manual processes</H>
      <p className="mt-2 text-lg text-ink/70">10 restaurants · operated by GARA Restaurants Ltd since 2019 · walk-in, drive-thru and delivery</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {items.map(([Icon, t, d], i) => (
          <Card key={t} className="flex gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand"><Icon className="size-6" /></span>
            <div>
              <p className="font-display text-xl font-extrabold">{i + 1}. {t}</p>
              <p className="mt-1 text-ink/75 lg:text-lg">{d}</p>
            </div>
          </Card>
        ))}
      </div>
      <p className="mt-5 rounded-card bg-ink px-5 py-4 text-lg font-semibold text-white lg:text-xl">
        Competitors are moving: KFC Jamaica already takes website and WhatsApp orders at 36 restaurants.
      </p>
      <Source>Group proposal (2026) · Bank of Jamaica (2024) · Jamaica Observer (2020, 2024)</Source>
    </Frame>
  );
}

function Platform() {
  const flow = ["Customer texts on WhatsApp", "AI reads the order", "Server prices it, checks stock", "Kitchen tablet chimes", "Crew taps Ready", "Customer gets a WhatsApp message", "Dashboard updates"];
  return (
    <Frame>
      <Kicker>Our solution</Kicker>
      <H>Six technologies, one platform, one shared database</H>
      <div className="mt-6 grid items-center gap-4 lg:grid-cols-[1fr_auto_1.1fr_auto_1fr]">
        <div className="space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-widest text-ink/50">Customers order</p>
          <Box icon={Globe} t="Website" d="Built from prompts with AI" n={2} />
          <Box icon={Bot} t="AI chatbot" d="Answers from the live menu" n={1} />
          <Box icon={MessageCircle} t="WhatsApp + AI" d="Order by chatting" n={4} />
        </div>
        <ArrowRight className="mx-auto size-8 rotate-90 text-brand lg:rotate-0" />
        <div className="rounded-card bg-ink p-6 text-white shadow-xl">
          <Database className="size-8 text-accent" />
          <p className="mt-2 font-display text-2xl font-extrabold">Shared order service + cloud database</p>
          <ul className="mt-3 space-y-1.5 text-white/85">
            <li>• Same prices, stock and points for every channel</li>
            <li>• The server checks every AI answer</li>
            <li>• Live updates to every screen</li>
          </ul>
        </div>
        <ArrowRight className="mx-auto size-8 rotate-90 text-brand lg:rotate-0" />
        <div className="space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-widest text-ink/50">Staff act</p>
          <Box icon={ChefHat} t="Crew app" d="Kitchen display + stock" n={3} />
          <Box icon={LayoutDashboard} t="Manager dashboard" d="Sales analytics" n={5} />
          <Box icon={Sparkles} t="Forecast + AI insights" d="Plus personal deals" n={6} />
        </div>
      </div>
      <div className="mt-6">
        <p className="text-xs font-extrabold uppercase tracking-widest text-ink/50">Follow one order</p>
        <ol className="mt-2 flex flex-wrap items-center gap-2">
          {flow.map((f, i) => (
            <li key={f} className="flex items-center gap-2">
              <span className="rounded-pill bg-white px-3 py-1.5 text-sm font-bold ring-1 ring-black/10 lg:text-base"><span className="text-brand">{i + 1}</span> {f}</span>
              {i < flow.length - 1 && <ArrowRight className="size-4 text-ink/40" />}
            </li>
          ))}
        </ol>
      </div>
      <p className="pt-6 text-xs text-ink/50 lg:text-sm">Numbered badges = the six technologies required by the symposium brief.</p>
    </Frame>
  );
}

function Syllabus() {
  const rows = [
    ["Transaction processing (POS)", "Web and WhatsApp checkout: one order ID, timestamp and server pricing"],
    ["Customer relationship management", "Accounts, points, tiers, personal deals, chat history"],
    ["Supply chain management", "Live stock counts, sold-out switch, low-stock reorder alerts"],
    ["Management information system", "Dashboard reports by day, hour, item and channel"],
    ["Decision support system", "Demand forecast + prep plan; editable time-saved assumption"],
    ["Executive view (ESS)", "KPI cards across all stores"],
  ];
  const chain = [["Inbound logistics", "Stock alerts"], ["Operations", "Kitchen display"], ["Outbound logistics", "Tracker + ready message"], ["Marketing & sales", "Deals + loyalty"], ["Service", "Chatbot + WhatsApp"]];
  return (
    <Frame>
      <Kicker>Course concepts applied</Kicker>
      <H>Every feature maps to an information system from the course</H>
      <div className="mt-6 overflow-hidden rounded-card bg-white shadow-sm ring-1 ring-black/5">
        {rows.map(([a, b], i) => (
          <div key={a} className={`grid gap-1 px-5 py-3 sm:grid-cols-[1fr_1.6fr] lg:text-lg ${i ? "border-t border-black/5" : ""}`}>
            <p className="font-display font-extrabold">{a}</p><p className="text-ink/75">{b}</p>
          </div>
        ))}
      </div>
      <p className="mt-6 text-xs font-extrabold uppercase tracking-widest text-ink/50">Porter&apos;s value chain</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-5">
        {chain.map(([a, b]) => (
          <div key={a} className="rounded-xl bg-brand px-4 py-3 text-white [clip-path:polygon(0_0,92%_0,100%_50%,92%_100%,0_100%,8%_50%)] sm:pl-6">
            <p className="font-display text-sm font-extrabold lg:text-base">{a}</p><p className="text-xs text-white/85 lg:text-sm">{b}</p>
          </div>
        ))}
      </div>
      <p className="mt-5 text-lg lg:text-xl">
        <b>Strategy:</b> differentiation (convenient, personal service) backed by operational excellence · cloud computing · e-commerce · mobile app · Data Protection Act 2020
      </p>
    </Frame>
  );
}

function Impact() {
  const actual = [
    "Chatbot replies in 1–3 seconds (live tests)",
    "\"Feed 3 under J$4,000\" → a correct J$3,450 order",
    "A dairy-avoiding customer is never offered dairy",
    "WhatsApp order understood in about 1 second per message",
    "Web and WhatsApp orders reach the kitchen; \"ready\" message sent (automated browser test)",
  ];
  const est: [typeof Clock, string, string][] = [
    [Clock, "Productivity", "≈ 21 staff hours a month per restaurant freed from routine questions (20 a day × 3 min × 70% answered by bots) ≈ 210 hours across 10 restaurants"],
    [TrendingUp, "Profitability", "≈ J$89,000 a month of staff time at the J$425/hour minimum wage"],
    [Leaf, "Sustainability", "Target 10–15% less food waste; studies report 14–52% with ML forecasting"],
    [Users, "Competitiveness", "Target 10% of orders digital in year 1 (Wendy's US: over 20%)"],
  ];
  return (
    <Frame>
      <Kicker>Impact</Kicker>
      <H>What we measured, and what we estimate</H>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <div className="rounded-card bg-white p-5 ring-2 ring-green-600">
          <p className="flex items-center gap-2 font-display text-xl font-extrabold text-green-700"><CheckCircle2 className="size-6" /> Actual: prototype test results</p>
          <ul className="mt-3 space-y-2 lg:text-lg">{actual.map((a) => <li key={a} className="flex gap-2"><span className="text-green-700">✓</span>{a}</li>)}</ul>
        </div>
        <div className="rounded-card bg-white p-5 ring-2 ring-amber-500">
          <p className="flex items-center gap-2 font-display text-xl font-extrabold text-amber-700"><span className="rounded-pill bg-amber-400 px-2.5 py-0.5 text-sm text-ink">ESTIMATE</span> If {CASE_STUDY} adopts it</p>
          <ul className="mt-3 space-y-3">
            {est.map(([Icon, t, d]) => (
              <li key={t} className="flex gap-3"><Icon className="mt-1 size-5 shrink-0 text-amber-600" /><span className="lg:text-lg"><b>{t}:</b> {d}</span></li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-4 text-ink/70 lg:text-lg">Estimates use the stated assumptions and would be checked against a measured baseline during the pilot.</p>
      <Source>Prototype test log (2026) · Ministry of Labour minimum wage, July 2026 · Rodrigues et al. (2024) · Littman (2025)</Source>
    </Frame>
  );
}

function Cost() {
  const rows = [
    ["Website + app hosting (Vercel Pro)", "US$20"],
    ["Cloud database + live updates (Supabase Pro)", "US$25"],
    ["AI replies (Gemini Flash-Lite)", "under US$20 per 10,000 chats"],
    ["WhatsApp Business Platform", "free monthly allowance, then per message"],
  ];
  const phases = [
    ["Months 0–3", "Cloud POS, data policy, backup internet + power"],
    ["Months 4–6", "Web, app + WhatsApp ordering: 6-week pilot at 2 Kingston restaurants"],
    ["Months 7–12", "Kitchen screens, stock + ERP, dashboard, forecast pilot at 3 restaurants"],
    ["Years 2–3", "Voice AI trained on Patois, kiosks, supplier auto-reorder, executive dashboard"],
  ];
  return (
    <Frame>
      <Kicker>Affordability and feasibility</Kicker>
      <H>About US$65 a month runs the whole chain</H>
      <div className="mt-6 grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        <Card>
          <p className="text-xs font-extrabold uppercase tracking-widest text-ink/50">Estimated monthly running cost, 10 restaurants</p>
          <table className="mt-2 w-full lg:text-lg"><tbody>
            {rows.map(([a, b]) => <tr key={a} className="border-b border-black/5"><td className="py-2 pr-3">{a}</td><td className="py-2 text-right font-bold">{b}</td></tr>)}
            <tr><td className="pt-3 font-display text-xl font-extrabold">Total</td><td className="pt-3 text-right font-display text-xl font-extrabold text-brand">≈ US$65 ≈ J$10,000</td></tr>
          </tbody></table>
          <p className="mt-3 text-sm text-ink/65">One-time: one tablet per kitchen (≈ US$150–250 each) and staff training. Estimated time saved is worth about 8× the running cost.</p>
        </Card>
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-ink/50">Phased rollout from our proposal</p>
          <ol className="mt-2 space-y-2">
            {phases.map(([a, b], i) => (
              <li key={a} className="flex gap-3 rounded-xl bg-white p-3 ring-1 ring-black/5">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand font-display font-extrabold text-white">{i + 1}</span>
                <span className="lg:text-lg"><b>{a}:</b> {b}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-ink/70"><b>Risks covered:</b> staff training in every phase · offline mode + backup power · cash at pickup for unbanked customers</p>
        </div>
      </div>
      <Source>vercel.com/pricing · supabase.com/pricing · ai.google.dev/pricing · Meta WhatsApp pricing (checked Dec 2026; J$158 = US$1)</Source>
    </Frame>
  );
}

function Prompts() {
  const tools = [[Bot, "Claude (chat)", "Planned the solution, wrote the build brief"], [Smartphone, "Claude Code", "Built the app from the brief, phase by phase"], [Sparkles, "Gemini API", "Powers both chatbots and the AI insights"]] as const;
  const fixes = [
    ["AI added up a WhatsApp order wrong (J$3,550 vs J$4,050)", "Totals now calculated by the server"],
    ["Chatbot suggested a dairy dessert to a dairy-avoider", "Unsafe items removed from what the AI sees"],
    ["AI insights claimed causes the data couldn't show", "Prompt forbids unsupported causes"],
    ["The AI model in our brief had been retired", "Switched model; code made version-aware"],
  ];
  return (
    <Frame>
      <Kicker>Prompt engineering</Kicker>
      <H>We used AI to build it, and tested it before trusting it</H>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {tools.map(([Icon, t, d]) => (
          <Card key={t} className="flex items-start gap-3 p-4"><Icon className="size-6 shrink-0 text-brand" /><div><p className="font-display text-lg font-extrabold">{t}</p><p className="text-sm text-ink/65">{d}</p></div></Card>
        ))}
      </div>
      <p className="mt-5 text-lg lg:text-xl"><b>How the prompts evolved:</b> a detailed brief → &quot;Update 1&quot; reframed it around the six required technologies → short steering prompts per phase → demo mode and an original brand to avoid trademarks.</p>
      <div className="mt-4 overflow-hidden rounded-card bg-white ring-1 ring-black/5">
        <div className="grid grid-cols-2 bg-ink px-5 py-2 text-sm font-bold text-white"><span>Weakness found in testing</span><span>Fix</span></div>
        {fixes.map(([a, b]) => <div key={a} className="grid grid-cols-2 gap-3 border-t border-black/5 px-5 py-2.5 lg:text-lg"><span>{a}</span><span className="font-semibold text-green-700">{b}</span></div>)}
      </div>
      <p className="mt-4 text-lg lg:text-xl"><b>Reflection:</b> AI built fast, but it can get maths wrong and overclaim. The server, not the AI, controls prices, stock and allergy safety.</p>
      <Source>Group prompt log: every prompt, problem, fix and test (PROMPT_LOG.md)</Source>
    </Frame>
  );
}

function Close() {
  const url = typeof window === "undefined" ? "" : window.location.origin;
  const pillars = [["Productivity", "Staff time moves from repeat questions to cooking and serving"], ["Competitiveness", "Digital channels that match rivals, plus loyalty and analytics"], ["Sustainability", "Cook to demand, waste less food"], ["Inclusion", "WhatsApp + cash at pickup: no customer left out"]];
  return (
    <Frame dark>
      <Kicker light>What it can do for Jamaica</Kicker>
      <h2 className="mt-2 font-display text-4xl font-extrabold leading-[1.05] lg:text-6xl">Affordable AI that any Jamaican restaurant can run</h2>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {pillars.map(([t, d]) => (
          <div key={t} className="rounded-card bg-white/10 p-5 ring-1 ring-white/20"><p className="font-display text-xl font-extrabold text-accent">{t}</p><p className="mt-1 text-white/90 lg:text-lg">{d}</p></div>
        ))}
      </div>
      <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="font-display text-5xl font-extrabold lg:text-7xl">Thank you</p>
          <p className="mt-2 text-xl text-white/85">Questions and feedback welcome · scan to try the demo</p>
        </div>
        {url && (
          <div className="rounded-2xl bg-white p-3 text-center text-ink">
            <QRCodeSVG value={url} size={150} fgColor="#1d1917" />
            <p className="mt-1 max-w-[150px] truncate text-xs font-bold">{url.replace(/^https?:\/\//, "")}</p>
          </div>
        )}
      </div>
    </Frame>
  );
}

const SLIDES: Record<SlideId, () => ReactNode> = {
  title: Title, jamaica: Jamaica, challenges: Challenges, platform: Platform, syllabus: Syllabus,
  impact: Impact, cost: Cost, prompts: Prompts, close: Close,
};

export default function Slide({ id }: { id: SlideId }) {
  const render = SLIDES[id];
  return render();
}
