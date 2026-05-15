import type { ExportFormat } from '../config/layout';

const MIME_BY_FORMAT: Record<ExportFormat, string> = {
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

const EXT_BY_FORMAT: Record<ExportFormat, string> = {
  jpeg: 'jpg',
  png: 'png',
  webp: 'webp',
};

export function mimeFor(format: ExportFormat): string {
  return MIME_BY_FORMAT[format];
}

export function extensionFor(format: ExportFormat): string {
  return EXT_BY_FORMAT[format];
}

export function defaultQualityFor(format: ExportFormat): number | undefined {
  if (format === 'png') return undefined;
  return 0.92;
}

export function buildFileName(format: ExportFormat, now: Date = new Date()): string {
  const pad = (n: number) => n.toString().padStart(2, '0');
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(
    now.getHours(),
  )}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  return `cameracompare-${stamp}.${extensionFor(format)}`;
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: ExportFormat,
  quality?: number,
): Promise<Blob> {
  const mime = mimeFor(format);
  const q = quality ?? defaultQualityFor(format);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to encode canvas to blob'));
          return;
        }
        resolve(blob);
      },
      mime,
      q,
    );
  });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  try {
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export type SaveResult = 'saved' | 'downloaded' | 'cancelled';

type FilePickerAccept = Record<string, string[]>;
type SaveFilePickerOptions = {
  suggestedName?: string;
  types?: { description?: string; accept: FilePickerAccept }[];
};
type FileSystemWritableFileStream = {
  write: (data: Blob) => Promise<void>;
  close: () => Promise<void>;
};
type FileSystemFileHandle = {
  createWritable: () => Promise<FileSystemWritableFileStream>;
};

function getShowSaveFilePicker():
  | ((options?: SaveFilePickerOptions) => Promise<FileSystemFileHandle>)
  | null {
  if (typeof window === 'undefined') return null;
  const fn = (window as unknown as {
    showSaveFilePicker?: (options?: SaveFilePickerOptions) => Promise<FileSystemFileHandle>;
  }).showSaveFilePicker;
  return typeof fn === 'function' ? fn.bind(window) : null;
}

export async function saveBlob(
  blob: Blob,
  filename: string,
  format: ExportFormat,
): Promise<SaveResult> {
  const showPicker = getShowSaveFilePicker();
  if (showPicker) {
    try {
      const handle = await showPicker({
        suggestedName: filename,
        types: [
          {
            description: format.toUpperCase(),
            accept: { [mimeFor(format)]: [`.${extensionFor(format)}`] },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return 'saved';
    } catch (err) {
      if ((err as { name?: string }).name === 'AbortError') return 'cancelled';
      // Fall through to legacy download path on unexpected errors.
    }
  }
  downloadBlob(blob, filename);
  return 'downloaded';
}
