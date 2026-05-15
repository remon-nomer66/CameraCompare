export type Locale = 'ja' | 'en';

export const SUPPORTED_LOCALES: readonly Locale[] = ['ja', 'en'] as const;

export const DEFAULT_LOCALE: Locale = 'ja';

type Messages = Record<string, string>;

export const messages: Record<Locale, Messages> = {
  ja: {
    'app.title': 'CameraCompare',
    'app.tagline': 'ブラウザだけで作るカメラ作例比較画像メーカー',
    'privacy.notice.title': 'プライバシーについて',
    'privacy.notice.body':
      'アップロードした画像は、あなたのブラウザ内のみで処理されます。サーバーには一切送信されません。ロゴライブラリに保存した画像も、あなたの端末のブラウザ内にのみ保存され、別の端末や別のブラウザには引き継がれません。',
    'privacy.notice.confirm': '理解しました',
    'grid.mode.pair': '2枚（横並び）',
    'grid.mode.quad': '4枚（2×2）',
    'brand.header.label': '上部テキスト / 画像',
    'brand.size.label': 'サイズ',
    'brand.mode.text': 'テキスト',
    'brand.mode.logo': 'ロゴ画像',
    'brand.text.placeholder': '例: iPhone 17, Galaxy S26+, Xperia 1 VII',
    'brand.logo.upload': 'ロゴを選ぶ / アップロード',
    'brand.logo.clear': 'ロゴをクリア',
    'brand.logo.save': '次回も使えるようにブラウザに保存',
    'brand.logo.library': 'マイライブラリ',
    'brand.logo.library.empty': '保存済みロゴはまだありません',
    'brand.logo.delete': '削除',
    'brand.logo.keying.title': '背景色を透明化',
    'brand.logo.keying.instructions': 'プレビュー上で透明にしたい色をクリックしてスポイトで選びます',
    'brand.logo.keying.picked': '選択色',
    'brand.logo.keying.tolerance': '許容範囲',
    'brand.logo.keying.softness': 'ぼかし',
    'brand.logo.keying.reset': 'リセット',
    'brand.logo.keying.applied': '適用中',
    'brand.logo.keying.notPicked': '未選択',
    'slot.upload': '画像を選択',
    'slot.replace': '画像を変更',
    'slot.remove': '画像をクリア',
    'slot.overlay.placeholder': '上ラベル (例: Original)',
    'slot.overlay.color': 'ラベル色',
    'slot.overlay.color.white': '白',
    'slot.overlay.color.black': '黒',
    'slot.label.placeholder': '下ラベル (例: iPhone 17)',
    'slot.loading': '読み込み中…',
    'slot.heic.converting': 'HEIC を変換しています…',
    'slot.error.load': '画像の読み込みに失敗しました',
    'output.size.label': '出力サイズ',
    'output.aspect.label': '画像の比率',
    'output.format.label': '形式',
    'aspect.fill': '自動（埋める）',
    'aspect.sq': '1:1 正方形',
    'aspect.l43': '4:3 横長',
    'aspect.l32': '3:2 横長',
    'aspect.l169': '16:9 ワイド',
    'aspect.p34': '3:4 縦長',
    'aspect.p23': '2:3 縦長',
    'aspect.p916': '9:16 縦長',
    'output.preset.igSquare': 'Instagram 正方形 (1:1)',
    'output.preset.igPortrait': 'Instagram 縦 (4:5)',
    'output.preset.xLandscape': 'X / Twitter 横 (16:9)',
    'output.preset.storyPortrait': 'ストーリー縦 (9:16)',
    'output.format.jpeg': 'JPEG',
    'output.format.png': 'PNG',
    'output.format.webp': 'WebP',
    'output.export': 'ダウンロード',
    'output.share': '共有',
    'output.preview': 'プレビュー',
    'output.exporting': '書き出し中…',
    'lang.switch': '言語',
    'footer.terms': '利用規約',
    'footer.privacy': 'プライバシー',
    'footer.source': 'ソースコード',
    'footer.starPlea': 'スター頂戴 🥺',
    'nav.back': '← トップに戻る',
    'page.lastUpdated': '最終更新',
  },
  en: {
    'app.title': 'CameraCompare',
    'app.tagline': 'In-browser camera comparison image maker',
    'privacy.notice.title': 'About your privacy',
    'privacy.notice.body':
      'Images you upload are processed entirely inside your browser. Nothing is sent to a server. Logos saved to your library are stored only in your local browser storage and are not shared across devices or browsers.',
    'privacy.notice.confirm': 'Got it',
    'grid.mode.pair': '2 images (side-by-side)',
    'grid.mode.quad': '4 images (2×2)',
    'brand.header.label': 'Header text / image',
    'brand.size.label': 'Size',
    'brand.mode.text': 'Text',
    'brand.mode.logo': 'Logo image',
    'brand.text.placeholder': 'e.g. iPhone 17, Galaxy S26+, Xperia 1 VII',
    'brand.logo.upload': 'Choose / upload logo',
    'brand.logo.clear': 'Clear logo',
    'brand.logo.save': 'Save to my browser for next time',
    'brand.logo.library': 'My library',
    'brand.logo.library.empty': 'No saved logos yet',
    'brand.logo.delete': 'Delete',
    'brand.logo.keying.title': 'Remove background color',
    'brand.logo.keying.instructions': 'Click the color on the preview to pick it with the eyedropper',
    'brand.logo.keying.picked': 'Picked',
    'brand.logo.keying.tolerance': 'Tolerance',
    'brand.logo.keying.softness': 'Softness',
    'brand.logo.keying.reset': 'Reset',
    'brand.logo.keying.applied': 'Applied',
    'brand.logo.keying.notPicked': 'Not picked',
    'slot.upload': 'Choose image',
    'slot.replace': 'Replace image',
    'slot.remove': 'Clear image',
    'slot.overlay.placeholder': 'Top label (e.g. Original)',
    'slot.overlay.color': 'Label color',
    'slot.overlay.color.white': 'White',
    'slot.overlay.color.black': 'Black',
    'slot.label.placeholder': 'Bottom label (e.g. iPhone 17)',
    'slot.loading': 'Loading…',
    'slot.heic.converting': 'Converting HEIC…',
    'slot.error.load': 'Failed to load image',
    'output.size.label': 'Output size',
    'output.aspect.label': 'Image aspect',
    'output.format.label': 'Format',
    'aspect.fill': 'Fill (auto)',
    'aspect.sq': '1:1 Square',
    'aspect.l43': '4:3 Landscape',
    'aspect.l32': '3:2 Landscape',
    'aspect.l169': '16:9 Wide',
    'aspect.p34': '3:4 Portrait',
    'aspect.p23': '2:3 Portrait',
    'aspect.p916': '9:16 Portrait',
    'output.preset.igSquare': 'Instagram Square (1:1)',
    'output.preset.igPortrait': 'Instagram Portrait (4:5)',
    'output.preset.xLandscape': 'X / Twitter Landscape (16:9)',
    'output.preset.storyPortrait': 'Story Portrait (9:16)',
    'output.format.jpeg': 'JPEG',
    'output.format.png': 'PNG',
    'output.format.webp': 'WebP',
    'output.export': 'Download',
    'output.share': 'Share',
    'output.preview': 'Preview',
    'output.exporting': 'Exporting…',
    'lang.switch': 'Language',
    'footer.terms': 'Terms',
    'footer.privacy': 'Privacy',
    'footer.source': 'Source code',
    'footer.starPlea': 'star me 🥺',
    'nav.back': '← Back to home',
    'page.lastUpdated': 'Last updated',
  },
};

export function t(locale: Locale, key: string): string {
  return messages[locale][key] ?? key;
}

const STORAGE_KEY = 'cameracompare:locale';

export function detectLocale(): Locale {
  if (typeof window === 'undefined') return DEFAULT_LOCALE;
  try {
    const stored = window.localStorage?.getItem(STORAGE_KEY);
    if (stored === 'ja' || stored === 'en') return stored;
  } catch {
    // localStorage may throw in sandboxed contexts; fall through to navigator detection
  }
  const nav = window.navigator?.language?.toLowerCase() ?? '';
  return nav.startsWith('ja') ? 'ja' : 'en';
}

export function persistLocale(locale: Locale): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage?.setItem(STORAGE_KEY, locale);
  } catch {
    // ignore quota / sandbox errors
  }
}
