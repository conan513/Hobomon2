/**
 * Lightweight WeakMap registry tracking pixel-level pose revisions for canvas sprites.
 * Lets silhouette/shadow extractors skip GPU-stalling getImageData() reads whenever a sprite's
 * rendered pixels have not changed since the last extraction.
 */
const spritePoseKeys = new WeakMap<HTMLCanvasElement, string>();

export function setSpritePoseKey(canvas: HTMLCanvasElement, key: string): boolean {
  if (spritePoseKeys.get(canvas) === key) {
    return false;
  }
  spritePoseKeys.set(canvas, key);
  return true;
}

export function getSpritePoseKey(canvas: HTMLCanvasElement): string | undefined {
  return spritePoseKeys.get(canvas);
}
