// 한국어 About·개인정보처리방침·이용약관 본문. 다른 언어 번역의 기준(원문 우선).
import React from 'react';

export const legalKo = {
  about: {
    eyebrow: 'ABOUT',
    title: 'About FaceLab',
    body: (
      <>
        <section>
          <h2 className="font-semibold text-ink text-lg mb-2">FaceLab이란?</h2>
          <p className="mb-4">
            FaceLab은 사진 한 장으로 당신의 혈액형, 추정 나이, 그리고 관상까지 재미로 알아보는 AI 분석 서비스입니다. 
            무겁고 복잡한 절차 없이 브라우저 상에서 바로 얼굴의 특징을 잡아내어, 소소한 즐거움을 드릴 수 있도록 설계되었습니다.
          </p>
          <p>
            결과는 친구들과 함께 공유하고 웃어넘길 수 있는 가벼운 엔터테인먼트 목적으로만 만들어졌습니다.
          </p>
        </section>

        <div className="bg-paper border-2 border-scan/20 p-6 rounded-2xl">
          <h2 className="font-semibold text-scan text-lg mb-2">프라이버시가 먼저입니다</h2>
          <p className="text-ink font-medium">
            가장 중요한 점은, 당신의 사진은 절대 저장되지 않는다는 것입니다. AI 모델이 사용자 본인의 브라우저 내에서 즉각적으로 연산만 수행하며, 서버로 단 한 장의 이미지도 전송하지 않습니다. 편안하고 안전하게 서비스를 즐겨주세요.
          </p>
        </div>

        <section>
          <h2 className="font-semibold text-ink text-lg mb-2">만든 사람</h2>
          <p>
            FaceLab 팀<br />
            <a href="mailto:nextidealab.ai@gmail.com" className="text-ink font-medium hover:underline">nextidealab.ai@gmail.com</a>
          </p>
        </section>
      </>
    ),
  },
  privacy: {
    eyebrow: 'PRIVACY',
    title: '개인정보처리방침',
    body: (
      <>
        <div className="bg-paper border-2 border-ink p-6 rounded-2xl">
          <h2 className="font-semibold text-ink text-lg mb-2">가장 중요한 안내: 사진은 절대 저장되지 않습니다</h2>
          <p className="text-ink font-medium">
            FaceLab은 업로드된 사진을 서버로 전송하거나 저장하지 않습니다. 모든 AI 분석은 사용자의 브라우저 내에서만 처리되며, 분석이 끝나면 이미지는 즉시 메모리에서 사라집니다.
          </p>
        </div>

        <section>
          <h2 className="font-semibold text-ink text-lg mb-2">수집하는 정보</h2>
          <p>
            FaceLab은 서비스 개선 및 통계 목적으로 퀴즈 결과 라벨(어떤 혈액형, 나이대, 관상 결과가 나왔는지)만 익명으로 데이터베이스(Firebase)에 저장합니다. 이 과정에서 사용자의 IP 주소, 개인 식별 정보, 업로드한 이미지 등은 일절 수집되거나 저장되지 않습니다.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-ink text-lg mb-2">Google AdSense 및 쿠키 사용 안내</h2>
          <p>
            본 사이트는 Google AdSense를 통해 광고를 게재하며, Google 및 파트너는 쿠키를 사용해 사용자의 이전 방문 기록이나 다른 웹사이트 방문 기록을 기반으로 맞춤 광고를 제공할 수 있습니다. 사용자는 언제든지 쿠키 사용을 거부할 수 있으며, 자세한 내용은 <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noreferrer" className="text-scan hover:underline font-medium">Google의 광고 정책</a>을 참고하세요.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-ink text-lg mb-2">통계 도구 (GA4) 활용</h2>
          <p>
            FaceLab은 서비스 접속 및 이용 통계를 파악하기 위해 Google Analytics 4 (GA4)를 사용합니다. 이 과정에서 브라우저 정보, 기기 정보, 방문 기록 등이 익명화된 형태로 수집될 수 있습니다.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-ink text-lg mb-2">문의처</h2>
          <p>
            개인정보 처리와 관련된 문의 사항은 다음 이메일로 연락해 주시기 바랍니다:<br />
            <a href="mailto:nextidealab.ai@gmail.com" className="text-ink font-medium hover:underline">nextidealab.ai@gmail.com</a>
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-ink text-lg mb-2">부칙</h2>
          <p>이 개인정보처리방침은 2026년 8월 9일부터 시행됩니다.</p>
        </section>
      </>
    ),
  },
  terms: {
    eyebrow: 'TERMS',
    title: '이용약관',
    body: (
      <>
        <section>
          <h2 className="font-semibold text-ink text-lg mb-2">서비스 정의</h2>
          <p>
            FaceLab은 사용자가 업로드한 얼굴 사진을 기반으로 혈액형, 나이, 관상 등을 AI가 추정해주는 "엔터테인먼트 목적의 서비스"입니다.
          </p>
        </section>

        <div className="bg-paper border-2 border-ink p-6 rounded-2xl">
          <h2 className="font-semibold text-ink text-lg mb-2">결과에 대한 책임 한계 (주의사항)</h2>
          <p className="text-ink font-medium">
            FaceLab이 제공하는 모든 분석 결과(특히 관상 리포트)는 과학적, 의학적 근거가 전혀 없는 단순한 재미 목적의 콘텐츠입니다. 어떠한 경우에도 본 서비스의 결과가 의학적 진단, 심리적 분석, 또는 중대한 의사결정의 근거로 사용될 수 없음을 명확히 밝힙니다. 혈액형 분석 및 나이 측정 결과 역시 단순 참고용이며, 정확도를 보장하지 않습니다.
          </p>
        </div>

        <section>
          <h2 className="font-semibold text-ink text-lg mb-2">이용 제한</h2>
          <p>
            FaceLab 서비스는 원칙적으로 만 14세 이상의 사용자만 이용할 수 있습니다. 만 14세 미만의 아동은 법정대리인의 동의가 없는 한 본 서비스의 이용이 제한될 수 있습니다.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-ink text-lg mb-2">서비스의 변경 및 중단</h2>
          <p>
            본 서비스는 회사(팀)의 사정이나 기술적 필요에 따라 언제든지 사전 고지 없이 일부 또는 전체 기능이 변경되거나 중단될 수 있습니다. 서비스 중단으로 인해 발생할 수 있는 데이터 손실 등에 대해 FaceLab 팀은 법적 책임을 지지 않습니다.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-ink text-lg mb-2">기타 규정</h2>
          <p>
            본 약관에 명시되지 않은 사항은 관계 법령 및 일반적인 상관례에 따릅니다.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-ink text-lg mb-2">부칙</h2>
          <p>이 약관은 2026년 8월 9일부터 시행됩니다.</p>
        </section>
      </>
    ),
  },
};

export type LegalContent = typeof legalKo;
export type LegalDoc = LegalContent['about'];
