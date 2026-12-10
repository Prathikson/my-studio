import { useEffect, useState } from "react";

export const BRAND = {
  name: "Xtoic Studio",
  site: "xtoicstudio.com",
  booking: "calendly.com/prathiksonj/30min",
  red: "#DE0F3F",
};

export interface Raster {
  dataUrl: string;
  w: number;
  h: number;
}
export interface BrandAssets {
  logo: Raster; // /logo_alt.svg
  mark: Raster; // /x.svg at full strength
  markFaint: Raster; // /x.svg pre-faded, for DOCX watermark
}

function loadImg(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${url}`));
    img.src = url;
  });
}

function trim(c: HTMLCanvasElement): HTMLCanvasElement {
  const { width: w, height: h } = c;
  const data = c.getContext("2d")!.getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 8) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) return c;
  const out = document.createElement("canvas");
  out.width = x1 - x0 + 1;
  out.height = y1 - y0 + 1;
  out.getContext("2d")!.drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}

async function rasterize(url: string, width: number, fallbackRatio: number, alpha = 1): Promise<Raster> {
  const img = await loadImg(url);
  const ratio = img.naturalWidth && img.naturalHeight ? img.naturalHeight / img.naturalWidth : fallbackRatio;
  const w = width;
  const h = Math.round(width * ratio);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, 0, 0, w, h);
  const cropped = trim(canvas);
  return { dataUrl: cropped.toDataURL("image/png"), w: cropped.width, h: cropped.height };
}

let cache: Promise<BrandAssets> | null = null;

export function loadBrandAssets(): Promise<BrandAssets> {
  cache ??= (async () => {
    const [logo, mark, markFaint] = await Promise.all([
      rasterize("/logo_alt.svg", 900, 0.25),
      rasterize("/x.svg", 1200, 1),
      rasterize("/x.svg", 1200, 1, 0.05),
    ]);
    return { logo, mark, markFaint };
  })();
  cache.catch(() => (cache = null));
  return cache;
}

export function useBrandAssets() {
  const [assets, setAssets] = useState<BrandAssets | null>(null);
  useEffect(() => {
    let alive = true;
    loadBrandAssets()
      .then((a) => alive && setAssets(a))
      .catch((e) => console.error(e));
    return () => {
      alive = false;
    };
  }, []);
  return assets;
}
