export type LoadedImage = {
  bitmap: ImageBitmap;
  width: number;
  height: number;
  sourceName: string;
};

export class ImageLoadError extends Error {
  constructor(
    message: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = 'ImageLoadError';
  }
}

const HEIC_MIME_TYPES = new Set(['image/heic', 'image/heif', 'image/heic-sequence']);

const ALLOWED_RASTER_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/heic',
  'image/heif',
  'image/heic-sequence',
]);

const ALLOWED_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
  '.avif',
  '.heic',
  '.heif',
]);

function isAllowedImageFile(file: Blob & { name?: string }): boolean {
  const mime = file.type.toLowerCase();
  if (mime && ALLOWED_RASTER_MIME.has(mime)) return true;
  if (!mime) {
    const name = file.name?.toLowerCase() ?? '';
    for (const ext of ALLOWED_EXTENSIONS) {
      if (name.endsWith(ext)) return true;
    }
  }
  return false;
}

export function isHeic(file: Blob & { name?: string }): boolean {
  if (HEIC_MIME_TYPES.has(file.type.toLowerCase())) return true;
  const name = file.name?.toLowerCase() ?? '';
  return name.endsWith('.heic') || name.endsWith('.heif');
}

export type LoadImageOptions = {
  onHeicConversionStart?: () => void;
  signal?: AbortSignal;
};

async function convertHeicToJpeg(file: Blob): Promise<Blob> {
  const mod = (await import('heic2any')) as unknown as {
    default: (opts: { blob: Blob; toType?: string; quality?: number }) => Promise<Blob | Blob[]>;
  };
  const result = await mod.default({ blob: file, toType: 'image/jpeg', quality: 0.92 });
  return Array.isArray(result) ? result[0]! : result;
}

export async function loadImage(
  file: File,
  options: LoadImageOptions = {},
): Promise<LoadedImage> {
  if (!isAllowedImageFile(file)) {
    throw new ImageLoadError(
      `非対応のファイル形式です (${file.type || file.name || 'unknown'})`,
    );
  }
  let blob: Blob = file;
  const sourceName = file.name || 'image';

  if (isHeic(file)) {
    options.onHeicConversionStart?.();
    try {
      blob = await convertHeicToJpeg(file);
    } catch (err) {
      throw new ImageLoadError('HEIC の変換に失敗しました', err);
    }
  }

  if (options.signal?.aborted) {
    throw new ImageLoadError('読み込みが中断されました');
  }

  try {
    const bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' });
    return {
      bitmap,
      width: bitmap.width,
      height: bitmap.height,
      sourceName,
    };
  } catch (err) {
    throw new ImageLoadError('画像をデコードできませんでした', err);
  }
}

export async function loadImageFromBlob(blob: Blob, sourceName = 'logo'): Promise<LoadedImage> {
  if (!isAllowedImageFile(Object.assign(blob, { name: sourceName }))) {
    throw new ImageLoadError(
      `非対応のファイル形式です (${blob.type || sourceName || 'unknown'})`,
    );
  }
  try {
    const bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' });
    return { bitmap, width: bitmap.width, height: bitmap.height, sourceName };
  } catch (err) {
    throw new ImageLoadError('画像をデコードできませんでした', err);
  }
}

export function disposeImage(image: LoadedImage | null | undefined): void {
  if (image?.bitmap && typeof image.bitmap.close === 'function') {
    image.bitmap.close();
  }
}
