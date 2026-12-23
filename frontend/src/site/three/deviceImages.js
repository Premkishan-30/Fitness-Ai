import { useEffect, useState } from 'react';

/**
 * Real product photographs for the devices section. Drop four transparent-background PNGs into
 * public/devices/wearables/ with exactly these names and the section switches from the generic
 * drawn models to a 2.5D presentation of the photographs. Until all four exist, nothing changes.
 */
export const DEVICE_FILES = {
  apple: 'apple-watch.png',
  oura: 'oura-ring.png',
  whoop: 'whoop-band.png',
  garmin: 'garmin-watch.png',
};

/** Height of each device in scene units before the scene's own per-layout scale. */
export const DEVICE_HEIGHT = { apple: 1.35, oura: 0.9, whoop: 1.2, garmin: 1.35 };

const base = `${import.meta.env.BASE_URL}devices/wearables/`;
let probe;

/** A dev server answers unknown paths with index.html, so the content type is checked too. */
function probeImages() {
  probe ||= Promise.all(Object.entries(DEVICE_FILES).map(([id, file]) => fetch(base + file, { method: 'HEAD' })
    .then((r) => (r.ok && /image\/(png|webp)/.test(r.headers.get('content-type') || '') ? [id, base + file] : null))
    .catch(() => null)))
    .then((found) => (found.every(Boolean) ? Object.fromEntries(found) : null));
  return probe;
}

/** `{ apple, oura, whoop, garmin }` image URLs once all four exist, otherwise null. */
export function useDeviceImages() {
  const [images, setImages] = useState(null);
  useEffect(() => { probeImages().then(setImages); }, []);
  return images;
}
