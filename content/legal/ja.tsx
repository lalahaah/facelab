// 일본어 About·개인정보처리방침·이용약관. 한국어 원문(ko.tsx)의 번역이며 원문이 우선한다. 원문을 고치면 함께 고칠 것.
import React from 'react';
import type { LegalContent } from './ko';

const EMAIL = 'nextidealab.ai@gmail.com';
const mail = (
  <a href={`mailto:${EMAIL}`} className="text-ink font-medium hover:underline">
    {EMAIL}
  </a>
);
const prevails = <p className="text-sm">これは翻訳版です。韓国語版が優先されます。</p>;
const h2 = 'font-semibold text-ink text-lg mb-2';

export const legalJa: LegalContent = {
  about: {
    eyebrow: 'ABOUT',
    title: 'FaceLabについて',
    body: (
      <>
        <section>
          <h2 className={h2}>FaceLabとは</h2>
          <p className="mb-4">
            FaceLabは、写真1枚から血液型・年代・人相を楽しく推測するAI診断サービスです。面倒な手順なしに、ブラウザ上ですぐに顔の特徴を読み取り、ちょっとした楽しみをお届けします。
          </p>
          <p>診断結果は、友だちとシェアして笑い合うための、気軽なエンターテインメントとして作られています。</p>
        </section>

        <div className="bg-paper border-2 border-scan/20 p-6 rounded-2xl">
          <h2 className="font-semibold text-scan text-lg mb-2">プライバシーを最優先します</h2>
          <p className="text-ink font-medium">
            最も大切なのは、アップロードした写真が一切保存されないことです。AIモデルはお使いのブラウザの中で直接動き、画像は1枚もサーバーに送られません。
          </p>
        </div>

        <section>
          <h2 className={h2}>運営</h2>
          <p>
            FaceLabチーム
            <br />
            {mail}
          </p>
        </section>
      </>
    ),
  },
  privacy: {
    eyebrow: 'PRIVACY',
    title: 'プライバシーポリシー',
    body: (
      <>
        {prevails}
        <div className="bg-paper border-2 border-ink p-6 rounded-2xl">
          <h2 className={h2}>最も重要：写真は保存しません</h2>
          <p className="text-ink font-medium">
            FaceLabは、アップロードされた写真をサーバーに送信せず、保存もしません。AI分析はすべてブラウザの中で行われ、分析が終わるとメモリから消去されます。
          </p>
        </div>

        <section>
          <h2 className={h2}>収集する情報</h2>
          <p>
            FaceLabは、サービスの改善と統計のために、診断結果のラベル（どの血液型・年代・人相が出たか）だけを匿名でデータベース（Firebase）に保存します。この過程で、IPアドレス、個人を識別する情報、アップロードした画像は収集も保存もしません。
          </p>
        </section>

        <section>
          <h2 className={h2}>Google AdSenseとCookie</h2>
          <p>
            当サイトはGoogle AdSenseで広告を表示します。Googleとそのパートナーは、当サイトや他のサイトへの訪問情報にもとづくパーソナライズ広告のためにCookieを使うことがあります。Cookieはいつでも拒否できます。詳しくは
            <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noreferrer" className="text-scan hover:underline font-medium">
              Googleの広告ポリシー
            </a>
            をご確認ください。
          </p>
        </section>

        <section>
          <h2 className={h2}>アクセス解析（GA4）</h2>
          <p>
            FaceLabは、訪問状況と利用状況を把握するためにGoogle アナリティクス4（GA4）を使用します。ブラウザ情報、端末情報、訪問履歴が匿名化された形で収集されることがあります。
          </p>
        </section>

        <section>
          <h2 className={h2}>お問い合わせ</h2>
          <p>
            個人情報に関するお問い合わせは、下記のメールアドレスまでご連絡ください。
            <br />
            {mail}
          </p>
        </section>

        <section>
          <h2 className={h2}>施行日</h2>
          <p>本ポリシーは2026年8月9日から適用されます。</p>
        </section>
      </>
    ),
  },
  terms: {
    eyebrow: 'TERMS',
    title: '利用規約',
    body: (
      <>
        {prevails}
        <section>
          <h2 className={h2}>サービスの内容</h2>
          <p>FaceLabは、アップロードされた顔写真をもとに、AIが血液型・年齢・人相を推測するエンターテインメントサービスです。</p>
        </section>

        <div className="bg-paper border-2 border-ink p-6 rounded-2xl">
          <h2 className={h2}>診断結果に関する免責</h2>
          <p className="text-ink font-medium">
            FaceLabが提供するすべての結果（特に人相診断レポート）はお遊びを目的としたもので、科学的・医学的な根拠はありません。医療診断、心理分析、重要な判断の材料として使わないでください。血液型と年齢の結果も参考程度のもので、正確性は保証しません。
          </p>
        </div>

        <section>
          <h2 className={h2}>利用対象</h2>
          <p>FaceLabは原則として14歳以上の方を対象としています。14歳未満の方は、法定代理人の同意がない場合、利用が制限されることがあります。</p>
        </section>

        <section>
          <h2 className={h2}>サービスの変更・中止</h2>
          <p>
            運営の事情や技術上の必要により、予告なく機能の一部または全部を変更・中止することがあります。中止によって生じたデータの消失などの損害について、FaceLabチームは法的責任を負いません。
          </p>
        </section>

        <section>
          <h2 className={h2}>その他</h2>
          <p>本規約に定めのない事項は、関連法令および一般的な商慣習に従います。</p>
        </section>

        <section>
          <h2 className={h2}>施行日</h2>
          <p>本規約は2026年8月9日から適用されます。</p>
        </section>
      </>
    ),
  },
};
