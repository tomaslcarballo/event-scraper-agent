# Buenos Aires Event Scraper Agent

An AI-powered event scraping agent built for the **Vercel Hackathon (Track 1: Workflow)**. This agent automatically scrapes 6 event websites in Buenos Aires, normalizes the data using AI, stores images in Vercel Blob, and commits results to GitHub daily.

## 🎯 What it does

1. **Scrapes 6 Event Websites** (in parallel)
   - nicetoclub.com/agenda/
   - luma.com/discover
   - turismo.buenosaires.gob.ar
   - feverup.com/es/buenos-aires
   - bairessecreta.com
   - tickets.latangente.com.ar

2. **Intelligent Data Normalization** with AI
   - Uses GPT-4 Turbo with `generateObject` for structured output
   - Normalizes dates to ISO format (YYYY-MM-DD)
   - Categorizes events (Música, Teatro, Arte, etc.)
   - Extracts venue, time, price, and descriptions

3. **Image Processing**
   - Downloads images from event websites
   - Uploads to Vercel Blob for permanent, accessible URLs
   - Solves issues with relative URLs and expired links

4. **GitHub Integration**
   - Commits processed events as JSON to GitHub
   - Overwrites single `events.json` file daily
   - Automatic commits via Octokit

5. **Automatic Scheduling**
   - Runs daily via Vercel Crons (2 AM UTC by default)
   - Manual trigger available via API endpoint

## 🚀 Deployment & Setup

### 1. Environment Variables

Add these to your Vercel project settings:

```env
# AI
OPENAI_API_KEY=sk-...your-key...

# GitHub
GITHUB_TOKEN=ghp_...personal-access-token...
GITHUB_REPO=owner/your-repo
GITHUB_PATH=data/events.json

# Vercel Blob (auto-generated on deploy)
BLOB_READ_WRITE_TOKEN=...auto-generated...
```

**How to get them:**
- **OpenAI API Key**: https://platform.openai.com/api-keys
- **GitHub Token**: https://github.com/settings/tokens (give `repo` scope)
- **Vercel Blob Token**: Auto-generated when you deploy to Vercel

### 2. Deploy to Vercel

```bash
# Option A: Using Git
git push origin main  # Vercel auto-deploys

# Option B: Using Vercel CLI
vercel --env OPENAI_API_KEY=sk-... --env GITHUB_TOKEN=ghp_...
```

### 3. Test the Agent

Visit your deployed URL:
- **Home**: `https://your-app.vercel.app/`
- **Dashboard**: `https://your-app.vercel.app/dashboard`
- **Manual Trigger**: `POST https://your-app.vercel.app/api/scrape-events`

## 📁 Project Structure

```
/app
  /api
    /scrape-events     # Main orchestration endpoint
  /dashboard           # Monitoring dashboard
  page.tsx            # Home page

/lib
  /schemas
    event.ts          # Zod schemas for validation
  /scrapers
    scraper.ts        # Web scraping logic (Cheerio)
  /agents
    event-transformer.ts  # AI transformation (generateObject)
  images.ts           # Image download & Blob upload
  github.ts           # GitHub integration (Octokit)

vercel.json           # Cron configuration
```

## 🔧 How It Works

### Execution Flow

```
1. Trigger (Manual or Cron)
   ↓
2. Scrape All Websites (Parallel)
   ↓
3. For Each Source:
   a) Download Images
   b) Upload to Vercel Blob
   c) Transform with AI (GPT-4)
   d) Apply Zod Schema Validation
   ↓
4. Merge & Deduplicate Events
   ↓
5. Upload to GitHub
   ↓
6. Return Stats
```

### AI Transformation

The agent sends raw HTML/scraped text to GPT-4 with a detailed prompt:

```json
{
  "titulo": "Event title in Spanish",
  "fechaInicio": "2026-04-26",
  "fechaFin": "2026-04-26",
  "categoria": "Musica",
  "lugar": "Centro Cultura",
  "horario": "21:00 - 04:00",
  "precio": "Entrada: $500",
  "imagen": "https://blob.vercel-storage.com/...",
  "url": "https://original-event-url.com",
  "fuente": "nicetoclub.com"
}
```

## 📊 Output

The agent generates a JSON file that looks like:

```json
[
  {
    "titulo": "Noche Electrónica",
    "fechaInicio": "2026-04-26",
    "fechaFin": "2026-04-26",
    "categoria": "Música",
    "lugar": "Niceto Club",
    "horario": "23:00 - 05:00",
    "precio": "Entrada: $500",
    "imagen": "https://blob.vercel-storage.com/event-1234567-abc.jpg",
    "url": "https://nicetoclub.com/event/123",
    "fuente": "nicetoclub.com"
  },
  ...
]
```

## 🎯 Hackathon Highlights

This project showcases:

✓ **Vercel Ecosystem Integration**
  - Next.js 16 (App Router)
  - Vercel Blob for image storage
  - Vercel Crons for scheduling
  - Vercel Deployments

✓ **AI SDK 6 Best Practices**
  - `generateObject` for structured outputs
  - Zod schema validation
  - Streaming and type safety

✓ **Intelligent Web Scraping**
  - Handles 6 different website structures
  - AI-powered data normalization
  - Image processing at scale

✓ **Production-Ready Architecture**
  - Error handling & graceful fallbacks
  - Rate limiting awareness
  - Comprehensive logging

## 🛠️ Development

### Local Testing

```bash
# Install dependencies
pnpm install

# Start dev server
pnpm dev

# Visit http://localhost:3000/dashboard
# Click "Ejecutar Scraper Ahora" to test
```

### Debugging

Check logs in the dashboard or view the Vercel Logs:

```bash
vercel logs https://your-app.vercel.app/api/scrape-events
```

Console logs are prefixed with `[v0]` for easy tracking.

## ⚙️ Configuration

### Change Cron Schedule

Edit `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/scrape-events",
      "schedule": "0 2 * * *"  // 2 AM UTC daily
    }
  ]
}
```

### Change Output File Path

Set `GITHUB_PATH` environment variable:

```env
GITHUB_PATH=data/ba-events.json
```

### Change GitHub Repository

Set `GITHUB_REPO` environment variable:

```env
GITHUB_REPO=myusername/my-events-repo
```

## 🐛 Troubleshooting

**Issue**: Images not uploading to Blob
- Check `BLOB_READ_WRITE_TOKEN` is set in Vercel
- Ensure Vercel Blob is enabled in project

**Issue**: GitHub upload fails
- Verify `GITHUB_TOKEN` has `repo` scope
- Check `GITHUB_REPO` format is `owner/repo`
- Ensure token hasn't expired

**Issue**: AI transformation is slow
- Normal - GPT-4 takes ~2-5 seconds per event
- Max duration is set to 300 seconds (5 min)

**Issue**: Scrapers returning empty results
- Some websites may have changed their HTML structure
- Update selectors in `/lib/scrapers/scraper.ts`

## 📝 License

MIT - Use freely for hackathons and projects

## 🤝 Support

For issues or questions:
1. Check the console logs in the dashboard
2. Review Vercel deployment logs
3. Check environment variables are set correctly
4. Verify GitHub token has proper permissions

---

**Built for Vercel Hackathon 2026** 🚀
Track 1: Workflow SDK • AI-Powered Agents
