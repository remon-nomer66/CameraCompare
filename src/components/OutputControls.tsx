import { useI18n } from '../hooks/useI18n';
import {
  EXPORT_FORMATS,
  IMAGE_ASPECT_PRESETS,
  type ImageAspectId,
  OUTPUT_PRESETS,
  type ExportFormat,
  type GridMode,
  type OutputPresetId,
} from '../config/layout';
import { aspectFits } from '../lib/compose';

export type OutputControlsProps = {
  gridMode: GridMode;
  onGridModeChange: (mode: GridMode) => void;
  presetId: OutputPresetId;
  onPresetChange: (id: OutputPresetId) => void;
  format: ExportFormat;
  onFormatChange: (format: ExportFormat) => void;
  aspectId: ImageAspectId;
  onAspectChange: (id: ImageAspectId) => void;
  brandScale: number;
  exporting: boolean;
  onExport: () => void;
  onShare?: () => void;
};

export function OutputControls(props: OutputControlsProps) {
  const { t } = useI18n();
  const currentAspect =
    IMAGE_ASPECT_PRESETS.find((a) => a.id === props.aspectId) ?? IMAGE_ASPECT_PRESETS[0]!;
  const visiblePresets = OUTPUT_PRESETS.filter((p) =>
    aspectFits(p.width, p.height, props.gridMode, currentAspect.value, true, props.brandScale),
  );
  return (
    <div className="panel">
      <h2>{t('output.preview')}</h2>

      <div className="segmented stretch" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={props.gridMode === 'pair'}
          className={props.gridMode === 'pair' ? 'active' : ''}
          onClick={() => props.onGridModeChange('pair')}
        >
          {t('grid.mode.pair')}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={props.gridMode === 'quad'}
          className={props.gridMode === 'quad' ? 'active' : ''}
          onClick={() => props.onGridModeChange('quad')}
        >
          {t('grid.mode.quad')}
        </button>
      </div>

      <div>
        <label htmlFor="aspect-select">{t('output.aspect.label')}</label>
        <select
          id="aspect-select"
          value={props.aspectId}
          onChange={(e) => props.onAspectChange(e.target.value as ImageAspectId)}
        >
          {IMAGE_ASPECT_PRESETS.map((aspect) => (
            <option key={aspect.id} value={aspect.id}>
              {t(aspect.labelKey)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="size-select">{t('output.size.label')}</label>
        <select
          id="size-select"
          value={props.presetId}
          onChange={(e) => props.onPresetChange(e.target.value as OutputPresetId)}
        >
          {visiblePresets.map((preset) => (
            <option key={preset.id} value={preset.id}>
              {t(preset.labelKey)} — {preset.width}×{preset.height}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="format-select">{t('output.format.label')}</label>
        <select
          id="format-select"
          value={props.format}
          onChange={(e) => props.onFormatChange(e.target.value as ExportFormat)}
        >
          {EXPORT_FORMATS.map((fmt) => (
            <option key={fmt} value={fmt}>
              {t(`output.format.${fmt}`)}
            </option>
          ))}
        </select>
      </div>

      <div className="button-stack">
        <button
          type="button"
          className="primary"
          onClick={props.onExport}
          disabled={props.exporting}
        >
          {props.exporting ? t('output.exporting') : t('output.export')}
        </button>
        {props.onShare && (
          <button type="button" onClick={props.onShare} disabled={props.exporting}>
            {t('output.share')}
          </button>
        )}
      </div>
    </div>
  );
}
