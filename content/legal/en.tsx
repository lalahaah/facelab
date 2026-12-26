// 영어 About·개인정보처리방침·이용약관. 한국어 원문(ko.tsx)의 번역이며 원문이 우선한다. 원문을 고치면 함께 고칠 것.
import React from 'react';
import type { LegalContent } from './ko';

const EMAIL = 'nextidealab.ai@gmail.com';
const mail = (
  <a href={`mailto:${EMAIL}`} className="text-ink font-medium hover:underline">
    {EMAIL}
  </a>
);
const prevails = <p className="text-sm">This is a translation. The Korean version prevails.</p>;
const h2 = 'font-semibold text-ink text-lg mb-2';

export const legalEn: LegalContent = {
  about: {
    eyebrow: 'ABOUT',
    title: 'About FaceLab',
    body: (
      <>
        <section>
          <h2 className={h2}>What is FaceLab?</h2>
          <p className="mb-4">
            FaceLab is an AI scan that playfully guesses your blood type, your age group and your face reading from a single
            photo. It picks up facial features right in your browser, with no complicated steps, to give you a bit of fun.
          </p>
          <p>Results are made only for light entertainment, to share with friends and laugh about.</p>
        </section>

        <div className="bg-paper border-2 border-scan/20 p-6 rounded-2xl">
          <h2 className="font-semibold text-scan text-lg mb-2">Privacy comes first</h2>
          <p className="text-ink font-medium">
            Most importantly, your photo is never stored. The AI model runs inside your own browser, and not a single image is
            sent to a server.
          </p>
        </div>

        <section>
          <h2 className={h2}>Who makes it</h2>
          <p>
            The FaceLab team
            <br />
            {mail}
          </p>
        </section>
      </>
    ),
  },
  privacy: {
    eyebrow: 'PRIVACY',
    title: 'Privacy Policy',
    body: (
      <>
        {prevails}
        <div className="bg-paper border-2 border-ink p-6 rounded-2xl">
          <h2 className={h2}>Most important: your photo is never stored</h2>
          <p className="text-ink font-medium">
            FaceLab does not send your uploaded photo to a server or store it. All AI analysis happens inside your browser, and
            the image is removed from memory when the analysis ends.
          </p>
        </div>

        <section>
          <h2 className={h2}>What we collect</h2>
          <p>
            To improve the service and keep statistics, FaceLab stores only the quiz result label (which blood type, age group or
            face reading came out), anonymously, in a database (Firebase). Your IP address, identifying information and uploaded
            images are not collected or stored in this process.
          </p>
        </section>

        <section>
          <h2 className={h2}>Google AdSense and cookies</h2>
          <p>
            This site shows ads through Google AdSense. Google and its partners may use cookies to show personalised ads based on
            your visits to this and other websites. You can refuse cookies at any time. See{' '}
            <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noreferrer" className="text-scan hover:underline font-medium">
              Google&apos;s advertising policy
            </a>{' '}
            for details.
          </p>
        </section>

        <section>
          <h2 className={h2}>Analytics (GA4)</h2>
          <p>
            FaceLab uses Google Analytics 4 (GA4) to understand visits and usage. Browser information, device information and visit
            history may be collected in anonymised form.
          </p>
        </section>

        <section>
          <h2 className={h2}>Contact</h2>
          <p>
            For questions about personal information, please email:
            <br />
            {mail}
          </p>
        </section>

        <section>
          <h2 className={h2}>Effective date</h2>
          <p>This policy takes effect on 9 August 2026.</p>
        </section>
      </>
    ),
  },
  terms: {
    eyebrow: 'TERMS',
    title: 'Terms of Use',
    body: (
      <>
        {prevails}
        <section>
          <h2 className={h2}>The service</h2>
          <p>
            FaceLab is an entertainment service in which AI guesses your blood type, age and face reading from the face photo you
            upload.
          </p>
        </section>

        <div className="bg-paper border-2 border-ink p-6 rounded-2xl">
          <h2 className={h2}>Limits of responsibility for results</h2>
          <p className="text-ink font-medium">
            All results from FaceLab (especially face reading reports) are for fun only and have no scientific or medical basis.
            They must never be used as a medical diagnosis, a psychological analysis or the basis for an important decision. Blood
            type and age results are also for reference only, with no guarantee of accuracy.
          </p>
        </div>

        <section>
          <h2 className={h2}>Who can use it</h2>
          <p>
            FaceLab is in principle for users aged 14 or older. Children under 14 may be restricted from using it without the
            consent of a legal guardian.
          </p>
        </section>

        <section>
          <h2 className={h2}>Changes and suspension</h2>
          <p>
            Some or all features may be changed or stopped at any time without notice, depending on the team&apos;s circumstances or
            technical needs. The FaceLab team is not legally responsible for data loss or other damage caused by suspension.
          </p>
        </section>

        <section>
          <h2 className={h2}>Other matters</h2>
          <p>Matters not stated in these terms follow applicable law and general commercial practice.</p>
        </section>

        <section>
          <h2 className={h2}>Effective date</h2>
          <p>These terms take effect on 9 August 2026.</p>
        </section>
      </>
    ),
  },
};
