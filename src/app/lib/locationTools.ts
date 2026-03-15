const BASE32 = '0123456789bcdefghjkmnpqrstuvwxyz';

export function normalizeWhat3WordsReference(input: string) {
  const trimmed = input.trim().toLowerCase();
  if (!trimmed) return '';

  let value = trimmed;
  value = value.replace(/^https?:\/\/what3words\.com\//, '');
  value = value.replace(/^www\.what3words\.com\//, '');
  value = value.replace(/^[#/]+/, '');
  value = value.replace(/[?#].*$/, '');
  value = value.replace(/\s+/g, '.');
  return value;
}

export function isValidWhat3WordsReference(input: string) {
  const value = normalizeWhat3WordsReference(input);
  return /^[a-z]+\.[a-z]+\.[a-z]+$/.test(value);
}

export function getWhat3WordsUrl(input: string) {
  const normalized = normalizeWhat3WordsReference(input);
  return normalized ? `https://what3words.com/${normalized}` : 'https://what3words.com/';
}

export function encodeGeoHash(latitude: number, longitude: number, precision = 9) {
  let latMin = -90;
  let latMax = 90;
  let lngMin = -180;
  let lngMax = 180;
  let hash = '';
  let isEvenBit = true;
  let bit = 0;
  let characterIndex = 0;

  while (hash.length < precision) {
    if (isEvenBit) {
      const mid = (lngMin + lngMax) / 2;
      if (longitude >= mid) {
        characterIndex = (characterIndex << 1) + 1;
        lngMin = mid;
      } else {
        characterIndex <<= 1;
        lngMax = mid;
      }
    } else {
      const mid = (latMin + latMax) / 2;
      if (latitude >= mid) {
        characterIndex = (characterIndex << 1) + 1;
        latMin = mid;
      } else {
        characterIndex <<= 1;
        latMax = mid;
      }
    }

    isEvenBit = !isEvenBit;
    bit += 1;

    if (bit === 5) {
      hash += BASE32[characterIndex];
      bit = 0;
      characterIndex = 0;
    }
  }

  return hash;
}

export function getGoogleMapsPinUrl(lat: number, lng: number) {
  return `https://www.google.com/maps?q=${lat},${lng}`;
}

export function getPreciseReference(lat: number, lng: number) {
  return encodeGeoHash(lat, lng, 9).toUpperCase();
}
