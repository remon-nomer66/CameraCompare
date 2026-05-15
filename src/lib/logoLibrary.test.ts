import { afterEach, describe, expect, it } from 'vitest';
import { hasSeenPrivacyNotice, markPrivacyNoticeSeen } from './logoLibrary';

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
