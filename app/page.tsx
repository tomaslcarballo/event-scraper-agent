import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center bg-gradient-to-br from-background to-muted p-8 font-sans">
      <main className="w-full max-w-4xl space-y-12">
        {/* Header */}
        <div className="space-y-4 text-center">
          <h1 className="text-5xl font-bold tracking-tight">
            zero-to-agent
          </h1>
          <p className="text-xl text-muted-foreground">
            AI-Powered Event Scraper for Buenos Aires
          </p>
          <p className="text-sm text-muted-foreground">
            Vercel Hackathon - Track 1: Workflow SDK
          </p>
        </div>

        {/* CTA Card */}
        <Card className="border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10">
          <CardHeader>
            <CardTitle>Event Scraper Dashboard</CardTitle>
            <CardDescription>
              Monitor and control the event scraping agent
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard">
              <Button size="lg" className="w-full">
                → Go to Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Overview */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">What it does</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>✓ Scrapes 6 event websites in Buenos Aires</p>
              <p>✓ Extracts and normalizes event data with AI</p>
              <p>✓ Uploads images to Vercel Blob for permanent storage</p>
              <p>✓ Commits results to GitHub automatically</p>
              <p>✓ Runs daily at 2 AM UTC via Vercel Crons</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Tech Stack</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>• AI SDK 6 (generateObject)</p>
              <p>• Vercel Blob Storage</p>
              <p>• Cheerio Web Scraping</p>
              <p>• Octokit GitHub API</p>
              <p>• Zod Schema Validation</p>
            </CardContent>
          </Card>
        </div>

        {/* Sources */}
        <Card>
          <CardHeader>
            <CardTitle>Event Sources</CardTitle>
            <CardDescription>6 event websites being monitored</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded border border-border p-3">
                <p className="text-sm font-medium">Nice to Club</p>
                <p className="text-xs text-muted-foreground">nicetoclub.com</p>
              </div>
              <div className="rounded border border-border p-3">
                <p className="text-sm font-medium">Luma</p>
                <p className="text-xs text-muted-foreground">luma.com</p>
              </div>
              <div className="rounded border border-border p-3">
                <p className="text-sm font-medium">Turismo BA</p>
                <p className="text-xs text-muted-foreground">turismo.buenosaires.gob.ar</p>
              </div>
              <div className="rounded border border-border p-3">
                <p className="text-sm font-medium">Fever</p>
                <p className="text-xs text-muted-foreground">feverup.com</p>
              </div>
              <div className="rounded border border-border p-3">
                <p className="text-sm font-medium">Aires Secreta</p>
                <p className="text-xs text-muted-foreground">bairessecreta.com</p>
              </div>
              <div className="rounded border border-border p-3">
                <p className="text-sm font-medium">La Tangente</p>
                <p className="text-xs text-muted-foreground">tickets.latangente.com.ar</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground">
          <p>Hackathon Edition • Vercel Workflow • Buenos Aires Events 🎭</p>
        </div>
      </main>
    </div>
  );
}
