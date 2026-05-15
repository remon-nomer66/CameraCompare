import { afterEach, describe, expect, it } from 'vitest';
import {
  LogoTooLargeError,
  MAX_LOGO_SIZE_BYTES,
  hasSeenPrivacyNotice,
  markPrivacyNoticeSeen,
  saveLogo,
} from './logoLibrary';

const NOTICE_KEY = 'cameracompare:privacyNoticeSeen';

describe('privacy notice helpers', () => {
  afterEach(() => {
    window.localStorage.removeItem(NOTICE_KEY);
  });

  it('returns false before the notice has been marked seen', () => {
    expect(hasSeenPrivacyNotice()).toBe(false);
  });

  it('persists the seen flag', () => {
    markPrivacyNoticeSeen();
    expect(hasSeenPrivacyNotice()).toBe(true);
    expect(window.localStorage.getItem(NOTICE_KEY)).toBe('1');
  });
});

describe('saveLogo size guard', () => {
  it('throws LogoTooLargeError when blob exceeds the limit', async () => {
    const oversized = {
      size: MAX_LOGO_SIZE_BYTES + 1,
      type: 'image/png',
    } as Blob;
    await expect(saveLogo(oversized, 'huge.png')).rejects.toBeInstanceOf(LogoTooLargeError);
  });
});
