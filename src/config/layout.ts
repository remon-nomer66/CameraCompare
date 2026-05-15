export type OutputPresetId = 'igSquare' | 'igPortrait' | 'xLandscape' | 'storyPortrait';

export type OutputPreset = {
  id: OutputPresetId;
  labelKey: string;
  width: number;
  height: number;
};

export const OUTPUT_PRESETS: readonly OutputPreset[] = [
  { id: 'igSquare', labelKey: 'output.preset.igSquare', width: 1080, height: 1080 },
  { id: 'igPortrait', labelKey: 'output.preset.igPortrait', width: 1080, height: 1350 },
  { id: 'xLandscape', labelKey: 'output.preset.xLandscape', width: 1200, height: 675 },
  { id: 'storyPortrait', labelKey: 'output.preset.storyPortrait', width: 1080, height: 1920 },
] as const;

export const DEFAULT_PRESET_ID: OutputPresetId = 'igSquare';

export type GridMode = 'pair' | 'quad';

export type OverlayColor = 'white' | 'black';

export type ImageAspect = 'fill' | number;

export type ImageAspectId =
  | 'fill'
  | 'sq'
  | 'l43'
  | 'l32'
  | 'l169'
  | 'p34'
  | 'p23'
  | 'p916';

export type ImageAspectPreset = {
  id: ImageAspectId;
  labelKey: string;
  value: ImageAspect;
};

export const IMAGE_ASPECT_PRESETS: readonly ImageAspectPreset[] = [
  { id: 'fill', labelKey: 'aspect.fill', value: 'fill' },
  { id: 'sq', labelKey: 'aspect.sq', value: 1 },
  { id: 'l43', labelKey: 'aspect.l43', value: 4 / 3 },
  { id: 'l32', labelKey: 'aspect.l32', value: 3 / 2 },
  { id: 'l169', labelKey: 'aspect.l169', value: 16 / 9 },
  { id: 'p34', labelKey: 'aspect.p34', value: 3 / 4 },
  { id: 'p23', labelKey: 'aspect.p23', value: 2 / 3 },
  { id: 'p916', labelKey: 'aspect.p916', value: 9 / 16 },
] as const;

export const DEFAULT_ASPECT_ID: ImageAspectId = 'p34';

export type ExportFormat = 'jpeg' | 'png' | 'webp';

export const EXPORT_FORMATS: readonly ExportFormat[] = ['jpeg', 'png', 'webp'] as const;

export const FONT_STACK_LATIN =
  "'Inter', 'Noto Sans JP', system-ui, -apple-system, BlinkMacSystemFont, sans-serif";
export const FONT_STACK_JP =
  "'Noto Sans JP', 'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif";

export const COLORS = {
  background: '#000000',
  foreground: '#ffffff',
  muted: '#9ca3af',
  overlayBackground: 'rgba(0, 0, 0, 0.55)',
  overlayForeground: '#ffffff',
  disclaimerForeground: 'rgba(255, 255, 255, 0.62)',
} as const;

export type LayoutRatios = {
  verticalPaddingRatio: number;
  horizontalSafePaddingRatio: number;
  brandHeaderHeightRatio: number;
  brandBottomGapRatio: number;
  overlayHeightRatio: number;
  overlayPaddingRatio: number;
  bottomLabelHeightRatio: number;
  bottomLabelTopGapRatio: number;
  disclaimerHeightRatio: number;
  disclaimerTopGapRatio: number;
  interSlotGapRatio: number;
  rowGapRatio: number;
};

export const LAYOUT_RATIOS: LayoutRatios = {
  verticalPaddingRatio: 0.035,
  horizontalSafePaddingRatio: 0.04,
  brandHeaderHeightRatio: 0.062,
  brandBottomGapRatio: 0.04,
  overlayHeightRatio: 0.043,
  overlayPaddingRatio: 0.018,
  bottomLabelHeightRatio: 0.032,
  bottomLabelTopGapRatio: 0.005,
  disclaimerHeightRatio: 0.022,
  disclaimerTopGapRatio: 0.02,
  interSlotGapRatio: 0,
  rowGapRatio: 0,
};

export const DISCLAIMER_TEXT_EN =
  'Unofficial comparison. Not affiliated with or endorsed by any brand.';
export const DISCLAIMER_TEXT_JA =
  '非公式比較画像です。各社の公式コンテンツではありません。';

export const MAX_LABEL_LENGTH = 40;
export const MAX_BRAND_TEXT_LENGTH = 32;

export const BRAND_SCALE = {
  default: 1,
  min: 0.5,
  max: 1.8,
  step: 0.05,
} as const;
