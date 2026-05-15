import { useI18n } from '../hooks/useI18n';
import { GITHUB_ISSUES_URL, GITHUB_NEW_ISSUE_URL } from '../config/repo';
import { LanguageSwitch } from './LanguageSwitch';

const LAST_UPDATED = '2026-05-15';

export type TermsPageProps = {
  onBack: () => void;
};

export function TermsPage({ onBack }: TermsPageProps) {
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
        {locale === 'ja' ? <TermsJa /> : <TermsEn />}
        <p className="helper" style={{ marginTop: 32 }}>
          {t('page.lastUpdated')}: {LAST_UPDATED}
        </p>
      </article>
    </div>
  );
}

function TermsJa() {
  return (
    <>
      <h1>利用規約</h1>
      <p>
        本利用規約（以下「本規約」）は、CameraCompare（以下「本サービス」）の利用条件を定めるものです。
        ご利用にあたっては、本規約のすべてに同意いただいたものとみなします。
      </p>

      <h2>1. 本サービスの位置づけ</h2>
      <p>
        本サービスは、ユーザがブラウザ上で複数のカメラ作例画像を並べた比較画像を作成するためのツールです。
        画像合成処理はすべて閲覧者のブラウザ内で完結し、運営者のサーバには一切送信されません。
        本サービスは特定のメーカー・ブランドの公式比較を提供するものではなく、各社の後援・許諾・提携も受けていません。
      </p>

      <h2>2. ユーザの責任</h2>
      <ul>
        <li>
          ユーザがアップロードする画像（写真・ロゴ画像を含む）について、必要な権利処理（著作権・商標権・肖像権・パブリシティ権その他一切の権利）はすべてユーザ自身の責任で行うものとします。
        </li>
        <li>
          本サービスで生成した画像をユーザが第三者に対して公開・配布した場合、その公開・配布に伴う一切の責任はユーザに帰属します。
        </li>
        <li>
          ユーザは、本サービスを公正な比較・私的利用・指名的言及の範囲で使用するものとし、誤認誘引・名誉毀損・営業妨害その他他者の権利を侵害する目的で使用してはなりません。
        </li>
      </ul>

      <h2>3. 商標・著作権</h2>
      <p>
        本サービスは、ブランド名・ロゴ・機種名等を一切配布しません。テキスト入力欄および任意のロゴ画像アップロード欄は、ユーザ自身が情報・素材を入力するためのスロットであり、入力・アップロードされた内容についての権利関係はユーザの責任に属します。
      </p>
      <p>
        各社の商標およびロゴはそれぞれの権利者に帰属します。本サービスにおける機種名等の言及は、純粋に比較対象を指し示すための指名的言及にすぎず、各権利者との提携・後援・推奨を示すものではありません。
      </p>

      <h2>4. 禁止事項</h2>
      <ul>
        <li>他者の権利を侵害する画像の作成・配布</li>
        <li>公式の比較・公式の声明であると誤認させる態様での利用</li>
        <li>本サービスを用いて、特定の個人・団体・商品を侮辱、誹謗中傷、または不当に貶める行為</li>
        <li>本サービスの仕組み（クライアントサイド処理・ロゴ非配布等）を回避・改変する試み</li>
        <li>法令または公序良俗に反する行為</li>
      </ul>

      <h2>5. 免責</h2>
      <p>
        本サービスは現状有姿で提供され、運営者は、本サービスの利用可能性・正確性・有用性・特定目的への適合性および第三者の権利非侵害について、いかなる保証も行いません。
        本サービスの利用または利用不能から生じた一切の損害について、運営者は、法令上免責が認められない範囲を除き、責任を負いません。
      </p>

      <h2>6. サービスの変更・終了</h2>
      <p>
        運営者は、事前の通知なく本サービスの内容を変更し、または本サービスの提供を中断・終了することがあります。
      </p>

      <h2>7. 通報・お問い合わせ</h2>
      <p>
        本サービスを通じて自己の権利が侵害されていると思われる場合、または本規約違反の利用を発見した場合は、本プロジェクトの GitHub Issue にて受け付けます。確認のうえ、適切に対応します。
      </p>
      <ul>
        <li>
          通報・お問い合わせ:{' '}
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

      <h2>8. 準拠法</h2>
      <p>本規約は日本法に準拠して解釈されます。</p>
    </>
  );
}

function TermsEn() {
  return (
    <>
      <h1>Terms of Service</h1>
      <p>
        These Terms of Service (the “Terms”) govern your use of CameraCompare (the “Service”).
        By using the Service you agree to these Terms in full.
      </p>

      <h2>1. About the Service</h2>
      <p>
        The Service is a browser-based tool that lets users compose comparison images from
        multiple camera samples. All image processing happens entirely inside the visitor’s
        browser and nothing is transmitted to the operator’s servers. The Service is not an
        official comparison product of any manufacturer or brand, and the operator has no
        sponsorship, endorsement, or affiliation with any such party.
      </p>

      <h2>2. Your Responsibilities</h2>
      <ul>
        <li>
          You are solely responsible for clearing all necessary rights (including copyright,
          trademark, publicity, and personality rights) for any image you upload, including
          photographs and logo images.
        </li>
        <li>
          If you publish or distribute an image produced with the Service, you are solely
          responsible for that publication or distribution.
        </li>
        <li>
          You agree to use the Service only for fair comparison, personal reference, and
          nominative reference. You must not use it for misleading attribution, defamation,
          unfair competition, or any other infringement of others’ rights.
        </li>
      </ul>

      <h2>3. Trademarks and Copyrights</h2>
      <p>
        The Service does not distribute any brand names, logos, or device images. Text fields
        and the optional logo upload slot exist for you to provide your own content, and you
        are responsible for the rights in anything you enter or upload.
      </p>
      <p>
        All trademarks and logos remain the property of their respective owners. Any reference
        to a device model name in the Service is nominative, used only to identify the subject
        of comparison, and does not imply any partnership, endorsement, or approval by the
        rights holder.
      </p>

      <h2>4. Prohibited Conduct</h2>
      <ul>
        <li>Producing or distributing images that infringe another party’s rights.</li>
        <li>Using the Service in a manner that misrepresents it as an official comparison or statement.</li>
        <li>Defaming, harassing, or unfairly disparaging any person, organization, or product.</li>
        <li>Attempting to circumvent or alter the Service’s design (e.g. its client-side processing or no-logo distribution policy).</li>
        <li>Any activity that violates applicable law or public order.</li>
      </ul>

      <h2>5. Disclaimer</h2>
      <p>
        The Service is provided “as is.” The operator makes no warranty as to availability,
        accuracy, fitness for any particular purpose, or non-infringement of third-party
        rights. To the maximum extent permitted by law, the operator is not liable for any
        damages arising from use or inability to use the Service.
      </p>

      <h2>6. Changes and Termination</h2>
      <p>
        The operator may modify, suspend, or terminate the Service at any time without prior
        notice.
      </p>

      <h2>7. Reports and Contact</h2>
      <p>
        If you believe your rights are being infringed through the Service, or notice a
        violation of these Terms, please file a GitHub issue on this project’s repository. We
        will review and respond appropriately.
      </p>
      <ul>
        <li>
          File a report:{' '}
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

      <h2>8. Governing Law</h2>
      <p>These Terms are governed by the laws of Japan.</p>
    </>
  );
}
