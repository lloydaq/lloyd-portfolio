import type { Screenshot } from './site';

// Everything on this page was checked against the Scamuraii repository at commit
// 4a96e0e on main (github.com/lloydaq/Scamuraii, 7 December 2026): its
// README.md, phases.md, memory.md, docs/demo-script.md and code. File paths are relative
// to that repository. The top-10 placing at ForgeX was supplied by the owner on 2026-12-07. The event's AI key expired on 6 December 2026, so what runs today
// without keys is stated separately from what was built and tested during the event.

export const scamuraii = {
  name: 'Scamuraii',
  tagline: 'Fire drills for scam calls',
  summary:
    'Consented, realistic practice scam calls for India’s elderly, in Kannada, Hindi and English. A family member sends a practice call to a parent’s phone; an AI caller plays a scam script, stops the moment the parent gives in, and coaches them; the family sees each slip, the hang-up time and tips. Built in a team of two for the ForgeX 2026 hackathon, where it placed in the top 10.',
  stack:
    'Next.js 16, TypeScript, Tailwind CSS, shadcn/ui; Supabase (Postgres, Auth); Claude through OpenRouter; Hey Koala voice agent with Sarvam speech; Vercel',
  event: 'ForgeX 2026 hackathon (5–6 December 2026), top 10; team Monolith with Om Patkar',
  site: 'https://scamuraii.vercel.app',
  /**
   * The one-minute promotional video, served from public/scamuraii/. Not added yet: set
   * this to its path (for example '/scamuraii/scamuraii-ad.mp4') once the file is in public/.
   */
  video: undefined as string | undefined,
  disclaimer:
    'Every caller organisation is fictional (“SafeBank Demo”, “Central Cyber Bureau”), every call opens with a fixed notice that it is practice, and the caller never asks for a real OTP, PIN, card or ID number. The event’s AI key has expired, so the public site plays ready-made English practice calls instead of AI-written ones, and live voice calls are offline.',
} as const;

export const features = [
  ['Stack', scamuraii.stack],
  ['Built', 'Tap-to-reply drill, live voice call, browser talk mode, family accounts and dashboard, belts, AI coaching and reports'],
  ['Languages', 'Kannada, Hindi and English, for the caller, the coaching and the tips'],
  ['Safety', 'Fixed practice notice written by code, fictional organisations only, no secrets ever asked for, no audio stored'],
  ['Event', scamuraii.event],
  ['Status', 'Deployed on Vercel; AI and voice keys expired after the event, ready-made calls play instead'],
] as const;

/** One drill, from the family's send to the report, as the README describes it. */
export const flow = [
  ['Send', 'A family member, logged in, picks a parent, a scam type and a level, ticks consent and taps Send call. The script is written in the background at once.'],
  ['Ring', 'The parent’s linked phone rings with an incoming practice call. Only calls their family sent can appear there.'],
  ['Call', 'The AI caller escalates: authority, then fishing questions, then pressure, then the big ask. Each risky answer is a slip, tagged with its pressure tactic.'],
  ['Coach', 'On a major slip, or a third minor one, the caller drops the act, explains the warning signs and has the parent say the safe reply once.'],
  ['Report', 'The family’s page shows the slips with their times, pass or not, hang-up time, weak-spot tactic, belt, and tips for the family and the parent.'],
] as const;

export interface Decision {
  title: string;
  why: string;
  cost: string;
}

export const decisions: Decision[] = [
  {
    title: 'The safety notice is code, not model output',
    why: 'Every call opens with a fixed “this is a practice call, you can stop at any time” notice in all three languages (lib/scenario.ts). The live voice agent speaks it as an uninterruptible greeting, so the model can never skip it.',
    cost: 'The opening is the same every time, which a repeat user will recognise.',
  },
  {
    title: 'The “yes” is the slip, not the secret',
    why: 'The caller asks whether the parent will pay, open a link or share a code, never for the code itself. Any digits that still reach a stored slip are replaced with “[number removed]” (lib/redact.ts).',
    cost: 'A drill cannot test the moment someone reads out a real number, only the agreement before it.',
  },
  {
    title: 'Three ways to take a call',
    why: 'A live Hey Koala voice agent is the main path; if it cannot connect, browser talk mode (Chrome speech recognition plus the same caller prompt) takes over; the tap-to-reply drill needs neither.',
    cost: 'Three call paths share one prompt and slip logic, and each needs its own testing.',
  },
  {
    title: 'Keep working when a service fails',
    why: 'Without a working AI key the tap drill plays ready-made calls (lib/ready-scenarios.ts); without the voice service the browser reads the caller aloud; AI tips fall back to rule-based ones.',
    cost: 'Ready-made calls are English only, and the same few scripts repeat.',
  },
  {
    title: 'Every voice endpoint is signed',
    why: 'The agent’s config webhook, its tools and its call events take a per-drill HMAC credential (TOOL_SECRET); forged and unsigned requests were refused in tests.',
    cost: 'The webhook must be reachable from the internet, so live calls only work on the deployed site, not on localhost.',
  },
];

export const safetyPoints = [
  'Consent twice: the family confirms the parent agreed, and the parent agrees again before every call.',
  'Fictional organisations only; the prompt bans real banks, CBI, RBI, police and named people.',
  'The caller never asks for an OTP, PIN, password, CVV, card, account, Aadhaar or PAN number.',
  'The agent ends the call with reassurance if the parent sounds distressed.',
  'No audio and no phone numbers are stored; parents are known by an alias.',
  'Row-level security is on with no policies, so only the server can read or write the tables; every API route is rate-limited.',
] as const;

export const limitations = [
  'The event’s AI key expired on 6 December 2026: AI-written calls, live voice calls and talk mode are offline until a new key is set.',
  'Ready-made fallback calls are in English only.',
  'Hindi and Kannada text has not had a native-speaker review.',
  'Talk mode needs Chrome, and each caller turn takes about 3 to 5 seconds.',
  'No automated test suite: flows were checked with API-level scripts (22 checks for accounts) and in a browser.',
] as const;

// Captured with Playwright from Scamuraii running locally (next build && next start) with
// no API keys, at 1440×900 in both of its themes: the landing page, a ready-made KYC
// practice call after one risky reply, and the coaching screen that ended it.
export const screenshots: Screenshot[] = [
  {
    light: '/scamuraii/scamuraii-home-light.png',
    dark: '/scamuraii/scamuraii-home-dark.png',
    width: 2880,
    height: 1800,
    alt: 'Scamuraii landing page: “Fire drills for scam calls” stamp, the headline “Practise the call before a scammer makes it.”, buttons to set up calls for parents or try a practice call, the languages English, Hindi and Kannada, and a brush-drawn ensō circle.',
    caption: 'The landing page. Families set up calls for their parents; anyone can try a practice call on their own.',
  },
  {
    light: '/scamuraii/scamuraii-call-light.png',
    dark: '/scamuraii/scamuraii-call-dark.png',
    width: 2880,
    height: 1800,
    alt: 'A practice call in progress: a notice that the AI is offline so this is a ready-made call, the fixed practice-call notice, the fictional SafeBank Demo caller threatening to block the account, the reply “Oh no. What do I need to do?”, the caller sending a link, and three reply choices.',
    caption: 'A ready-made KYC call, after one risky reply. The practice notice always comes first, from code, not the model.',
  },
  {
    light: '/scamuraii/scamuraii-coaching-light.png',
    dark: '/scamuraii/scamuraii-coaching-dark.png',
    width: 2880,
    height: 1800,
    alt: 'Coaching after the call: the risky and the safe choice, “Well done. You ended the call safely.”, then each warning sign (a deadline today, a link by SMS, being told not to tell the branch) with what to do.',
    caption: 'The coaching screen: each answer, each warning sign, and what to do instead.',
  },
];
