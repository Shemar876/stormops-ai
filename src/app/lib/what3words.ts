const API_KEY = import.meta.env.VITE_W3W_API_KEY as string | undefined;

export const hasWhat3WordsApiKey = Boolean(API_KEY);

export function normalizeThreeWordAddress(input: string) {
  const trimmed = input.trim().toLowerCase();
  if (!trimmed) return '';

  let value = trimmed;
  value = value.replace(/^https?:\/\/what3words\.com\//, '');
  value = value.replace(/^\/\/+/, '');
  value = value.replace(/^\?/, '');
  value = value.replace(/[#?].*$/, '');
  value = value.replace(/\s+/g, '.');
  return value;
}

export function isValidThreeWordAddress(input: string) {
  const value = normalizeThreeWordAddress(input);
  return /^[a-z]+\.[a-z]+\.[a-z]+$/.test(value);
}

export function getWhat3WordsUrl(input: string) {
  const words = normalizeThreeWordAddress(input);
  return words ? `https://what3words.com/${words}` : 'https://what3words.com/';
}

export async function convertWordsToCoordinates(input: string) {
  const words = normalizeThreeWordAddress(input);
  if (!isValidThreeWordAddress(words)) {
    throw new Error('Enter a valid 3 word address such as filled.count.soap');
  }
  if (!API_KEY) {
    throw new Error('Add VITE_W3W_API_KEY to enable in-app what3words lookup.');
  }

  const url = `https://api.what3words.com/v3/convert-to-coordinates?words=${encodeURIComponent(words)}&key=${encodeURIComponent(API_KEY)}&format=json`;
  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok || data.error) {
    throw new Error(data.error?.message ?? 'Unable to resolve this what3words address right now.');
  }

  return {
    words: data.words as string,
    lat: data.coordinates.lat as number,
    lng: data.coordinates.lng as number,
    nearestPlace: data.nearestPlace as string | undefined,
    map: data.map as string | undefined,
  };
}

export async function convertCoordinatesToWords(lat: number, lng: number) {
  if (!API_KEY) return null;

  const url = `https://api.what3words.com/v3/convert-to-3wa?coordinates=${encodeURIComponent(`${lat},${lng}`)}&key=${encodeURIComponent(API_KEY)}&format=json`;
  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok || data.error) {
    throw new Error(data.error?.message ?? 'Unable to convert coordinates to a what3words address right now.');
  }

  return {
    words: data.words as string,
    nearestPlace: data.nearestPlace as string | undefined,
    map: data.map as string | undefined,
  };
}
