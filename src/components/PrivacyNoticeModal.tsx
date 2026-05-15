import { useI18n } from '../hooks/useI18n';

export type PrivacyNoticeModalProps = {
  open: boolean;
  onClose: () => void;
};

export function PrivacyNoticeModal({ open, onClose }: PrivacyNoticeModalProps) {
  const { t } = useI18n();
  if (!open) return null;
  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      onClick={onClose}
    >
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3 id="privacy-modal-title">{t('privacy.notice.title')}</h3>
        <p>{t('privacy.notice.body')}</p>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="primary" onClick={onClose}>
            {t('privacy.notice.confirm')}
          </button>
        </div>
      </div>
    </div>
  );
}
