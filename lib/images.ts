// Simplified image processing - returns original URLs directly
// Blob upload disabled to avoid BLOB_READ_WRITE_TOKEN errors

export async function uploadImageToBlob(imageUrl: string | undefined): Promise<string | undefined> {
  return imageUrl;
}

export async function processImages(imageUrls: (string | undefined)[]): Promise<(string | undefined)[]> {
  console.log('[v0] Using original image URLs');
  return imageUrls;
}
