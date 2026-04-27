import * as cheerio from 'cheerio';

export interface ScrapedEvent {
  title: string;
  date: string;
  endDate?: string;
  location: string;
  description?: string;
  imageUrl?: string;
  eventUrl: string;
  time?: string;
  price?: string;
}

export async function scrapeWebsite(url: string): Promise<string> {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    if (!response.ok) {
      console.error(`[v0] Failed to fetch ${url}: ${response.status}`);
      return '';
    }

    return await response.text();
  } catch (error) {
    console.error(`[v0] Error scraping ${url}:`, error);
    return '';
  }
}

export function parseHTML(html: string) {
  return cheerio.load(html);
}

// Generic event extractor - tries multiple strategies
function extractEventsFromElements(
  $: any,
  elements: any,
  baseUrl: string,
  siteName: string
): ScrapedEvent[] {
  const events: ScrapedEvent[] = [];

  elements.each((_, element: any) => {
    try {
      const $el = $(element);
      
      // Multiple strategies to find title
      let title = 
        $el.find('h2, h3, h4, .title, .name, .event-title, [class*="title"]').first().text().trim() ||
        $el.find('a').first().attr('title') ||
        $el.find('a').first().text().trim() ||
        $el.attr('title') ||
        $el.attr('aria-label') ||
        '';

      // Multiple strategies to find date
      let date = 
        $el.find('time, [data-date], .date, .fecha, [class*="date"], [class*="when"]').first().text().trim() ||
        $el.find('time').first().attr('datetime') ||
        '';

      // Multiple strategies to find location
      let location = 
        $el.find('[data-location], .location, .lugar, .venue, [class*="location"], [class*="venue"]').first().text().trim() ||
        $el.find('[class*="address"]').first().text().trim() ||
        '';

      // Multiple strategies to find image
      let imageUrl = 
        $el.find('img').first().attr('src') ||
        $el.find('img').first().attr('data-src') ||
        $el.find('[style*="background-image"]').first().attr('style')?.match(/url\(['"]?(.*?)['"]?\)/)?.[1] ||
        '';

      // Multiple strategies to find URL
      let eventUrl = 
        $el.find('a[href]').first().attr('href') ||
        $el.attr('href') ||
        '';

      // Multiple strategies to find time
      let time = 
        $el.find('[data-time], .time, .horario, [class*="time"]').first().text().trim() ||
        '';

      // Multiple strategies to find price
      let price = 
        $el.find('[data-price], .price, .precio, [class*="price"], [class*="entry"]').first().text().trim() ||
        '';

      // Description
      let description = 
        $el.find('p, .description, [class*="description"]').first().text().trim() ||
        '';

      // Clean up extracted data
      title = title.substring(0, 200).replace(/\s+/g, ' ').trim();
      date = date.substring(0, 100).replace(/\s+/g, ' ').trim();
      location = location.substring(0, 150).replace(/\s+/g, ' ').trim();

      // Only add if we have minimum viable data
      if (title.length > 3 && (date.length > 2 || location.length > 2)) {
        const event: ScrapedEvent = {
          title,
          date: date || 'Fecha no especificada',
          location: location || 'Lugar no especificado',
          eventUrl: resolveUrl(eventUrl, baseUrl),
        };

        if (imageUrl) event.imageUrl = resolveUrl(imageUrl, baseUrl);
        if (time) event.time = time;
        if (price) event.price = price;
        if (description) event.description = description;

        events.push(event);
        console.log(`[v0] ${siteName}: Found event "${title.substring(0, 40)}..."`);
      }
    } catch (error) {
      console.error(`[v0] Error parsing ${siteName} event:`, error);
    }
  });

  return events;
}

// Website-specific scrapers
export async function scrapeNiceToClub(): Promise<ScrapedEvent[]> {
  console.log('[v0] Scraping NiceToClub...');
  const html = await scrapeWebsite('https://nicetoclub.com/agenda/');
  if (!html) return [];
  
  const $ = parseHTML(html);
  
  // Try multiple element strategies
  let elements = $('[data-event], [class*="event"], [class*="agenda"], .card, article');
  if (elements.length === 0) {
    elements = $('div[role*="article"], div[class*="item"]');
  }

  console.log(`[v0] NiceToClub: Found ${elements.length} elements`);
  return extractEventsFromElements($, elements, 'https://nicetoclub.com', 'NiceToClub');
}

export async function scrapeLuma(): Promise<ScrapedEvent[]> {
  console.log('[v0] Scraping Luma...');
  const html = await scrapeWebsite('https://luma.com/discover');
  if (!html) return [];
  
  const $ = parseHTML(html);
  
  let elements = $('[data-event], [class*="event"], [role="article"], a[href*="/events/"]');
  if (elements.length === 0) {
    elements = $('article, section[class*="event"], div[class*="card"]');
  }

  console.log(`[v0] Luma: Found ${elements.length} elements`);
  return extractEventsFromElements($, elements, 'https://luma.com', 'Luma');
}

export async function scrapeTurismoBA(): Promise<ScrapedEvent[]> {
  console.log('[v0] Scraping Turismo BA...');
  const html = await scrapeWebsite(
    'https://turismo.buenosaires.gob.ar/es/article/que-hacer-esta-semana'
  );
  if (!html) return [];
  
  const $ = parseHTML(html);
  
  let elements = $('[data-event], [class*="event"], [class*="activity"], article, .post');
  if (elements.length === 0) {
    elements = $('div[class*="item"], section[class*="content"]');
  }

  console.log(`[v0] Turismo BA: Found ${elements.length} elements`);
  return extractEventsFromElements($, elements, 'https://turismo.buenosaires.gob.ar', 'Turismo BA');
}

export async function scrapeFeverUp(): Promise<ScrapedEvent[]> {
  console.log('[v0] Scraping FeverUp...');
  const html = await scrapeWebsite(
    'https://feverup.com/es/buenos-aires'
  );
  if (!html) return [];
  
  const $ = parseHTML(html);
  
  let elements = $('[data-event], [class*="event"], [class*="card"], [data-testid*="event"]');
  if (elements.length === 0) {
    elements = $('article, div[role="article"], a[href*="/e/"]');
  }

  console.log(`[v0] FeverUp: Found ${elements.length} elements`);
  return extractEventsFromElements($, elements, 'https://feverup.com', 'FeverUp');
}

export async function scraiBairesSecreta(): Promise<ScrapedEvent[]> {
  console.log('[v0] Scraping Aires Secreta...');
  const html = await scrapeWebsite('https://bairessecreta.com/');
  if (!html) return [];
  
  const $ = parseHTML(html);
  
  let elements = $('[data-event], [class*="event"], article, .post, [class*="item"]');
  if (elements.length === 0) {
    elements = $('div[class*="card"], section[class*="content"]');
  }

  console.log(`[v0] Aires Secreta: Found ${elements.length} elements`);
  return extractEventsFromElements($, elements, 'https://bairessecreta.com', 'Aires Secreta');
}

export async function scrapeLaTangente(): Promise<ScrapedEvent[]> {
  console.log('[v0] Scraping La Tangente...');
  const html = await scrapeWebsite('https://tickets.latangente.com.ar/');
  if (!html) return [];
  
  const $ = parseHTML(html);
  
  let elements = $('[data-event], [class*="event"], [class*="show"], article, [data-testid*="event"]');
  if (elements.length === 0) {
    elements = $('div[role="article"], section[class*="content"]');
  }

  console.log(`[v0] La Tangente: Found ${elements.length} elements`);
  return extractEventsFromElements($, elements, 'https://tickets.latangente.com.ar', 'La Tangente');
}

// Helper to resolve relative URLs to absolute
function resolveUrl(url: string, baseUrl: string): string {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  if (url.startsWith('//')) return `https:${url}`;
  if (url.startsWith('/')) return `${baseUrl}${url}`;
  return `${baseUrl}/${url}`;
}

export async function scrapeAllWebsites(): Promise<Map<string, ScrapedEvent[]>> {
  console.log('[v0] === Starting complete scrape ===');
  
  const results = new Map<string, ScrapedEvent[]>();

  const [niceToClub, luma, turismoBA, feverUp, bairesSecreta, laTangente] = await Promise.all([
    scrapeNiceToClub(),
    scrapeLuma(),
    scrapeTurismoBA(),
    scrapeFeverUp(),
    scraiBairesSecreta(),
    scrapeLaTangente(),
  ]);

  results.set('nicetoclub.com', niceToClub);
  results.set('luma.com', luma);
  results.set('turismo.buenosaires.gob.ar', turismoBA);
  results.set('feverup.com', feverUp);
  results.set('bairessecreta.com', bairesSecreta);
  results.set('tickets.latangente.com.ar', laTangente);

  const totalEvents = [...results.values()].reduce((sum, events) => sum + events.length, 0);
  console.log('[v0] === Scraping complete ===');
  console.log(`[v0] Total events scraped: ${totalEvents}`);
  
  // Log breakdown by site
  results.forEach((events, site) => {
    console.log(`[v0] ${site}: ${events.length} events`);
  });

  return results;
}
