import { Metadata } from 'next';
import Link from 'next/link';
import Container from '@/app/_components/container';

export const metadata: Metadata = {
  title: 'Cairnholm - Joseph Sutorus',
  description: 'Cairnholm is a personal life-operating-system: habits, meals, budget, fitness, travel, and more in one dashboard, with an AI assistant that can answer questions about your own data.',
};

const highlights = [
  {
    title: 'Everything in one place',
    description:
      'Habits, mood, journals, workouts, meals, budget, debts, savings, parks, restaurants, vacations, tasks, goals, and relationships all live in a single dashboard instead of a dozen disconnected apps.',
  },
  {
    title: 'Ranger, an AI assistant that knows your data',
    description:
      "A built-in chat assistant can answer questions like \"how's my spending this month\" or \"what habits have I been slipping on\" by actually querying your data, not guessing from a generic prompt.",
  },
  {
    title: 'Nudges instead of notifications overload',
    description:
      'Scheduled jobs generate proactive nudges, wellbeing insights, and a weekly chronicle from your own activity, then respect quiet hours before anything reaches your phone.',
  },
  {
    title: 'A guided onboarding',
    description:
      'New accounts walk through a five-step "Ascent" — Trailhead, Trails, Basecamp, Ranger, Summit — that sets preferences and introduces the assistant before dropping you into the dashboard.',
  },
];

export default function CairnholmPage() {
  return (
    <Container>
      <div className="py-24">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-16">
            <Link
              href="/projects"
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
              Back to Projects
            </Link>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6">
              Cairnholm
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl">
              A personal life-operating-system that pulls the things worth tracking &mdash;
              habits, meals, budget, fitness, travel, and more &mdash; into one dashboard,
              with an AI assistant that actually understands your own data.
            </p>
            <div className="w-24 h-1 bg-primary rounded-full mt-6"></div>
          </div>

          {/* CTA row */}
          <div className="flex flex-wrap gap-4 mb-16">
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
            <Link
              href="/projects/cairnholm/architecture"
              className="inline-flex items-center gap-2 px-8 py-3 text-lg font-semibold text-foreground bg-muted hover:bg-muted/70 rounded-lg transition-all duration-200"
            >
              Read the architecture
            </Link>
          </div>

          {/* What it is */}
          <div className="prose prose-lg dark:prose-invert max-w-none mb-16">
            <p className="text-xl text-foreground/90 leading-relaxed mb-6">
              Most life-tracking apps make you pick one thing to track. Cairnholm started
              from the opposite question: what if habits, meals, budget, workouts, media,
              and relationships all lived behind the same login, so patterns across them
              were actually visible?
            </p>
            <p className="text-xl text-foreground/90 leading-relaxed">
              It's built as a full product, not a spreadsheet &mdash; a Next.js dashboard,
              a dedicated API, scheduled background jobs for nudges and insights, and a
              chat assistant (nicknamed &ldquo;Ranger&rdquo;) that can query your own data
              to answer questions about it.
            </p>
          </div>

          {/* Highlights grid */}
          <div className="grid gap-6 sm:grid-cols-2 mb-16">
            {highlights.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl bg-muted/30 p-6 shadow-sm"
              >
                <h3 className="text-xl font-bold text-foreground mb-2">
                  {item.title}
                </h3>
                <p className="text-foreground/80 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          {/* Architecture teaser */}
          <div className="p-8 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-2xl text-center">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Curious how it's built?
            </h2>
            <p className="text-lg text-foreground/80 mb-6 max-w-2xl mx-auto">
              Cairnholm is six services working together &mdash; a Next.js frontend, a
              Hono API on Cloud Run, scheduled Cloud Functions, and a dedicated image
              conversion service. The architecture page breaks down how they all fit
              together and how it ships to production.
            </p>
            <Link
              href="/projects/cairnholm/architecture"
              className="inline-flex items-center gap-2 px-8 py-3 text-lg font-semibold text-white bg-primary hover:bg-primary/90 rounded-lg transition-all duration-200 hover:scale-105"
            >
              View the architecture
              <svg
                className="w-5 h-5"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path d="M17 8l4 4m0 0l-4 4m4-4H3"></path>
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </Container>
  );
}
