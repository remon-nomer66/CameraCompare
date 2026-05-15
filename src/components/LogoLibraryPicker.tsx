import { useEffect, useState } from 'react';
import { useI18n } from '../hooks/useI18n';
import { deleteLogo, listLogos, type StoredLogo } from '../lib/logoLibrary';

export type LogoLibraryPickerProps = {
  selectedId: string | null;
  onPick: (logo: StoredLogo) => void;
  refreshKey: number;
};

type Item = StoredLogo & { url: string };

export function LogoLibraryPicker({ selectedId, onPick, refreshKey }: LogoLibraryPickerProps) {
  const { t } = useI18n();
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    let cancelled = false;
    const urls: string[] = [];
    (async () => {
      try {
        const logos = await listLogos();
        if (cancelled) return;
        const next: Item[] = logos.map((logo) => {
          const url = URL.createObjectURL(logo.blob);
          urls.push(url);
          return { ...logo, url };
        });
        setItems(next);
      } catch (err) {
        console.error('Failed to list logos', err);
      }
    })();
    return () => {
      cancelled = true;
      for (const u of urls) URL.revokeObjectURL(u);
    };
  }, [refreshKey]);

  async function handleDelete(id: string, ev: React.MouseEvent) {
    ev.stopPropagation();
    try {
      await deleteLogo(id);
      setItems((prev) => prev.filter((it) => it.id !== id));
    } catch (err) {
      console.error('Failed to delete logo', err);
    }
  }

  if (items.length === 0) {
    return <div className="helper">{t('brand.logo.library.empty')}</div>;
  }

  return (
    <div className="library-grid">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className={`library-item ${selectedId === item.id ? 'selected' : ''}`}
          onClick={() => onPick(item)}
          aria-label={item.name}
        >
          <img src={item.url} alt={item.name} />
          <span
            className="delete"
            role="button"
            tabIndex={0}
            aria-label={t('brand.logo.delete')}
            onClick={(e) => handleDelete(item.id, e)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                handleDelete(item.id, e as unknown as React.MouseEvent);
              }
            }}
          >
            ×
          </span>
        </button>
      ))}
    </div>
  );
}
