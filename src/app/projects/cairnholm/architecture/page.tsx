import { Metadata } from 'next';
import Link from 'next/link';
import Container from '@/app/_components/container';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/app/_components/table';
import { MermaidDiagram } from '@/app/_components/mermaid-diagram';
import {
  overviewDiagram,
  authDiagram,
  onboardingDiagram,
  chatDiagram,
  notificationsDiagram,
  uploadDiagram,
  deployDiagram,
} from './diagrams';

export const metadata: Metadata = {
  title: 'Cairnholm Architecture - Joseph Sutorus',
  description: 'A technical breakdown of how Cairnholm is built: six services, a shared type package, and how it all deploys to GCP and Firebase.',
};

const services = [
  {
    name: 'homepage',
    purpose: 'Next.js dashboard UI',
    runtime: 'Node.js',
    hosting: 'Firebase App Hosting',
  },
  {
    name: 'earthbound_api',
    purpose: 'Hono REST API + MCP server, owns the DB connection',
    runtime: 'Deno',
    hosting: 'GCP Cloud Run',
  },
  {
    name: 'earthbound-shared',
    purpose: 'Shared Zod types, published to JSR',
    runtime: 'Deno',
    hosting: 'JSR registry',
  },
  {
    name: 'homepage-notification-service',
    purpose: 'Scheduled AI nudges/insights + push notifications',
    runtime: 'Node.js',
    hosting: 'Firebase Cloud Functions',
  },
  {
    name: 'image_processing',
    purpose: 'HEIC/DNG/JPG → JPEG/WebP conversion',
    runtime: 'Python + Docker',
    hosting: 'GCP Cloud Run (+ local Celery/Redis)',
  },
];

const localDev = [
  { name: 'homepage', command: 'npm run dev', notes: 'localhost:3000' },
  {
    name: 'earthbound_api',
    command: 'deno task dev',
    notes: 'localhost:8000, docs at /docs, spec at /openapi',
  },
  {
    name: 'earthbound-shared',
    command: 'npx jsr publish',
    notes: 'version bump required to propagate',
  },
  {
    name: 'notification-service',
    command: 'npx firebase deploy --only functions',
    notes: 'CI also runs via GitHub Actions',
  },
  {
    name: 'image_processing',
    command: 'docker-compose up -d',
    notes: 'FastAPI + Celery + Redis; frontend via npm run dev on :5173',
  },
];

const workflows = [
  {
    title: 'Authentication',
    summary:
      'Two tokens travel on every API call: a Firebase ID token proves who the user is, and a Google-issued OIDC token satisfies Cloud Run’s IAM gate on earthbound_api itself. Requests are also rate-limited by client IP and pass through baseline security headers.',
    diagram: authDiagram,
    files: [
      'homepage/app/api/auth/firebase-session/route.ts',
      'homepage/lib/api/earthbound.ts',
      'earthbound_api/middleware/auth.ts',
      'earthbound_api/middleware/rate-limit.ts',
    ],
  },
  {
    title: 'Onboarding ("The Ascent")',
    summary:
      'First-run setup is a five-step trail metaphor — Trailhead → Trails → Basecamp → Ranger → Summit — implemented separately for desktop and mobile, but both driving the same server actions so the step sequence stays in sync.',
    diagram: onboardingDiagram,
    files: [
      'homepage/app/(onboarding)/desktop-flow/page.tsx',
      'homepage/app/(onboarding)/mobile-flow/page.tsx',
      'homepage/app/actions/onboarding.ts',
    ],
  },
  {
    title: 'Chat & AI assistant ("Ranger")',
    summary:
      'The chat widget never calls Gemini directly. Every turn goes through earthbound_api, which classifies the question, decides which domain tools Gemini is allowed to call, executes those tools against Postgres, and feeds the results back before the model answers.',
    diagram: chatDiagram,
    files: [
      'earthbound_api/chat/service.ts',
      'earthbound_api/chat/router.ts',
      'earthbound_api/chat/tools.ts',
      'earthbound_api/chat/genai.ts',
    ],
  },
  {
    title: 'Notifications & AI nudges',
    summary:
      'Scheduled Cloud Functions read a user’s recent data, ask Gemini to turn it into a short piece of copy (a nudge, a wellbeing insight, a weekly chronicle), then hand it to a task manager that respects quiet hours before anything reaches FCM.',
    diagram: notificationsDiagram,
    files: [
      'homepage-notification-service/manageNotificationTask.ts',
      'homepage-notification-service/sendNotification.ts',
    ],
  },
  {
    title: 'Photo upload & conversion',
    summary:
      'Uploads are handled server-side by the Next.js route itself, not client-side. It only calls out to the standalone image_processing service when a file actually needs converting (e.g. HEIC from an iPhone); already-web-friendly formats pass straight through.',
    diagram: uploadDiagram,
    files: [
      'homepage/lib/services/image-processor.ts',
      'image_processing/backend/app.py',
      'image_processing/backend/converter.py',
    ],
  },
];

const domains = [
  {
    title: 'Daily life & wellbeing',
    items: ['habits', 'mood', 'journals', 'achievements', 'nudges', 'scratch-pad', 'feedback'],
  },
  {
    title: 'Fitness & games',
    items: ['workouts', 'workout-activities', 'workout-goals', 'personal-records', 'steam', 'duolingo', 'sports'],
  },
  {
    title: 'Food & kitchen',
    items: ['meals', 'daily-meals', 'grocery', 'drinks'],
  },
  {
    title: 'Finance',
    items: ['budget', 'debts', 'savings', 'subscriptions', 'financial-profile', 'gift-cards'],
  },
  {
    title: 'Places & travel',
    items: ['parks', 'restaurants', 'vacations', 'locations', 'cities', 'holidays', 'saved-searches'],
  },
  {
    title: 'Planning & productivity',
    items: ['tasks', 'task-templates', 'calendar', 'goals', 'weekly', 'quick-links'],
  },
  {
    title: 'Social & relationships',
    items: ['people', 'relationship', 'events', 'creators', 'materials'],
  },
  {
    title: 'Media & culture',
    items: ['media', 'curations', 'related-content'],
  },
  {
    title: 'Platform & admin',
    items: ['admin', 'admin-chat', 'chat', 'user', 'search', 'tags', 'activity-log', 'public', 'home'],
  },
];

export default function CairnholmArchitecturePage() {
  return (
    <Container>
      <div className="py-24">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="mb-16">
            <Link
              href="/projects/cairnholm"
              className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors mb-6"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path d="M7 16l-4-4m0 0l4-4m-4 4h18"></path>
              </svg>
              Back to Cairnholm
            </Link>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6">
              How Cairnholm is built
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl">
              Six repos, one system. A Next.js dashboard talks to a Hono API on Cloud
              Run, which is the only thing that touches the database. A separate
              service handles scheduled AI nudges and push delivery, and a small
              FastAPI service converts photos on the way into storage.
            </p>
            <div className="w-24 h-1 bg-primary rounded-full mt-6"></div>
          </div>

          {/* System overview */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              System overview
            </h2>
            <p className="text-lg text-foreground/80 mb-6 leading-relaxed">
              Requests flow client &rarr; API &rarr; data; nothing else is allowed to
              reach the database directly. The shared types package isn&apos;t a
              runtime hop &mdash; it&apos;s a published package that hands the same
              validation schemas to both the frontend and the API so their contracts
              stay in sync.
            </p>
            <div className="rounded-2xl bg-muted/30 p-4 sm:p-6 overflow-x-auto">
              <div className="min-w-[720px] md:min-w-0">
                <MermaidDiagram chart={overviewDiagram} />
              </div>
            </div>
          </section>

          {/* Services table */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Services at a glance
            </h2>
            <p className="text-lg text-foreground/80 mb-6 leading-relaxed">
              The repos that make up the system, what each one is responsible for,
              and where it runs.
            </p>
            <div className="rounded-2xl bg-muted/30 p-2 sm:p-4 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Service</TableHead>
                    <TableHead>Purpose</TableHead>
                    <TableHead>Runtime</TableHead>
                    <TableHead>Hosting</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {services.map((s) => (
                    <TableRow key={s.name}>
                      <TableCell className="font-mono text-sm">{s.name}</TableCell>
                      <TableCell>{s.purpose}</TableCell>
                      <TableCell>{s.runtime}</TableCell>
                      <TableCell>{s.hosting}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <h3 className="text-xl font-bold text-foreground mt-8 mb-4">
              Local development
            </h3>
            <div className="rounded-2xl bg-muted/30 p-2 sm:p-4 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Service</TableHead>
                    <TableHead>Command</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {localDev.map((s) => (
                    <TableRow key={s.name}>
                      <TableCell className="font-mono text-sm">{s.name}</TableCell>
                      <TableCell className="font-mono text-sm">{s.command}</TableCell>
                      <TableCell>{s.notes}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>

          {/* Workflows */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-6">
              Key workflows
            </h2>
            <div className="grid gap-6">
              {workflows.map((wf) => (
                <div key={wf.title} className="rounded-2xl bg-muted/30 p-6">
                  <h3 className="text-2xl font-bold text-foreground mb-3">
                    {wf.title}
                  </h3>
                  <p className="text-foreground/80 leading-relaxed mb-4">
                    {wf.summary}
                  </p>
                  <div className="rounded-xl bg-background p-4 sm:p-6 overflow-x-auto mb-4">
                    <div className="min-w-[560px] md:min-w-0">
                      <MermaidDiagram chart={wf.diagram} />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {wf.files.map((file) => (
                      <code
                        key={file}
                        className="px-2 py-1 text-xs rounded-md bg-background border border-border text-foreground/70"
                      >
                        {file}
                      </code>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Deployment & infrastructure */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Deployment &amp; infrastructure
            </h2>
            <p className="text-lg text-foreground/80 mb-6 leading-relaxed">
              Everything ships from the same GitHub repo to a handful of GCP and
              Firebase surfaces. Production secrets never live in the repo &mdash;
              they&apos;re pulled from Secret Manager at build time.
            </p>

            <div className="rounded-2xl bg-muted/30 p-4 sm:p-6 overflow-x-auto">
              <div className="min-w-[720px] md:min-w-0">
                <MermaidDiagram chart={deployDiagram} />
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-border bg-background p-5 text-sm text-foreground/80">
              <strong className="text-foreground">Secrets: </strong>
              A build script pulls roughly a dozen named secrets (Firebase keys, auth
              secrets, and third-party integration keys) from GCP Secret Manager during
              the production build. Several are marked optional so a missing
              integration key doesn&apos;t fail the whole build.
            </div>
          </section>

          {/* API domain reference */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              API domain reference
            </h2>
            <p className="text-lg text-foreground/80 mb-6 leading-relaxed">
              54 route domains grouped by the part of the app they serve. Every widget
              on the dashboard talks to one or more of these.
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {domains.map((d) => (
                <div key={d.title} className="rounded-xl bg-muted/30 p-5">
                  <h4 className="font-bold text-foreground mb-3">{d.title}</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {d.items.map((item) => (
                      <span
                        key={item}
                        className="px-2 py-0.5 text-xs font-mono rounded bg-background border border-border text-foreground/70"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* CTA */}
          <div className="p-8 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-2xl text-center">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              See it in action
            </h2>
            <p className="text-lg text-foreground/80 mb-6 max-w-2xl mx-auto">
              Read more about what Cairnholm does day to day, or go check out the
              live app.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link
                href="/projects/cairnholm"
                className="inline-flex items-center gap-2 px-8 py-3 text-lg font-semibold text-foreground bg-muted hover:bg-muted/70 rounded-lg transition-all duration-200"
              >
                Back to overview
              </Link>
              <a
                href="https://cairnholm.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-8 py-3 text-lg font-semibold text-white bg-primary hover:bg-primary/90 rounded-lg transition-all duration-200 hover:scale-105"
              >
                Visit cairnholm.com
                <svg
                  className="w-5 h-5"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </Container>
  );
}
