# bhautik-ai

Personal site of Bhautik Prajapati, AI engineer in Ahmedabad. Live at **[bhautikdev.vercel.app](https://bhautikdev.vercel.app)**.

Three small things to play with:

- **The dial.** Turn it to rewrite the whole site for a different reader: a recruiter, a founder, an engineer, my mom, or anyone you type in.
- **Little agents.** Pen, Scout and Tick share a desk. Give them a small job and watch them plan, research, check each other and pass notes.
- **Postcard wall.** Leave a note. AI designs the stamp and screens out spam. Your words stay exactly as you wrote them.

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · Tailwind CSS 4 · three.js via React Three Fiber · Lenis.
AI runs on free tiers: Groq (`openai/gpt-oss-120b`) with a Gemini fallback. Postcards and rate limits use Upstash Redis.

## Run it

```bash
npm install
cp .env.example .env.local   # add a free GROQ_API_KEY
npm run dev
```

Without an AI key the site still works; the AI features stay switched off. Without Upstash, postcards are saved to `.data/` locally.
