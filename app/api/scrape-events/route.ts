import { NextRequest, NextResponse } from 'next/server';
import { scrapeAllWebsites } from '@/lib/scrapers/scraper';
import { uploadImageToBlob, processImages } from '@/lib/images';
import { transformMultipleEvents, deduplicateEvents } from '@/lib/agents/event-transformer';
import { uploadEventsToGithub } from '@/lib/github';
import { Event } from '@/lib/schemas/event';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

export const maxDuration = 300; // 5 minutes for Vercel

export async function POST(request: NextRequest) {
  try {
    console.log('[v0] === Starting Event Scraper Agent ===');
    const startTime = Date.now();

    // Step 1: Scrape all websites
    console.log('[v0] Step 1: Scraping websites...');
    const scrapedResults = await scrapeAllWebsites();

    let totalScraped = 0;
    const allTransformedEvents: Event[] = [];

    // Step 2: Process each source
    console.log('[v0] Step 2: Processing events...');

    for (const [source, scrapedEvents] of scrapedResults) {
      if (scrapedEvents.length === 0) {
        console.log(`[v0] No events found for ${source}`);
        continue;
      }

      console.log(`[v0] Processing ${scrapedEvents.length} events from ${source}`);
      totalScraped += scrapedEvents.length;

      // Step 2a: Process images
      console.log(`[v0] Step 2a: Processing images for ${source}...`);
      const imageUrls = scrapedEvents.map((e) => e.imageUrl);
      const processedImageUrls = await processImages(imageUrls);

      // Step 2b: Transform with AI
      console.log(`[v0] Step 2b: Transforming events with AI for ${source}...`);
      const transformedEvents = await transformMultipleEvents(
        scrapedEvents,
        source,
        processedImageUrls
      );

      allTransformedEvents.push(...transformedEvents);

      // Add small delay between sources to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    // Step 3: Deduplicate
    console.log('[v0] Step 3: Deduplicating events...');
    const finalEvents = await deduplicateEvents(allTransformedEvents);

    // Step 4: Upload to GitHub
    console.log('[v0] Step 4: Uploading to GitHub...');
    await uploadEventsToGithub(finalEvents);

    // Step 5: Save locally for debugging (development only)
    try {
      console.log('[v0] Step 5: Saving JSON locally...');
      const dataDir = join(process.cwd(), 'public', 'data');
      await mkdir(dataDir, { recursive: true });
      
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = join(dataDir, `eventos-${timestamp}.json`);
      await writeFile(filename, JSON.stringify(finalEvents, null, 2));
      
      // Also save the latest version
      const latestFilename = join(dataDir, 'eventos-latest.json');
      await writeFile(latestFilename, JSON.stringify(finalEvents, null, 2));
      
      console.log(`[v0] JSON saved locally at /public/data/`);
    } catch (localError) {
      console.warn('[v0] Could not save locally (might be production):', localError);
    }

    const duration = Date.now() - startTime;
    console.log('[v0] === Scraper completed successfully ===');
    console.log('[v0] Duration:', duration / 1000, 'seconds');

    return NextResponse.json({
      success: true,
      message: 'Scraping completed successfully',
      stats: {
        scraped: totalScraped,
        transformed: allTransformedEvents.length,
        deduplicated: finalEvents.length,
        duration: `${(duration / 1000).toFixed(2)}s`,
        dataUrl: '/data/eventos-latest.json', // You can view locally
      },
    });
  } catch (error) {
    console.error('[v0] Error in scraper agent:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  // Allow GET for testing
  return POST(request);
}
