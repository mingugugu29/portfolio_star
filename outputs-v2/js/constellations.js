/* 별자리 나누기 (12-11)
   북두칠성 = 메인 프로젝트 5, 카시오페이아 = 케이스 스터디 3, 작은곰 = 마케터 시절 (자료 준비 중), 북극성 = 프로필.
   새 프로젝트 글은 Figma 'Case 2 · Mini Cases'(MC1·MC2·MC4) 장표의 문장을 그대로 옮겼다. */
(() => {
  const size = [844, 1835], ez = [844, 1834], wide = [1440, 1000];
  Object.assign(PF.projects, {
    gyeote: {
      key: 'gyeote', title: '곁에', category: 'SENIOR ACCESSIBILITY · HACKATHON → REDESIGN',
      lead: '택시 부르기 전 질문 5~6번을 확인 1장으로.',
      desc: '해커톤 "곁에"에서 출발해, 어르신이 카카오택시 안 \'이지모드\'에서 홈 카드 → 확인 1장 → 호출로 가도록 다시 설계했어요.',
      role: '해커톤 4인 팀(페르소나·유저저니·UI) → 개인 재설계',
      period: '2026.11.25 해커톤 · 11.29~ 재설계',
      problem: '해커톤 "곁에"는 택시를 부르기까지 질문이 5~6번이었어요. 어르신이 어려워하는 이유를 단계 수·예측 어려움·실수 부담으로 봤어요 (AI로 정리한 가설, 인터뷰 미검증).',
      decision: '별도 앱 대신 카카오택시 안 "이지모드". 보호자가 미리 설정하면 어르신은 홈 카드 → 확인 1장 → ⭕로 호출해요.',
      evidence: '호출 전 기본 경로 7~8 → 2~3화면 (클릭 프로토타입)',
      limit: '비공식 개인 제안으로 카카오와 실제 협업·연동은 없고, 택시·결제는 모의예요.',
      flow: ['홈 카드', '확인 1장', '호출'],
      images: [['gyeote-1.png', '이지모드 홈 — 자주 가는 곳 카드'], ['gyeote-2.png', '확인 1장 — 출발·도착·요금·결제'], ['gyeote-3.png', '가족의 호출 요청 — 어르신이 수락·거절']],
      sections: [
        ['문제 가설', '해커톤 "곁에"는 택시를 부르기까지 질문이 5~6번이었어요. 어르신이 어려워하는 이유를 단계 수·예측 어려움·실수 부담으로 봤어요. AI로 정리한 가설이며 인터뷰로 검증하지 않았어요.'],
        ['설계 판단', '별도 앱 대신 카카오택시 안 "이지모드"로 바꿨어요. 보호자가 미리 설정하면 어르신은 홈 카드 → 확인 1장 → ⭕로 호출해요. 질문을 늘리는 대신 자동 입력·되돌리기로 오호출을 줄이고, 가족 요청은 어르신이 수락·거절해요. 글자 24px·버튼 72px 이상은 설계 기준이며 검증 전이에요.'],
        ['결과', '호출 전 기본 경로를 7~8화면에서 2~3화면으로 줄인 클릭 프로토타입이에요. 배차·대기·탑승은 그대로 두었어요.'],
        ['검증 범위', '해커톤은 4인 팀(본인: 페르소나·유저저니·UI 담당), 재설계는 개인 작업이에요. 비공식 개인 제안으로 카카오와 실제 협업·연동은 없고 택시·결제는 모의예요. 취소·결제 정책은 확인 전이고, 다음은 어르신과 전후 비교 테스트예요.'],
      ],
      imageSizes: { 'gyeote-1.png': ez, 'gyeote-2.png': ez, 'gyeote-3.png': ez },
      links: [['https://github.com/mingugugu29/HK06_4N_copy', '해커톤 GitHub 코드']],
    },
    krds: {
      key: 'krds', title: '암 지원 알리미', category: 'PUBLIC SERVICE · KRDS',
      lead: '암 지원제도, 3단계 질문으로 내 상황부터 묻기.',
      desc: '흩어진 암 지원제도를 소득·보험·나이·진단·치료 기준의 3단계 질문으로 나눠, KRDS 디자인 시스템으로 만든 공공 서비스 시안이에요.',
      role: '부트캠프 실습 · 개인 작업', period: '2026.11.19–20',
      problem: '지원제도가 여러 기관에 흩어져 있고 용어가 어려워, 확진 직후 무엇부터 할지 알기 어렵다고 봤어요 (제도 조사 기반 가설, 인터뷰 미검증).',
      decision: '지원이 갈리는 기준(소득·보험·나이·진단·치료)을 3단계 질문으로 나누고, KRDS 단계 표시기로 위치를 보여줬어요.',
      evidence: 'KRDS 컴포넌트로 만든 11개 화면 클릭 프로토타입',
      limit: '기획은 "확인 필요" 안내형인데 결과가 판정형으로 구현돼, 결과 문구부터 맞추려 해요.',
      flow: ['3단계 질문', '단계 표시', '매칭 결과'],
      images: [['krds-1.png', '내 상황 진단 1단계 — 단계 표시기 · 입력값 요약 · 저장 안 함 안내'], ['krds-2.png', '매칭 결과 화면'], ['krds-3.png', '첫 화면']],
      sections: [
        ['문제 가설', '지원제도가 여러 기관에 흩어져 있고 용어가 어려워, 확진 직후 무엇부터 할지 알기 어렵다고 봤어요. 제도 조사에서 세운 가설이며 인터뷰로 검증하지 않았어요.'],
        ['설계 판단', '지원이 갈리는 기준(소득·보험·나이·진단·치료)을 3단계 질문으로 나누고, KRDS 단계 표시기로 지금 위치를 보여줬어요. 입력은 매칭에만 쓰고 저장하지 않는다고 안내해요.'],
        ['결과 · 남은 점', 'KRDS 컴포넌트로 11개 화면 클릭 프로토타입을 만들었어요. 기획은 "확인 필요" 안내형인데 결과가 판정형으로 구현돼, 결과 문구부터 맞추려 해요.'],
      ],
      imageSizes: { 'krds-1.png': wide, 'krds-2.png': wide, 'krds-3.png': wide },
      links: [],
    },
    chatbot: {
      key: 'chatbot', title: '챗봇 3종', category: 'CONVERSATIONAL UI · LLM',
      lead: '같은 대화 틀, 성격이 다른 세 챗봇.',
      desc: '상담·날씨·뷰티처럼 성격이 다른 세 챗봇을 같은 카톡형 틀 위에서 각자 다르게 느껴지도록 만든 대화형 UI 실습이에요.',
      role: '부트캠프 실습 · 개인 작업', period: '2026.10.27–29',
      problem: '같은 카톡형 틀로 상담·정보 추천·수다처럼 성격이 다른 세 서비스를, 각자 다르게 느껴지게 만들고 싶었어요.',
      decision: '김한경 챗봇에서 화면·토큰·말풍선·바텀시트 명세를 먼저 정하고, 같은 구조를 날씨·뷰티 챗봇에 바꿔 썼어요.',
      evidence: 'Groq 대화 프로토타입 3종',
      limit: '키를 넣은 실제 대화 확인은 남았어요.',
      flow: ['상담', '날씨', '뷰티'],
      images: [['chatbot-1.png', '김한경 매니저 (상담)'], ['chatbot-2.png', '윤하늘 예보관 (날씨) — 7일 적합도 점수'], ['chatbot-3.png', '김정현 (뷰티)']],
      sections: [
        ['문제', '같은 카톡형 틀로 상담·정보 추천·수다처럼 성격이 다른 세 서비스를, 각자 다르게 느껴지게 만들고 싶었어요.'],
        ['설계 판단', '김한경 챗봇에서 화면·토큰·말풍선·바텀시트 명세(DESIGN.md)를 먼저 정하고, 같은 구조를 날씨(7일 추천 카드 추가)·뷰티(하단 독 제거) 챗봇에 바꿔 썼어요.'],
        ['결과 · 남은 점', 'Groq 대화 프로토타입 3종이에요. 날씨 챗봇은 Open-Meteo 7일 예보로 야외활동 점수(0~100)를 보여줘요. 키를 넣은 실제 대화 확인은 남았어요.'],
      ],
      imageSizes: { 'chatbot-1.png': size, 'chatbot-2.png': size, 'chatbot-3.png': size },
      links: [],
    },
  });

  /* 곁에: 이지모드 재설계 클릭 프로토타입(gyeotae-easymode/prototype)을 폰 화면용으로 옮긴 판 */
  PF.projects.gyeote.demo = { url: 'demos/gyeote/index.html' };

  Object.assign(PF.theme, {
    gyeote:  { color: '#e3965a', shade: '#7a4a24', accent: '#ffd2a8', caption: 'Right beside you.',        front: 1, back: 0 },
    krds:    { color: '#5f9ccf', shade: '#27506f', accent: '#b4dcff', caption: 'Start with my situation.', front: 0, wide: true },
    chatbot: { color: '#a58be0', shade: '#4f3c80', accent: '#dccdff', caption: 'Same frame, three voices.', front: 1, back: 0 },
  });

  /* 별자리 묶음: 순서가 곧 비행 순서 */
  PF.groups = [
    { key: 'dipper', name: '북두칠성', label: '메인 프로젝트', items: ['gurumi', 'woori', 'nuvi', 'bodylog', 'gyeote'] },
    { key: 'cassiopeia', name: '카시오페이아', label: '케이스 스터디', items: ['olive', 'krds', 'chatbot'] },
  ];
  PF.order = PF.groups.flatMap(g => g.items);
  PF.groupOf = key => PF.groups.find(g => g.items.includes(key));
  /* 메인은 01~05, 케이스 스터디는 C1~C3 */
  PF.numberOf = key => {
    const g = PF.groupOf(key);
    const n = g.items.indexOf(key) + 1;
    return g.key === 'dipper' ? `0${n}` : `C${n}`;
  };

  /* 지도 좌표. 실제 하늘처럼 카시오페이아는 북극성을 사이에 두고 북두칠성 반대편(위)에 두고,
     가운데 별이 북극성을 가리키게 한다. 작은곰은 북극성 오른쪽 */
  PF.cassiopeia = [[425, -200], [478, -255], [532, -215], [588, -272], [642, -228]];
  PF.cassiopeiaStops = [0, 2, 4];
  /* 작은곰: 실제 하늘처럼 북극성 왼쪽 아래(북극성과 북두칠성 사이). 자루는 북극성에서 왼쪽으로 나와 아래로 휘고, 국자가 매달린다.
     순서: 국자(코카브 → 페르카드 → 에타 → 제타) → 자루(엡실론 → 델타) → 북극성. 실제보다 1.3배 크게 */
  PF.littleDipper = [[388, 160], [354, 162], [366, 104], [395, 111], [421, 66], [465, 45]];
})();
