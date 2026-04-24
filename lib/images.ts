import { put } from '@vercel/blob';

export async function uploadImageToBlob(imageUrl: string | undefined): Promise<string | undefined> {
  if (!imageUrl) return undefined;

  try {
    // Skip if not a valid URL
    if (!imageUrl.startsWith('http')) return undefined;

    // Skip if already a Blob URL
    if (imageUrl.includes('blob.vercel-storage.com')) return imageUrl;

    console.log('[v0] Downloading image from:', imageUrl);

    // Download the image
    const response = await fetch(imageUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    if (!response.ok) {
      console.error('[v0] Failed to download image:', imageUrl, response.status);
      return imageUrl; // Fallback to original URL
    }

    const buffer = await response.arrayBuffer();
    const contentType = response.headers.get('content-type') || 'image/jpeg';

    // Generate unique filename
    const timestamp = Date.now();
    const hash = Math.random().toString(36).substring(2, 8);
    const filename = `event-${timestamp}-${hash}.jpg`;

    // Upload to Vercel Blob
    console.log('[v0] Uploading to Blob:', filename);
    const blob = await put(filename, buffer, {
      contentType,
      access: 'public',
    });

    console.log('[v0] Image uploaded to Blob:', blob.url);
    return blob.url;
  } catch (error) {
    console.error('[v0] Error processing image:', imageUrl, error);
    // Fallback to original URL if processing fails
    return imageUrl;
  }
}

export async function processImages(imageUrls: (string | undefined)[]): Promise<(string | undefined)[]> {
  console.log('[v0] Processing', imageUrls.length, 'images...');
  
  const results = await Promise.all(
    imageUrls.map((url) => uploadImageToBlob(url))
  );

  return results;
}
