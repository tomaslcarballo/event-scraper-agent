import { generateObject } from 'ai';
import { z } from 'zod';
import { Event, EventSchema } from '@/lib/schemas/event';
import { ScrapedEvent } from '@/lib/scrapers/scraper';

// Valid categories from the JSON format
const VALID_CATEGORIES = ['Danza', 'Gastronomía', 'Música', 'Teatro', 'Feria', 'Artes visuales'];

// Map variations to valid categories
const categoryMap: Record<string, string> = {
  'concierto': 'Música',
  'concert': 'Música',
  'show': 'Música',
  'dj': 'Música',
  'fiesta': 'Música',
  'club': 'Música',
  'electrónica': 'Música',
  'cine': 'Artes visuales',
  'película': 'Artes visuales',
  'film': 'Artes visuales',
  'foto': 'Artes visuales',
  'fotografía': 'Artes visuales',
  'arte': 'Artes visuales',
  'galería': 'Artes visuales',
  'exposición': 'Artes visuales',
  'visual': 'Artes visuales',
  'danza': 'Danza',
  'baile': 'Danza',
  'ballet': 'Danza',
  'teatro': 'Teatro',
  'obra': 'Teatro',
  'comedia': 'Teatro',
  'stand-up': 'Teatro',
  'feria': 'Feria',
  'market': 'Gastronomía',
  'mercado': 'Gastronomía',
  'gastronomía': 'Gastronomía',
  'comida': 'Gastronomía',
  'vino': 'Gastronomía',
  'cerveza': 'Gastronomía',
  'café': 'Gastronomía',
  'asado': 'Gastronomía',
  'empanada': 'Gastronomía',
};

function parseDate(dateStr: string | undefined): string | null {
  if (!dateStr || dateStr.length === 0) return null;

  // Try to parse Spanish date formats
  const dateStr2 = dateStr.toLowerCase().trim();

  // Already in YYYY-MM-DD format
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr2)) {
    return dateStr2;
  }

  // Spanish months map
  const monthMap: Record<string, number> = {
    enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6,
    julio: 7, agosto: 8, septiembre: 9, octubre: 10, noviembre: 11, diciembre: 12,
    jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
  };

  // Try DD/MM/YYYY or D/M/YYYY
  const match1 = dateStr2.match(/(\d{1,2})[\/\-\s](\d{1,2})[\/\-\s](\d{4})/);
  if (match1) {
    const day = parseInt(match1[1], 10);
    const month = parseInt(match1[2], 10);
    const year = parseInt(match1[3], 10);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }

  // Try "16 ABRIL 2026" or "16ABR2026" format
  const match2 = dateStr2.match(/(\d{1,2})\s*([a-záéíóú]+)\s*(\d{4})/);
  if (match2) {
    const day = parseInt(match2[1], 10);
    const monthStr = match2[2];
    const year = parseInt(match2[3], 10);
    const month = monthMap[monthStr.substring(0, 3)];
    if (month && day >= 1 && day <= 31) {
      return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }

  // Try "APRIL 16" style (for Luma and other English sites)
  const match3 = dateStr2.match(/([a-záéíóú]+)\s*(\d{1,2})/);
  if (match3) {
    const monthStr = match3[1];
    const day = parseInt(match3[2], 10);
    const month = monthMap[monthStr.substring(0, 3)];
    if (month && day >= 1 && day <= 31) {
      const year = new Date().getFullYear();
      return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }

  return null;
}

function normalizeCategory(categoryStr: string | undefined): string {
  if (!categoryStr) return 'Música'; // Default category

  const normalized = categoryStr.toLowerCase().trim();

  // Check if it's already a valid category
  if (VALID_CATEGORIES.includes(categoryStr.trim())) {
    return categoryStr.trim();
  }

  // Try to map it
  for (const [key, value] of Object.entries(categoryMap)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return value;
    }
  }

  // Find partial match
  for (const [key, value] of Object.entries(categoryMap)) {
    if (normalized.includes(key.substring(0, 3))) {
      return value;
    }
  }

  // Default to Música
  return 'Música';
}

function isValidField(value: string | undefined): boolean {
  if (!value || value.length === 0) return false;

  const normalized = value.toLowerCase().trim();

  // Reject placeholder values
  const invalidPatterns = [
    'por confirmar',
    'a confirmar',
    'consultar',
    'próximamente',
    'tbd',
    'na',
    'n/a',
    'sin especificar',
    'no especificado',
    'lugar no especificado',
    'cualquier cosa',
    'nada',
    'a definir',
  ];

  return !invalidPatterns.some((pattern) => normalized.includes(pattern));
}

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

    // Get today's date as fallback
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    // Try to parse date, use today as fallback
    let parsedDate = parseDate(scrapedEvent.date);
    if (!parsedDate) {
      console.warn('[v0] Could not parse date:', scrapedEvent.date, '- using today as fallback');
      parsedDate = todayStr;
    }
    const parsedEndDate = parseDate(scrapedEvent.endDate) || parsedDate;

    const prompt = `
You are an expert event data normalizer for Buenos Aires events.
Transform the following scraped event data into a properly structured JSON event object.

IMPORTANT: 
- Dates MUST be in ISO format YYYY-MM-DD
- Category MUST be one of: Danza, Gastronomía, Música, Teatro, Feria, Artes visuales
- All fields must have real values, no placeholders like "Por confirmar" or "Consultar"
- If a field is missing, use a reasonable default based on the event type

Scraped Event Data:
- Title: ${scrapedEvent.title}
- Date Start: ${parsedDate}
- Date End: ${parsedEndDate || parsedDate}
- Location: ${scrapedEvent.location}
- Description: ${scrapedEvent.description || 'Not provided'}
- Time: ${scrapedEvent.time || 'Not provided'}
- Price: ${scrapedEvent.price || 'Not provided'}
- Image URL: ${imageUrl || 'No image'}
- Source URL: ${scrapedEvent.eventUrl}
- Source: ${source}

Return ONLY valid JSON (no markdown, no extra text):
{
  "titulo": "Event title in Spanish (max 100 chars)",
  "fechaInicio": "${parsedDate}",
  "fechaFin": "${parsedEndDate || parsedDate}",
  "categoria": "One of: Danza, Gastronomía, Música, Teatro, Feria, Artes visuales",
  "lugar": "Specific venue/location (not generic)",
  "horario": "HH:MM format or time range like 20:00 - 23:00",
  "precio": "Ticket price info or 'Entrada gratuita'",
  "imagen": "${imageUrl || 'https://via.placeholder.com/400x300'}",
  "url": "${scrapedEvent.eventUrl}"
}
`;

    try {
      console.log('[v0] Calling generateObject with AI Gateway...');
      const result = await generateObject({
        model: 'openai/gpt-4-turbo',
        schema: TransformEventSchema,
        prompt,
        temperature: 0.5,
      });

      if (result.object?.evento) {
        const evento = result.object.evento;
        console.log('[v0] Event transformed:', evento.titulo);
        return evento;
      }
    } catch (aiError) {
      console.error('[v0] AI transformation failed:', aiError instanceof Error ? aiError.message : String(aiError));
    }

    // Fallback: Manual transformation with validation
    console.log('[v0] Using fallback transformer for:', scrapedEvent.title);

    const lugar = isValidField(scrapedEvent.location)
      ? scrapedEvent.location
      : 'Buenos Aires';

    const horario = isValidField(scrapedEvent.time)
      ? scrapedEvent.time
      : '20:00';

    const precio = isValidField(scrapedEvent.price)
      ? scrapedEvent.price
      : 'Entrada gratuita';

    const categoria = normalizeCategory(scrapedEvent.category || '');

    const transformedEvent = {
      titulo: scrapedEvent.title.substring(0, 100),
      fechaInicio: parsedDate,
      fechaFin: parsedEndDate || parsedDate,
      categoria,
      lugar,
      horario,
      precio,
      imagen: imageUrl || 'https://via.placeholder.com/400x300',
      url: scrapedEvent.eventUrl || '',
    };
    
    console.log('[v0] Fallback transformed:', transformedEvent.titulo, '|', transformedEvent.fechaInicio);
    return transformedEvent;
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error('[v0] Error transforming event:', scrapedEvent.title, errorMsg);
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

  const valid = transformedEvents.filter((event): event is Event => event !== null);
  console.log(`[v0] Successfully transformed ${valid.length}/${scrapedEvents.length} events`);
  return valid;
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
