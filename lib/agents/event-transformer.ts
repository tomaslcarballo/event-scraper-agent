import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';
import { z } from 'zod';
import { Event, EventSchema } from '@/lib/schemas/event';
import { ScrapedEvent } from '@/lib/scrapers/scraper';

const TransformEventSchema = z.object({
  evento: EventSchema,
});

export async function transformScrapedEvent(
  scrapedEvent: ScrapedEvent,
  source: string,
  imageUrl?: string
): Promise<Event | null> {
  try {
    console.log('[v0] Transforming event:', scrapedEvent.title);

    const prompt = `
You are an expert event data normalizer for Buenos Aires events. 
Transform the following scraped event data into a properly structured JSON event object.

Scraped Event Data:
- Title: ${scrapedEvent.title}
- Date: ${scrapedEvent.date}
- End Date: ${scrapedEvent.endDate || 'Not provided'}
- Location: ${scrapedEvent.location}
- Description: ${scrapedEvent.description || 'Not provided'}
- Time: ${scrapedEvent.time || 'Not provided'}
- Price: ${scrapedEvent.price || 'Not provided'}
- Image URL: ${imageUrl || 'No image'}
- Source URL: ${scrapedEvent.eventUrl}
- Source: ${source}

Requirements:
1. Parse the date in Spanish format and convert to ISO format (YYYY-MM-DD)
2. Categorize the event appropriately (e.g., Musica, Teatro, Arte, Club, Fiesta, Danza, Cine, Gastronomía, Deportes, Conferencia, etc.)
3. Clean up the title to be concise in Spanish
4. Extract the venue/lugar clearly
5. Format the time as "HH:MM - HH:MM" if possible
6. Include price info clearly (e.g., "Entrada: $500", "Free", "Consumición mínima: $200")
7. Keep the image URL as provided
8. Use the provided source URL

Return valid JSON with these exact fields:
{
  "titulo": "Event title in Spanish",
  "fechaInicio": "YYYY-MM-DD",
  "fechaFin": "YYYY-MM-DD",
  "categoria": "Category in Spanish",
  "lugar": "Venue/Location",
  "horario": "HH:MM - HH:MM or description",
  "precio": "Price info or 'Por confirmar'",
  "imagen": "${imageUrl || 'https://via.placeholder.com/400x300'}",
  "url": "${scrapedEvent.eventUrl}",
  "fuente": "${source}"
}
`;

    const result = await generateObject({
      model: openai('gpt-4-turbo'),
      schema: TransformEventSchema,
      prompt,
      temperature: 0.7,
    });

    if (result.object.evento) {
      console.log('[v0] Event transformed successfully:', result.object.evento.titulo);
      return result.object.evento;
    }

    return null;
  } catch (error) {
    console.error('[v0] Error transforming event:', scrapedEvent.title, error);
    return null;
  }
}

export async function transformMultipleEvents(
  scrapedEvents: ScrapedEvent[],
  source: string,
  imageUrls: (string | undefined)[]
): Promise<Event[]> {
  console.log(`[v0] Transforming ${scrapedEvents.length} events from ${source}...`);

  const transformedEvents = await Promise.all(
    scrapedEvents.map((event, index) =>
      transformScrapedEvent(event, source, imageUrls[index])
    )
  );

  return transformedEvents.filter((event): event is Event => event !== null);
}

export async function deduplicateEvents(events: Event[]): Promise<Event[]> {
  console.log('[v0] Deduplicating events...');

  const seen = new Set<string>();
  const deduplicated: Event[] = [];

  // Sort by date first
  const sorted = [...events].sort((a, b) =>
    new Date(a.fechaInicio).getTime() - new Date(b.fechaInicio).getTime()
  );

  for (const event of sorted) {
    // Use a combination of title and date as unique key
    const key = `${event.titulo.toLowerCase().trim()}|${event.fechaInicio}`;

    if (!seen.has(key)) {
      seen.add(key);
      deduplicated.push(event);
    }
  }

  console.log('[v0] Deduplicated:', events.length, '→', deduplicated.length, 'events');
  return deduplicated;
}
