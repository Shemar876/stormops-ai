function normalizeWhat3Words(value = '') {
  let v = String(value).trim().toLowerCase();
  if (!v) return '';
  v = v.replace(/^https?:\/\/what3words\.com\//, '');
  v = v.replace(/^www\.what3words\.com\//, '');
  v = v.replace(/^[#/]+/, '');
  v = v.replace(/[?#].*$/, '');
  v = v.replace(/\s+/g, '.');
  return v;
}

const BASE32 = '0123456789bcdefghjkmnpqrstuvwxyz';
function encodeGeoHash(latitude, longitude, precision = 9) {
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

module.exports = { normalizeWhat3Words, encodeGeoHash };
