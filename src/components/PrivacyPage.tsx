import { useI18n } from '../hooks/useI18n';
import { GITHUB_ISSUES_URL, GITHUB_NEW_ISSUE_URL } from '../config/repo';
import { LanguageSwitch } from './LanguageSwitch';

const LAST_UPDATED = '2026-05-15';

export type PrivacyPageProps = {
  onBack: () => void;
};

export function PrivacyPage({ onBack }: PrivacyPageProps) {
  const { t, locale } = useI18n();
  return (
    <div className="app">
      <header className="app-header">
        <button type="button" className="ghost" onClick={onBack}>
          {t('nav.back')}
        </button>
        <LanguageSwitch />
      </header>

      <article className="legal-page">
        {locale === 'ja' ? <PrivacyJa /> : <PrivacyEn />}
        <p className="helper" style={{ marginTop: 32 }}>
          {t('page.lastUpdated')}: {LAST_UPDATED}
        </p>
      </article>
    </div>
  );
}

function PrivacyJa() {
  return (
    <>
      <h1>プライバシーポリシー</h1>
      <p>
        本ポリシーは、CameraCompare（以下「本サービス」）におけるユーザーの情報の取り扱いについて定めるものです。
      </p>

      <h2>1. 取得しない情報</h2>
      <p>
        本サービスはユーザの画像（写真・アップロードしたロゴ画像を含む）をサーバへ送信しません。すべての処理はユーザの端末のブラウザ内で完結します。
        本サービスはユーザのアカウント作成を要求せず、メールアドレス・氏名・連絡先などの個人情報を取得しません。
      </p>

      <h2>2. ブラウザ内に保存される情報</h2>
      <p>本サービスは、ユーザの利便性のため、以下の情報をユーザの端末（ブラウザ）内のみに保存します。サーバには送信されません。</p>
      <ul>
        <li>
          <strong>言語設定</strong> (<code>localStorage</code>): 選択した UI 言語（ja / en）
        </li>
        <li>
          <strong>初回プライバシー説明の既読フラグ</strong> (<code>localStorage</code>): 説明モーダルを再表示しないためのフラグ
        </li>
        <li>
          <strong>ロゴライブラリ</strong> (<code>IndexedDB</code>): ユーザが「次回も使う」を選んで保存したロゴ画像。ユーザの端末のブラウザ内にのみ保存され、別の端末・別のブラウザ・シークレットモードには引き継がれません。
        </li>
      </ul>
      <p>
        これらの情報は、ブラウザのサイトデータ削除機能や、各ストレージのクリア操作によっていつでも削除できます。
      </p>

      <h2>3. 第三者への送信</h2>
      <p>
        本サービスは、表示用 Web フォントの取得のため、Google Fonts (
        <code>fonts.googleapis.com</code> / <code>fonts.gstatic.com</code>
        ) にリクエストを送信します。これに伴い、ユーザの IP アドレス・User-Agent 等が Google 側に到達することがあります。詳細は Google のプライバシーポリシーをご参照ください。
      </p>
      <p>
        本サービスは、アクセス解析、広告ネットワーク、トラッキング Cookie、行動追跡のためのスクリプトを一切使用しません。
      </p>

      <h2>4. データの削除方法</h2>
      <ul>
        <li>
          言語設定・既読フラグ: ブラウザの「サイトデータを削除」または開発者ツールから localStorage をクリア
        </li>
        <li>ロゴライブラリ: 各ロゴの ✕ ボタンで個別削除、またはブラウザのサイトデータ削除</li>
      </ul>

      <h2>5. お子様について</h2>
      <p>
        本サービスは特定の年齢層を対象としていません。ただし、生成画像の公開・配布にあたっては、各国・地域の法令に従ってください。
      </p>

      <h2>6. お問い合わせ</h2>
      <p>
        プライバシーに関するご質問・ご要望は、本プロジェクトの GitHub Issue にて受け付けます。
      </p>
      <ul>
        <li>
          お問い合わせ:{' '}
          <a href={GITHUB_NEW_ISSUE_URL} target="_blank" rel="noopener noreferrer">
            {GITHUB_NEW_ISSUE_URL}
          </a>
        </li>
        <li>
          既存の Issue 一覧:{' '}
          <a href={GITHUB_ISSUES_URL} target="_blank" rel="noopener noreferrer">
            {GITHUB_ISSUES_URL}
          </a>
        </li>
      </ul>

      <h2>7. 本ポリシーの変更</h2>
      <p>
        運営者は、本ポリシーを必要に応じて改訂することがあります。重要な変更がある場合は、本ページにて告知します。
      </p>
    </>
  );
}

function PrivacyEn() {
  return (
    <>
      <h1>Privacy Policy</h1>
      <p>
        This Policy explains how CameraCompare (the “Service”) handles information related to
        its users.
      </p>

      <h2>1. Information We Do Not Collect</h2>
      <p>
        The Service does not transmit your images (photographs or uploaded logos) to any
        server. All processing occurs entirely in your browser. The Service does not require
        you to create an account and does not collect personal information such as email
        addresses, names, or contact details.
      </p>

      <h2>2. Information Stored Inside Your Browser</h2>
      <p>
        For your convenience, the Service stores the following items locally in your browser
        only. None of this data is sent to a server.
      </p>
      <ul>
        <li>
          <strong>Language preference</strong> (<code>localStorage</code>): your chosen UI
          language (ja / en).
        </li>
        <li>
          <strong>Privacy-notice-seen flag</strong> (<code>localStorage</code>): a flag so the
          first-visit notice is not shown again.
        </li>
        <li>
          <strong>Logo library</strong> (<code>IndexedDB</code>): logos you explicitly chose to
          save for reuse. Stored only on this browser on this device. Not shared with other
          devices, other browsers, or private/incognito sessions.
        </li>
      </ul>
      <p>
        You can delete any of this data at any time by clearing site data in your browser, or
        by clearing the relevant storage manually.
      </p>

      <h2>3. Third-Party Requests</h2>
      <p>
        The Service requests Web fonts from Google Fonts (<code>fonts.googleapis.com</code> /
        <code>fonts.gstatic.com</code>). As part of this request, your IP address and
        User-Agent may reach Google. Please refer to Google’s privacy policy for details.
      </p>
      <p>
        The Service uses no analytics tools, advertising networks, tracking cookies, or
        behavior-tracking scripts.
      </p>

      <h2>4. How to Delete Your Data</h2>
      <ul>
        <li>
          Language preference and notice flag: clear site data in your browser, or remove the
          relevant localStorage entries via your browser’s developer tools.
        </li>
        <li>Logo library: use the ✕ button on each logo, or clear site data.</li>
      </ul>

      <h2>5. Children</h2>
      <p>
        The Service is not directed to any particular age group. Please comply with the laws
        of your jurisdiction when publishing or distributing generated images.
      </p>

      <h2>6. Contact</h2>
      <p>
        For any privacy-related questions or requests, please file a GitHub issue on this
        project’s repository.
      </p>
      <ul>
        <li>
          Contact:{' '}
          <a href={GITHUB_NEW_ISSUE_URL} target="_blank" rel="noopener noreferrer">
            {GITHUB_NEW_ISSUE_URL}
          </a>
        </li>
        <li>
          Existing issues:{' '}
          <a href={GITHUB_ISSUES_URL} target="_blank" rel="noopener noreferrer">
            {GITHUB_ISSUES_URL}
          </a>
        </li>
      </ul>

      <h2>7. Updates to this Policy</h2>
      <p>
        The operator may revise this Policy as needed. Material changes will be announced on
        this page.
      </p>
    </>
  );
}
