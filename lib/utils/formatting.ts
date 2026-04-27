/**
 * Utility functions for formatting event data
 */

/**
 * Parse Spanish date formats and return ISO format (YYYY-MM-DD)
 */
export function parseSpanishDate(dateString: string): string {
  if (!dateString) return new Date().toISOString().split('T')[0];

  try {
    // Try various Spanish date formats
    const cleaned = dateString.trim();

    // Format: "26 de abril" or "26 de abril de 2026"
    const monthNames: Record<string, number> = {
      enero: 1,
      febrero: 2,
      marzo: 3,
      abril: 4,
      mayo: 5,
      junio: 6,
      julio: 7,
      agosto: 8,
      septiembre: 9,
      octubre: 10,
      noviembre: 11,
      diciembre: 12,
    };

    // Match pattern: "DD de MONTH" or "DD de MONTH de YYYY"
    const match = cleaned.match(/(\d{1,2})\s+de\s+(\w+)(?:\s+de\s+(\d{4}))?/i);
    if (match) {
      const day = parseInt(match[1]);
      const month = monthNames[match[2].toLowerCase()] || 1;
      const year = match[3] ? parseInt(match[3]) : new Date().getFullYear();

      return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }

    // Try parsing as ISO format already
    const date = new Date(cleaned);
    if (!isNaN(date.getTime())) {
      return date.toISOString().split('T')[0];
    }

    // Return today if parsing fails
    return new Date().toISOString().split('T')[0];
  } catch {
    return new Date().toISOString().split('T')[0];
  }
}

/**
 * Normalize event title (remove extra spaces, capitalize properly)
 */
export function normalizeTitle(title: string): string {
  return title
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Extract and normalize location/venue
 */
export function normalizeLocation(location: string): string {
  if (!location) return 'Por confirmar';

  return location
    .trim()
    .replace(/\s+/g, ' ')
    .split(',')[0] // Take first part if multiple locations
    .trim();
}

/**
 * Format price information
 */
export function normalizePrice(price: string): string {
  if (!price || price.trim() === '') return 'Por confirmar';

  const cleaned = price.trim();

  // If it's a number, format as currency
  if (/^\d+(\.\d{2})?$/.test(cleaned)) {
    return `Entrada: $${cleaned}`;
  }

  // If it contains "free", "gratis", "entrada libre"
  if (/free|gratis|libre|sin costo/i.test(cleaned)) {
    return 'Entrada libre';
  }

  return cleaned;
}

/**
 * Extract time range from various formats
 */
export function normalizeTime(time: string): string {
  if (!time) return 'Por confirmar';

  const cleaned = time.trim();

  // Match HH:MM format
  const timeMatch = cleaned.match(/\d{1,2}:\d{2}/g);
  if (timeMatch && timeMatch.length >= 2) {
    return `${timeMatch[0]} - ${timeMatch[1]}`;
  }

  if (timeMatch && timeMatch.length === 1) {
    return `${timeMatch[0]} - ${timeMatch[0]}`;
  }

  return cleaned;
}

/**
 * Categorize event based on title and description
 */
export function categorizeEvent(title: string, description: string = ''): string {
  const text = `${title} ${description}`.toLowerCase();

  const categories: Record<string, string[]> = {
    Música: ['concierto', 'música', 'dj', 'fiesta electrónica', 'show musical', 'banda', 'rap', 'reggaeton'],
    Teatro: ['teatro', 'obra', 'drama', 'comedia', 'representación'],
    Danza: ['danza', 'baile', 'ballet', 'contemporáneo', 'bailarín'],
    Arte: ['arte', 'exposición', 'galería', 'pintura', 'escultura', 'instalación'],
    Cine: ['cine', 'película', 'film', 'documental', 'proyección'],
    Gastronomía: ['cena', 'almuerzo', 'comida', 'cata', 'gastronomía', 'restaurante', 'cocina'],
    Deportes: ['deporte', 'fútbol', 'tenis', 'boxeo', 'atletismo', 'running', 'yoga'],
    Club: ['club', 'discoteca', 'bar', 'lounge', 'nightclub'],
    Fiesta: ['fiesta', 'celebración', 'aniversario', 'cumpleaños'],
    Conferencia: ['conferencia', 'seminario', 'taller', 'charla', 'congreso'],
    Taller: ['taller', 'curso', 'capacitación', 'clase', 'educación'],
  };

  for (const [category, keywords] of Object.entries(categories)) {
    if (keywords.some((keyword) => text.includes(keyword))) {
      return category;
    }
  }

  return 'Otro';
}

/**
 * Clean HTML and extract plain text
 */
export function stripHtml(html: string): string {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, '') // Remove tags
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ') // Collapse whitespace
    .trim();
}

/**
 * Validate URL format
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Get domain name from URL
 */
export function getSourceName(url: string): string {
  try {
    const domain = new URL(url).hostname;
    return domain.replace('www.', '');
  } catch {
    return 'unknown';
  }
}
