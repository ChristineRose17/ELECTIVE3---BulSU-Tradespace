// Shared listing image URL helpers and fallback placeholder

export const LISTING_PLACEHOLDER_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" fill="none">' +
      '<rect width="600" height="400" fill="#f1f5f9"/>' +
      '<rect x="240" y="135" width="120" height="90" rx="10" stroke="#94a3b8" stroke-width="6"/>' +
      '<circle cx="275" cy="168" r="10" fill="#94a3b8"/>' +
      '<path d="M250 212l34-32 26 24 20-18 20 26H250z" fill="#cbd5e1"/>' +
      '<text x="300" y="268" text-anchor="middle" fill="#64748b" font-family="system-ui,sans-serif" font-size="18" font-weight="600">No image available</text>' +
    '</svg>'
  );

/**
 * Extracts a Google Drive file ID from bare IDs or Drive/lh3 URLs.
 */
export function extractGoogleDriveFileId(value) {
  if (!value || typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  // Bare Google Drive file ID (typically 25-44 URL-safe characters, no slashes or colons)
  if (/^[A-Za-z0-9_-]{20,}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();

    if (host === 'lh3.googleusercontent.com' && parsed.pathname.startsWith('/d/')) {
      const rawId = parsed.pathname.slice(3).split('/')[0];
      const fileId = rawId.split('=')[0].trim();
      return fileId || null;
    }

    if (host === 'drive.google.com') {
      // /file/d/<FILE_ID>/view or /d/<FILE_ID>
      const fileMatch = parsed.pathname.match(/\/(?:file\/)?d\/([^/]+)/);
      if (fileMatch && fileMatch[1]) {
        return fileMatch[1].trim();
      }
      // /open?id=<FILE_ID>, /uc?id=<FILE_ID>, /thumbnail?id=<FILE_ID>
      const qId = parsed.searchParams.get('id');
      if (qId && qId.trim()) {
        return qId.trim();
      }
    }
  } catch {
    return null;
  }

  return null;
}

function getRawListingImage(listing) {
  if (!listing) return '';
  if (typeof listing === 'string') return listing.trim();

  if (Array.isArray(listing.images)) {
    const first = listing.images.find((item) => typeof item === 'string' && item.trim());
    if (first) return first.trim();
  } else if (typeof listing.images === 'string' && listing.images.trim()) {
    return listing.images.trim();
  }

  if (typeof listing.imageUrl === 'string' && listing.imageUrl.trim()) {
    return listing.imageUrl.trim();
  }
  if (typeof listing.image === 'string' && listing.image.trim()) {
    return listing.image.trim();
  }
  if (typeof listing.listingImage === 'string' && listing.listingImage.trim()) {
    return listing.listingImage.trim();
  }

  return '';
}

/**
 * Resolves a displayable image URL from a listing object (or raw value).
 * Supports Drive file IDs, Drive/lh3 URLs, external URLs, data URLs, and
 * optional local blob: previews (only when allowBlob=true).
 */
export function normalizeListingImageUrl(rawValue, { allowBlob = false } = {}) {
  if (!rawValue || typeof rawValue !== 'string') return '';
  const trimmed = rawValue.trim();
  if (!trimmed) return '';

  if (trimmed.startsWith('blob:')) {
    return allowBlob ? trimmed : '';
  }

  const driveId = extractGoogleDriveFileId(trimmed);
  if (driveId) {
    return `https://lh3.googleusercontent.com/d/${driveId}`;
  }

  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }

  return '';
}

/**
 * Returns true if the listing has a non-placeholder image source.
 */
export function hasListingImage(listing, options = {}) {
  const raw = getRawListingImage(listing);
  return Boolean(normalizeListingImageUrl(raw, options));
}

/**
 * Returns a displayable image URL for any listing, falling back to a neutral
 * placeholder image when the listing has no usable image.
 */
export function getListingImageUrl(listing, options = {}) {
  const raw = getRawListingImage(listing);
  return normalizeListingImageUrl(raw, options) || LISTING_PLACEHOLDER_IMAGE;
}

/**
 * Safe one-shot onError handler for <img> elements displaying listing photos.
 */
export function handleListingImageError(e) {
  const img = e?.currentTarget;
  if (!img || img.dataset.fallbackApplied === '1') return;
  img.dataset.fallbackApplied = '1';
  img.src = LISTING_PLACEHOLDER_IMAGE;
}

// Shrinks a photo to a small JPEG data URL so it fits in localStorage.
// With Supabase Storage you would upload the original File instead.
export const shrink = (file) => new Promise((res) => {
  const img = new Image();
  img.onload = () => {
    const s = Math.min(1, 600 / img.width), c = document.createElement('canvas');
    c.width = img.width * s; c.height = img.height * s;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(img.src);
    res(c.toDataURL('image/jpeg', 0.7));
  };
  img.src = URL.createObjectURL(file);
});
