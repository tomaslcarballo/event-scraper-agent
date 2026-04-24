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

// Website-specific scrapers
export async function scrapeNiceToClub(): Promise<ScrapedEvent[]> {
  const html = await scrapeWebsite('https://nicetoclub.com/agenda/');
  const $ = parseHTML(html);
  const events: ScrapedEvent[] = [];

  $('[data-event], .event-item, .agenda-item').each((_, element) => {
    const $el = $(element);
    
    try {
      const title = $el.find('h3, .event-title, .title').text().trim();
      const date = $el.find('[data-date], .date, .fecha').text().trim();
      const location = $el.find('[data-location], .location, .lugar').text().trim();
      const imageUrl = $el.find('img').attr('src') || $el.find('[data-image]').attr('data-image');
      const eventUrl = $el.find('a').attr('href') || '';
      const time = $el.find('[data-time], .time, .horario').text().trim();
      const price = $el.find('[data-price], .price, .precio').text().trim();

      if (title && (date || location)) {
        events.push({
          title,
          date,
          location,
          imageUrl: imageUrl ? resolveUrl(imageUrl, 'https://nicetoclub.com') : undefined,
          eventUrl: resolveUrl(eventUrl, 'https://nicetoclub.com'),
          time,
          price,
        });
      }
    } catch (error) {
      console.error('[v0] Error parsing NiceToClub event:', error);
    }
  });

  return events;
}

export async function scrapeLuma(): Promise<ScrapedEvent[]> {
  const html = await scrapeWebsite('https://luma.com/discover');
  const $ = parseHTML(html);
  const events: ScrapedEvent[] = [];

  $('[data-event], .event, [role="article"]').each((_, element) => {
    const $el = $(element);
    
    try {
      const title = $el.find('h3, [data-testid*="title"], .event-name').text().trim();
      const date = $el.find('[data-date], .date, [data-testid*="date"]').text().trim();
      const location = $el.find('[data-location], .location, [data-testid*="location"]').text().trim();
      const imageUrl = $el.find('img').attr('src');
      const eventUrl = $el.find('a[href*="/events/"]').attr('href') || '';
      const time = $el.find('.time, [data-testid*="time"]').text().trim();

      if (title && (date || location)) {
        events.push({
          title,
          date,
          location,
          imageUrl,
          eventUrl: resolveUrl(eventUrl, 'https://luma.com'),
          time,
        });
      }
    } catch (error) {
      console.error('[v0] Error parsing Luma event:', error);
    }
  });

  return events;
}

export async function scrapeTurismoBA(): Promise<ScrapedEvent[]> {
  const html = await scrapeWebsite(
    'https://turismo.buenosaires.gob.ar/es/article/que-hacer-esta-semana'
  );
  const $ = parseHTML(html);
  const events: ScrapedEvent[] = [];

  $('.event-item, .activity, [data-event]').each((_, element) => {
    const $el = $(element);
    
    try {
      const title = $el.find('h3, h4, .title').text().trim();
      const date = $el.find('[data-date], .date, .fecha').text().trim();
      const location = $el.find('[data-location], .location, .lugar').text().trim();
      const description = $el.find('p, .description').text().trim();
      const imageUrl = $el.find('img').attr('src');
      const eventUrl = $el.find('a').attr('href') || '';

      if (title && (date || location)) {
        events.push({
          title,
          date,
          location,
          description,
          imageUrl: imageUrl ? resolveUrl(imageUrl, 'https://turismo.buenosaires.gob.ar') : undefined,
          eventUrl: resolveUrl(eventUrl, 'https://turismo.buenosaires.gob.ar'),
        });
      }
    } catch (error) {
      console.error('[v0] Error parsing TurismoBА event:', error);
    }
  });

  return events;
}

export async function scrapeFeverUp(): Promise<ScrapedEvent[]> {
  const html = await scrapeWebsite(
    'https://feverup.com/es/buenos-aires?srsltid=AfmBOop19qD9N5Ol5iG_yLLrt9Pn41SHeB0VFBTxjC9G09OgcJky75_s'
  );
  const $ = parseHTML(html);
  const events: ScrapedEvent[] = [];

  $('[data-event], .event-card, [data-testid="event-card"]').each((_, element) => {
    const $el = $(element);
    
    try {
      const title = $el.find('h3, .event-title, [data-testid*="title"]').text().trim();
      const date = $el.find('[data-date], .date, [data-testid*="date"]').text().trim();
      const location = $el.find('[data-location], .location, [data-testid*="location"]').text().trim();
      const imageUrl = $el.find('img').attr('src');
      const eventUrl = $el.find('a[href*="/e/"]').attr('href') || '';
      const price = $el.find('[data-price], .price, .precio').text().trim();

      if (title && (date || location)) {
        events.push({
          title,
          date,
          location,
          imageUrl,
          eventUrl: resolveUrl(eventUrl, 'https://feverup.com'),
          price,
        });
      }
    } catch (error) {
      console.error('[v0] Error parsing FeverUp event:', error);
    }
  });

  return events;
}

export async function scraiBairesSecreta(): Promise<ScrapedEvent[]> {
  const html = await scrapeWebsite('https://bairessecreta.com/');
  const $ = parseHTML(html);
  const events: ScrapedEvent[] = [];

  $('[data-event], .event, .post, article').each((_, element) => {
    const $el = $(element);
    
    try {
      const title = $el.find('h3, h2, .title').text().trim();
      const date = $el.find('[data-date], .date, .fecha').text().trim();
      const location = $el.find('[data-location], .location, .lugar').text().trim();
      const description = $el.find('p, .excerpt, .description').first().text().trim();
      const imageUrl = $el.find('img').attr('src');
      const eventUrl = $el.find('a').attr('href') || '';

      if (title && (date || location)) {
        events.push({
          title,
          date,
          location,
          description,
          imageUrl: imageUrl ? resolveUrl(imageUrl, 'https://bairessecreta.com') : undefined,
          eventUrl: resolveUrl(eventUrl, 'https://bairessecreta.com'),
        });
      }
    } catch (error) {
      console.error('[v0] Error parsing BairesSecreta event:', error);
    }
  });

  return events;
}

export async function scrapeLaTangente(): Promise<ScrapedEvent[]> {
  const html = await scrapeWebsite('https://tickets.latangente.com.ar/');
  const $ = parseHTML(html);
  const events: ScrapedEvent[] = [];

  $('[data-event], .event, .show, [data-testid="event"]').each((_, element) => {
    const $el = $(element);
    
    try {
      const title = $el.find('h3, h2, .title, .event-name').text().trim();
      const date = $el.find('[data-date], .date, .fecha').text().trim();
      const location = $el.find('[data-location], .location, .venue').text().trim();
      const imageUrl = $el.find('img').attr('src');
      const eventUrl = $el.find('a').attr('href') || '';
      const time = $el.find('[data-time], .time, .horario').text().trim();
      const price = $el.find('[data-price], .price, .entry').text().trim();

      if (title && (date || location)) {
        events.push({
          title,
          date,
          location,
          imageUrl: imageUrl ? resolveUrl(imageUrl, 'https://tickets.latangente.com.ar') : undefined,
          eventUrl: resolveUrl(eventUrl, 'https://tickets.latangente.com.ar'),
          time,
          price,
        });
      }
    } catch (error) {
      console.error('[v0] Error parsing LaTangente event:', error);
    }
  });

  return events;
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
  console.log('[v0] Starting scrape of all websites...');
  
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

  console.log('[v0] Scraping complete. Total events:', 
    [...results.values()].reduce((sum, events) => sum + events.length, 0)
  );

  return results;
}
