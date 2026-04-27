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

export async function scrapeBairesSecreta(): Promise<ScrapedEvent[]> {
  console.log('[v0] Scraping BairesSecreta...');
  const events: ScrapedEvent[] = [];
  
  // Scrape main page and events section
  const urls = [
    'https://bairessecreta.com/',
    'https://bairessecreta.com/category/planes/',
    'https://bairessecreta.com/category/gastronomia/',
    'https://bairessecreta.com/category/arte-y-cultura/',
  ];

  for (const url of urls) {
    try {
      const html = await scrapeWebsite(url);
      if (!html) continue;
      
      const $ = parseHTML(html);
      
      // BairesSecreta uses article tags for posts
      $('article, .post, .entry, [class*="post-item"]').each((_, element) => {
        try {
          const $el = $(element);
          
          // Get title from heading or link
          let title = $el.find('h2 a, h3 a, .entry-title a, .post-title a').first().text().trim();
          if (!title) {
            title = $el.find('h2, h3, .entry-title, .post-title').first().text().trim();
          }
          
          // Get URL
          let eventUrl = $el.find('a[href]').first().attr('href') || '';
          
          // Get image
          let imageUrl = $el.find('img').first().attr('src') || 
                        $el.find('img').first().attr('data-src') ||
                        $el.find('img').first().attr('data-lazy-src') || '';
          
          // Get date from meta or time element
          let date = $el.find('time, .date, .entry-date, [class*="date"]').first().text().trim();
          if (!date) {
            // Try datetime attribute
            date = $el.find('time').first().attr('datetime') || '';
          }
          
          // Get excerpt/description
          let description = $el.find('.excerpt, .entry-summary, p').first().text().trim();
          
          // Determine category from URL or class
          let category = '';
          if (eventUrl.includes('gastronomia') || description.toLowerCase().includes('restaurante')) {
            category = 'gastronomia';
          } else if (eventUrl.includes('arte') || eventUrl.includes('cultura')) {
            category = 'arte';
          } else if (description.toLowerCase().includes('teatro') || description.toLowerCase().includes('obra')) {
            category = 'teatro';
          } else if (description.toLowerCase().includes('musica') || description.toLowerCase().includes('concierto')) {
            category = 'musica';
          }
          
          // Filter: only include event-like content (has date or event keywords)
          const isEvent = date.length > 0 || 
                         title.toLowerCase().includes('evento') ||
                         title.toLowerCase().includes('festival') ||
                         title.toLowerCase().includes('feria') ||
                         description.toLowerCase().includes('fecha') ||
                         description.toLowerCase().includes('evento');
          
          if (title.length > 5 && eventUrl && isEvent) {
            events.push({
              title: title.substring(0, 150),
              date: date || 'Proximamente',
              location: 'Buenos Aires',
              eventUrl: resolveUrl(eventUrl, 'https://bairessecreta.com'),
              imageUrl: imageUrl ? resolveUrl(imageUrl, 'https://bairessecreta.com') : undefined,
              description: description.substring(0, 200),
            });
            console.log(`[v0] BairesSecreta: Found "${title.substring(0, 40)}..."`);
          }
        } catch (err) {
          // Skip this element
        }
      });
    } catch (error) {
      console.error(`[v0] Error scraping BairesSecreta URL ${url}:`, error);
    }
  }

  console.log(`[v0] BairesSecreta: Total ${events.length} events found`);
  return events;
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

  const [niceToClub, luma, turismoBA, bairesSecreta, laTangente] = await Promise.all([
    scrapeNiceToClub(),
    scrapeLuma(),
    scrapeTurismoBA(),
    scrapeBairesSecreta(),
    scrapeLaTangente(),
  ]);

  results.set('nicetoclub.com', niceToClub);
  results.set('luma.com', luma);
  results.set('turismo.buenosaires.gob.ar', turismoBA);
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
