import Hero from "@/components/hero/Hero";
import Work from "@/components/sections/Work";
import Contact from "@/components/sections/Contact";
import AudienceProvider from "@/components/audience/AudienceProvider";
import Dial from "@/components/audience/Dial";
import { CopyText } from "@/components/audience/RichText";
import SmoothScroll from "@/components/ui/SmoothScroll";
import Desk from "@/components/agents/Desk";
import PostcardWall from "@/components/postcards/PostcardWall";
import Logo from "@/components/ui/Logo";

const aiOn = Boolean(process.env.GROQ_API_KEY || process.env.GEMINI_API_KEY);

function SectionHead({ label, meta, children }: { label: string; meta: string; children: React.ReactNode }) {
  return (
    <>
      <div className="mb-10 flex items-baseline justify-between border-b border-line pb-4 text-[13px] text-ink-soft">
        <span>{label}</span>
        <span>{meta}</span>
      </div>
      <p className="display mb-12 max-w-4xl text-[clamp(2rem,4.6vw,3.9rem)] leading-[1] sm:mb-16">{children}</p>
    </>
  );
}

const EXPERIENCE = [
  { role: "AI Engineer", org: "ProductSquads (client: 3E)", when: "2026" },
  { role: "AI/ML Engineer", org: "Zymr Systems", when: "2025–26" },
  { role: "AI / MERN Developer", org: "Datasetsmith", when: "2025" },
  { role: "MERN Developer", org: "Pavans Group", when: "2024" },
  { role: "Full Stack Developer", org: "Anant Soft Computing", when: "2022–23" },
];

export default function Home() {
  return (
    <AudienceProvider>
      <SmoothScroll />

      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-5 py-5 text-[13px] mix-blend-difference text-white sm:px-8">
        <a href="#top" className="flex items-center gap-2">
          {/* Header is mix-blend-difference: #00b2ff renders as the orange signal on paper */}
          <Logo className="h-[21px] w-auto" dot="#00b2ff" />
          <span>
            Bhautik<span className="hidden sm:inline"> Prajapati</span>
          </span>
        </a>
        <nav className="flex items-center gap-4 sm:gap-7">
          <a href="#work" className="hover:opacity-60">Work</a>
          <a href="#agents" className="hidden hover:opacity-60 sm:inline">Agents</a>
          <a href="#postcards" className="hidden hover:opacity-60 sm:inline">Postcards</a>
          <a href="#contact" className="hover:opacity-60">Contact</a>
          <a
            href="/Bhautik_Prajapati_AI_Engineer_Resume.pdf"
            target="_blank"
            rel="noreferrer"
            className="-my-1.5 rounded-full border border-white/60 px-3.5 py-1.5 transition-colors hover:bg-white hover:text-black"
          >
            Resume
          </a>
        </nav>
      </header>

      <main id="top">
        <Hero />

        <section id="about" className="grid gap-10 px-5 pt-28 sm:px-8 sm:pt-40 lg:grid-cols-12">
          <p className="text-[13px] text-ink-soft lg:col-span-3">About</p>
          <div className="lg:col-span-9">
            <p className="font-serif text-[clamp(1.75rem,3.8vw,3.25rem)] leading-[1.15] tracking-[-0.015em]">
              <CopyText field="about" />
            </p>

            <dl className="mt-20 grid grid-cols-1 border-t border-line text-[15px] sm:grid-cols-2">
              {EXPERIENCE.map((e) => (
                <div
                  key={e.org}
                  className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-line py-4 sm:odd:pr-8 sm:even:pl-8"
                >
                  <dt>
                    {e.role}
                    <span className="block text-ink-soft">{e.org}</span>
                  </dt>
                  <dd className="tabular-nums text-ink-soft">{e.when}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <Work />

        <section id="agents" className="px-5 pt-8 sm:px-8 sm:pt-12">
          <SectionHead label="Little agents" meta="Pen, Scout & Tick">
            Three tiny agents share a desk here. Give them a job and <em>watch them pass notes</em>.
          </SectionHead>
          <Desk aiOn={aiOn} />
        </section>

        <section id="postcards" className="px-5 pt-28 sm:px-8 sm:pt-40">
          <SectionHead label="Postcards" meta="Tap a card to flip it">
            Leave a postcard on the wall. AI designs the stamp, <em>the words stay yours</em>.
          </SectionHead>
          <PostcardWall aiOn={aiOn} />
        </section>

        <Contact />
      </main>
      <Dial customEnabled={aiOn} />
    </AudienceProvider>
  );
}
