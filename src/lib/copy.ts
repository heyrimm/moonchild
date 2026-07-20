// moonchild-UI-카피-수정지침.md §3 — 화면 문구는 하드코딩하지 않고
// 전부 이 파일에서 가져온다. 톤: 반말, 다그치지 않음, 존댓말·이모지 금지.

export const copy = {
  home: {
    hero: "오늘도, 달",
    intro: "같은 단계에 있는 사람들끼리만 모이는 방. 방마다 댓글 규칙이 달라.",
    overrun: "생각보다 오래 걸려도 괜찮아. 달은 재촉 안 해.",
  },

  onboarding: {
    hero: "오늘도, 새벽 네 시",
    emailLabel: "메일 주소만 있으면 돼. 이름은 안 물어봐.",
    magicLinkSent: "메일함에 방금 편지 하나 보냈어. 링크를 누르면 들어와져.",
    breakupDateHero: "그날이 언제야?",
    breakupDateSub: "이 날짜부터 하루하루 세어줄게. 글에도 D+n이 붙어.",
    breakupDateLabel: "이별한 날",
    breakupDateUnsure: "정확하지 않아도 돼. 대충이면 충분해.",
    recoveryLabel: "이 마음, 얼마나 걸릴 것 같아?",
    recoverySub: "정답은 없어. 달이 그 속도에 맞춰 찰 거야. 나중에 바꿔도 돼.",
    recoveryUnsure: "모르겠으면 비워둬도 돼.",
    submit: "여기 두고 갈게",
  },

  boardIntro: {
    grief_fresh: "여기선 조언하지 않아. 그냥 들어. — 공감만 남길 수 있는 방",
    contact_urge: "참고 있는 사람들끼리 모였어. 오늘 하루만 견뎌보자.",
    travel_consider: "여기선 재회를 전제로 이야기해. '잊어'라는 말은 이 방엔 없어.",
    recovery_progress: "잊기로 한 사람들의 방. 되돌리자는 말은 두고 들어와.",
    almost_there: "먼저 지나간 사람들의 기록. 다시 올 사람을 위해 남겨줘.",
    untold_story: "밖에서는 할 수 없는 이야기를 여기 두고 가. 이 방은 검색되지 않아.",
    silent_diary: "아무도 대답하지 않아. 그래서 몇 번이고 써도 돼.",
  },

  emptyState: {
    board: "아직 아무도 안 썼어. 네가 첫 글이어도 괜찮아.",
    myPosts: "쓴 글이 없다. 쓰고 싶어지면 그때 써도 돼.",
    counselorHistory: "아직 카드를 뽑은 적이 없어. 달은 매일 여기 있어.",
  },

  postForm: {
    titlePlaceholder: "제목은 없어도 돼",
    contentPlaceholder: "몇 번째 하는 얘기여도 상관없어. 처음 하는 것처럼 들을게.",
    submit: "여기 두고 가기",
    submitted: "글을 두고 왔어.",
  },

  streak: {
    button: "오늘 참았어",
    success: (dDay: string) => `${dDay}. 오늘 몫은 해냈어.`,
    todayCount: (n: number) => `오늘 ${n}명이 같이 참았어`,
    resetMessage: "다시 D+1부터. 여기까지 온 것도 기록이야. 연락한 게 실패는 아니고.",
  },

  chat: {
    empty: "아직 아무 말도 안 했어. 뭐든 편하게 시작해도 돼.",
    placeholder: "무슨 생각 하고 있어?",
    send: "보내기",
    dailyLimitReached: "오늘은 여기까지 하자. 달도 쉬어야 하니까. 내일 다시 이야기해.",
  },

  counselor: {
    entry: "달한테 물어볼래?",
    drawButton: "한 장 뽑기",
    dailyLimitReached: "달은 하루에 한 번만 대답해 줘. 내일 다시 와.",
    resultFooter: "해석은 참고일 뿐이야. 선택과 그 결과는 너의 것.",
    birthTimeUnsure: "태어난 시각은 몰라도 볼 수 있어. 조금 흐릿해질 뿐이야.",
  },

  safety: {
    selfHarmBanner:
      "혼자 견디기엔 너무 무거운 밤도 있어. 109(24시간, 무료)는 새벽에도 받아. 글은 그대로 올릴 수 있어.",
    hotlineFixed: "지금 많이 위험하다고 느껴지면 — 자살예방상담 109 (24시간)",
    reportSubmitted: "알려줘서 고마워. 확인할게.",
    blockedContent: "다른 사람을 특정할 수 있는 내용이라 가려뒀어.",
  },

  settings: {
    hero: "달의 속도",
    intro: "얼마나 걸릴 것 같은지 다시 정해도 돼. 달이 그 속도에 맞춰 다시 차.",
    recoveryLabel: "이 마음, 얼마나 걸릴 것 같아?",
    recoverySub: "비워두면 기본 속도로 돌아가. 정답은 없어.",
    submit: "다시 맞출게",
    saved: "달의 속도를 다시 맞췄어.",
    error: "저장하지 못했어. 다시 시도해 줘.",
  },

  misc: {
    notFound: "이 방은 없는 방이야. 돌아가자.",
    loading: "달 뜨는 중",
    loggedOutConfirm: "갔다 와. 달은 계속 여기 있어.",
  },
} as const;
