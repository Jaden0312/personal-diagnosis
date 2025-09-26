import React, { useState } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Minus,
  ArrowRight,
  Award,
  Info,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

/**
 * 회원 채널 퍼널 진단 페이지 (Mock)
 * - 종합 진단: 총점 100점 만점 + 원형 게이지
 * - 피벗 테이블: 세로 = 이번 주/저번 주, 가로 = 9개 고정 지표
 * - 지표별 진단: Normal/Bad/Worst일 때 사용자 제공 문제/해결책 문구 적용
 * - 해결책은 버튼 클릭 시에만 펼침
 * - 최근 4주 추세: 단일 지표를 라디오로 선택하여 그래프로 표시 + 한 줄 요약
 */

// ------------------------------
// 타입 정의
// ------------------------------
export type MetricKey =
  | "pullingCTR" // 풀링콘텐츠 클릭률 (%)
  | "pullingWatchTime" // 풀링콘텐츠 시청지속시간 (분)
  | "subConversion" // 구독 전환율 (%)
  | "pageTraffic" // 페이지 유입 (건)
  | "searchTraffic" // 검색 유입 (건)
  | "keyCTR" // 키콘텐츠 클릭률 (%)
  | "keyWatchTime" // 키콘텐츠 시청지속시간 (분)
  | "keyBridgeRate" // 키콘텐츠 연계율 (%)
  | "linkCTR"; // 링크 클릭률 (%)

export type WeeklyMetric = {
  week: string; // ISO week or label
  values: Record<MetricKey, number>;
};

// ------------------------------
// 목업 데이터 (실운영 시 API 교체)
// ------------------------------

// 최근 업로드 영상 (목업)
type SimpleGrade = "Great" | "Good" | "Normal" | "Bad";

type RecentVideo = {
  id: string;
  title: string;
  views: number;
  publishedAt: string; // YYYY-MM-DD
  duration: string; // mm:ss
  keywordGrade: SimpleGrade; // 기여도
  performanceGrade: SimpleGrade; // 성과도
};

const RECENT_VIDEOS: RecentVideo[] = [
  { id: "v1", title: "2025년에 아무리 해도 5000만원 만드는 어렵지만 가능한 방법", views: 55234, publishedAt: "2023-10-07", duration: "08:22", keywordGrade: "Great", performanceGrade: "Bad" },
  { id: "v2", title: "인간관계 정리하려는 일이 진실", views: 50123, publishedAt: "2023-10-07", duration: "09:15", keywordGrade: "Great", performanceGrade: "Bad" },
  { id: "v3", title: "성공한 427명을 만나고 깨달은 단 한가지", views: 48777, publishedAt: "2023-10-07", duration: "09:16", keywordGrade: "Good", performanceGrade: "Normal" },
  { id: "v4", title: "(2025년) 제로베이스에서 월 5000만원 만드는 방법", views: 46666, publishedAt: "2023-10-07", duration: "08:20", keywordGrade: "Great", performanceGrade: "Bad" },
  { id: "v5", title: "대부분이 모르는 월 5000만원의 진실", views: 43210, publishedAt: "2023-10-07", duration: "07:58", keywordGrade: "Good", performanceGrade: "Bad" },
  { id: "v6", title: "직장인도 가능한 부수입 프로젝트 시작법", views: 39800, publishedAt: "2023-10-05", duration: "10:02", keywordGrade: "Normal", performanceGrade: "Normal" },
];

const MOCK_THIS_WEEK: WeeklyMetric = {
  week: "2025-W39",
  values: {
    pullingCTR: 8.6,
    pullingWatchTime: 3.8,
    subConversion: 0.7,
    pageTraffic: 5400,
    searchTraffic: 3200,
    keyCTR: 6.3,
    keyWatchTime: 4.2,
    keyBridgeRate: 17.5,
    linkCTR: 2.9,
  },
};

const MOCK_LAST_WEEK: WeeklyMetric = {
  week: "2025-W38",
  values: {
    pullingCTR: 7.1,
    pullingWatchTime: 3.3,
    subConversion: 0.6,
    pageTraffic: 5100,
    searchTraffic: 3000,
    keyCTR: 5.9,
    keyWatchTime: 3.9,
    keyBridgeRate: 16.3,
    linkCTR: 2.4,
  },
};

const MOCK_PAST_4_WEEKS: WeeklyMetric[] = [
  // 지표별 패턴을 달리해 그래프 유사도 완화
  // - pullingCTR: 완만한 상승
  // - pullingWatchTime: U자 형태(하락→상승)
  // - subConversion: 변동성 높음(상↘↗)
  // - pageTraffic: 꾸준한 강한 상승
  // - searchTraffic: 하락 후 회복
  // - keyCTR: 정체 후 소폭 상승
  // - keyWatchTime: 완만한 상승
  // - keyBridgeRate: 상하 변동(진폭 축소)
  // - linkCTR: 급격한 개선
  {
    week: "W36",
    values: {
      pullingCTR: 6.2,
      pullingWatchTime: 3.6,
      subConversion: 0.72,
      pageTraffic: 4300,
      searchTraffic: 3400,
      keyCTR: 5.8,
      keyWatchTime: 3.6,
      keyBridgeRate: 18.2,
      linkCTR: 1.6,
    },
  },
  {
    week: "W37",
    values: {
      pullingCTR: 7.0,
      pullingWatchTime: 3.2,
      subConversion: 0.48,
      pageTraffic: 4700,
      searchTraffic: 3100,
      keyCTR: 5.9,
      keyWatchTime: 3.8,
      keyBridgeRate: 16.9,
      linkCTR: 1.9,
    },
  },
  {
    week: "W38",
    values: {
      pullingCTR: 7.8,
      pullingWatchTime: 3.1,
      subConversion: 0.63,
      pageTraffic: 5050,
      searchTraffic: 2950,
      keyCTR: 6.0,
      keyWatchTime: 4.0,
      keyBridgeRate: 17.4,
      linkCTR: 2.3,
    },
  },
  {
    week: "W39",
    values: {
      pullingCTR: 8.6,
      pullingWatchTime: 3.8,
      subConversion: 0.70,
      pageTraffic: 5400,
      searchTraffic: 3200,
      keyCTR: 6.3,
      keyWatchTime: 4.2,
      keyBridgeRate: 17.5,
      linkCTR: 2.9,
    },
  },
];

// ------------------------------
// 지표 메타 & 기준선
// ------------------------------
const METRIC_META: Record<
  MetricKey,
  { label: string; unit: "%" | "m" | "n"; tooltip: string; goal: number; warn?: number }
> = {
  pullingCTR: {
    label: "풀링콘텐츠 클릭률",
    unit: "%",
    tooltip: "업로드 후 24시간 클릭률(풀링)",
    goal: 10,
    warn: 5,
  },
  pullingWatchTime: {
    label: "풀링콘텐츠 시청지속시간",
    unit: "m",
    tooltip: "풀링콘텐츠 평균 시청시간(분)",
    goal: 4,
  },
  subConversion: {
    label: "구독 전환율",
    unit: "%",
    tooltip: "영상 → 구독 전환율",
    goal: 0.5,
  },
  pageTraffic: {
    label: "페이지 유입",
    unit: "n",
    tooltip: "랜딩페이지 세션/방문수",
    goal: 6000,
  },
  searchTraffic: {
    label: "검색 유입",
    unit: "n",
    tooltip: "탐색/검색을 통한 유입",
    goal: 3500,
  },
  keyCTR: {
    label: "키콘텐츠 클릭률",
    unit: "%",
    tooltip: "키콘텐츠 썸네일/제목 클릭률",
    goal: 10,
  },
  keyWatchTime: {
    label: "키콘텐츠 시청지속시간",
    unit: "m",
    tooltip: "키콘텐츠 평균 시청시간(분)",
    goal: 4.5,
  },
  keyBridgeRate: {
    label: "키콘텐츠 연계율",
    unit: "%",
    tooltip: "풀링→키콘텐츠 전환 비율",
    goal: 20,
  },
  linkCTR: {
    label: "링크 클릭률",
    unit: "%",
    tooltip: "랜딩/구매 링크 클릭률",
    goal: 3,
  },
};

// ------------------------------
// 사용자 제공 문제/해결책 문구 (Normal/Bad/Worst일 때 사용)
// ------------------------------
const PROBLEM_TEXTS: Partial<Record<MetricKey, string[]>> = {
  pullingCTR: [
    "추천/홈 화면에서 시청자들이 영상을 잘 선택하지 않고 있어요. 첫 화면에서 ‘왜 지금 봐야 하는지’가 한눈에 보이지 않을 수 있습니다.",
    "노출 대비 클릭이 낮습니다. 제목 앞부분에 핵심 키워드가 없는 지 확인해 보세요.",
  ],
  pullingWatchTime: [
    "풀링콘텐츠 시청 지속 시간이 짧아요. 시작 30초에 핵심 이득/증거가 빨리 나오지 않으면 초반 이탈이 생깁니다.",
    "풀링콘텐츠 시청 지속 시간이 짧아요. 임팩트가 중반에 몰려 있으면 초반(8→9→10) 상승 구간의 힘이 약합니다.",
  ],
  subConversion: [
    "영상을 본 사람 중 구독으로 이어진 비율이 낮아요. 시작 30초 안에 ‘왜 이 채널을 구독해야 하는지’가 바로 느껴지지 않을 수 있습니다.",
    "구독전환율이 낮습니다. 채널 홈과 재생목록 정리가 약하면 새로 들어온 사람이 어떤 순서로 보면 좋은지 한눈에 안 보입니다.",
    "구독전환이 약합니다. 시리즈 연결감이 약해 ‘다음 화가 기대되는’ 느낌이 부족하면 구독전환이 잘 안 이루어질 수 있습니다.",
  ],
};

const SOLUTION_TEXTS: Partial<Record<MetricKey, string[]>> = {
  pullingCTR: [
    "구독자가 좋아한 1군 주제 변주로 다시 시도해보세요.",
    "핫비디오를 참고해 제목/썸네일을 A/B 테스트하고 10%+ CTR에 도전해보세요.",
    "제목의 핵심 키워드를 앞부분에 배치해 한 화면 노출에서 읽히게 해보세요.",
  ],
  pullingWatchTime: [
    "도입부 30초에 썸네일/제목 기대치를 초과하는 핵심 증거/결론을 미리 보여주도록 구성해보세요.",
    "핵심 정보/하이라이트를 초반에 당겨 배치해보세요.",
    "의미 없는 반복은 구간당 ≤20초(총 ≤60초) 이내로 잘라내보세요.",
    "5항목 구조(1·2[최고임팩트]→3·4·5→1·2 요약)로 흐름을 단순화해보세요.",
  ],
  subConversion: [
    "영상 도입부 30초 안에 ‘왜 구독해야 하는지’(핵심 이득/결론 프리뷰)를 제시해보세요.",
    "관련 영상을 시리즈/재생목록으로 묶고, 채널 홈에 ‘입문→핵심→심화’ 흐름으로 배치해보세요.",
  ],
};

// ------------------------------
// 등급/스코어 로직
// ------------------------------
export type Grade = "Great" | "Good" | "Normal" | "Bad" | "Worst";

function gradeForMetric(key: MetricKey, value: number): Grade {
  const meta = METRIC_META[key];
  const g = meta.goal;
  const w = meta.warn ?? (meta.unit === "n" ? g * 0.6 : g * 0.5);
  // 공통 규칙: 목표 120%+ Great, 100~120 Good, 85~100 Normal, warn~85 Bad, warn 미만 Worst
  const ratio = value / g;
  if (ratio >= 1.2) return "Great";
  if (ratio >= 1.0) return "Good";
  if (ratio >= 0.85) return "Normal";
  if (value >= w) return "Bad";
  return "Worst";
}

function gradeColor(grade: Grade) {
  return (
    {
      Great: "bg-emerald-100 text-emerald-700 border-emerald-200",
      Good: "bg-green-100 text-green-700 border-green-200",
      Normal: "bg-slate-100 text-slate-700 border-slate-200",
      Bad: "bg-amber-100 text-amber-700 border-amber-200",
      Worst: "bg-red-100 text-red-700 border-red-200",
    } as const
  )[grade];
}

function deltaIcon(delta: number) {
  if (delta > 0.001) return <TrendingUp className="w-4 h-4" />;
  if (delta < -0.001) return <TrendingDown className="w-4 h-4" />;
  return <Minus className="w-4 h-4" />;
}

function formatValue(key: MetricKey, v: number) {
  const unit = METRIC_META[key].unit;
  if (unit === "%") return `${v.toFixed(1)}%`;
  if (unit === "m") return `${v.toFixed(1)}분`;
  return `${Math.round(v).toLocaleString()}건`;
}

function overallScore(week: WeeklyMetric) {
  // 지표별 0~100 스코어 합산 (동일 가중)
  const keys = Object.keys(METRIC_META) as MetricKey[];
  const sum = keys.reduce((acc, k) => {
    const v = week.values[k];
    const g = METRIC_META[k].goal;
    const w = METRIC_META[k].warn ?? (METRIC_META[k].unit === "n" ? g * 0.6 : g * 0.5);
    // 선형 스코어링: warn→0, goal→80, 1.2*goal→100 (클램프)
    let score = 0;
    if (v <= w) score = 0;
    else if (v >= 1.2 * g) score = 100;
    else if (v >= g) score = 80 + ((v - g) / (0.2 * g)) * 20;
    else score = ((v - w) / (g - w)) * 80;
    return acc + Math.max(0, Math.min(100, score));
  }, 0);
  return Math.round(sum);
}

// ------------------------------
// 공통 컴포넌트
// ------------------------------

const pillColor = (g: SimpleGrade) => (
  {
    Great: "bg-emerald-100 text-emerald-700 border-emerald-200",
    Good: "bg-green-100 text-green-700 border-green-200",
    Normal: "bg-slate-100 text-slate-700 border-slate-200",
    Bad: "bg-rose-100 text-rose-700 border-rose-200",
  } as const
)[g];

const GradePill: React.FC<{ label: string; grade: SimpleGrade }> = ({ label, grade }) => (
  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] border ${pillColor(grade)}`}>
    {label}
    <span className="font-semibold">{grade}</span>
  </span>
);

const VideoCard: React.FC<{ v: RecentVideo }> = ({ v }) => (
  <div className="rounded-xl border shadow-sm bg-white overflow-hidden">
    <div className="relative aspect-video bg-slate-200">
      {/* 썸네일 목업: 그라디언트 박스 */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-200 to-slate-300" />
      <div className="absolute bottom-1 right-1 text-[11px] px-1.5 py-0.5 rounded bg-black/80 text-white">{v.duration}</div>
    </div>
    <div className="p-3">
      <div className="text-sm font-medium leading-5 line-clamp-2 mb-1">{v.title}</div>
      <div className="text-xs text-slate-500">조회수 {v.views.toLocaleString()} · 게시일 {v.publishedAt}</div>
      <div className="flex items-center gap-2 mt-2">
        <GradePill label="기여도" grade={v.keywordGrade} />
        <GradePill label="성과도" grade={v.performanceGrade} />
      </div>
    </div>
  </div>
);

// ------------------------------
// 공통 컴포넌트
// ------------------------------
const Badge: React.FC<{ grade: Grade }> = ({ grade }) => (
  <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm border ${gradeColor(grade)}`}>
    {grade === "Great" || grade === "Good" ? (
      <CheckCircle2 className="w-4 h-4" />
    ) : grade === "Normal" ? (
      <Minus className="w-4 h-4" />
    ) : (
      <AlertTriangle className="w-4 h-4" />
    )}
    {grade}
  </span>
);

const Section: React.FC<{
  title: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, right, children }) => (
  <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-lg font-semibold">{title}</h2>
      {right}
    </div>
    {children}
  </section>
);

// 피벗 테이블 셀
const PivotCell: React.FC<{ k: MetricKey; thisV?: number; lastV?: number }> = ({ k, thisV, lastV }) => {
  const meta = METRIC_META[k];
  const v = thisV ?? lastV ?? 0;
  const grade = gradeForMetric(k, v);
  const showDiff = thisV !== undefined && lastV !== undefined;
  const diff = showDiff ? thisV! - lastV! : 0;
  const unit = meta.unit;
  const diffTxt = diff > 0
    ? `+${unit === "%" ? diff.toFixed(1) + "%" : unit === "m" ? diff.toFixed(1) + "분" : Math.round(diff).toLocaleString() + "건"}`
    : `${unit === "%" ? diff.toFixed(1) + "%" : unit === "m" ? diff.toFixed(1) + "분" : Math.round(diff).toLocaleString() + "건"}`;
  return (
    <td className="py-3 px-3 align-top">
      <div className="flex flex-col gap-1">
        <div className="text-sm font-medium">{formatValue(k, v)}</div>
        <div className="text-xs text-slate-500">
          기준 {meta.goal}
          {unit === "%" ? "%" : unit === "m" ? "분" : "건"}+
        </div>
        <div className="mt-1">
          <Badge grade={grade} />
        </div>
        {showDiff && (
          <div className="inline-flex items-center gap-1 text-xs mt-1">
            {deltaIcon(diff)}
            <span className={diff > 0 ? "text-emerald-600" : diff < 0 ? "text-rose-600" : "text-slate-500"}>{diffTxt}</span>
          </div>
        )}
      </div>
    </td>
  );
};

const TrendChip: React.FC<{ label: string; state: "up" | "down" | "flat" }> = ({ label, state }) => (
  <span
    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border ${
      state === "up"
        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
        : state === "down"
        ? "bg-rose-50 text-rose-700 border-rose-200"
        : "bg-slate-50 text-slate-600 border-slate-200"
    }`}
  >
    {state === "up" ? (
      <TrendingUp className="w-3.5 h-3.5" />
    ) : state === "down" ? (
      <TrendingDown className="w-3.5 h-3.5" />
    ) : (
      <Minus className="w-3.5 h-3.5" />
    )}
    {label}
  </span>
);

function trendState(values: number[]) {
  if (values.length < 2) return "flat" as const;
  const last = values[values.length - 1];
  const prev = values[values.length - 2];
  if (last > prev) return "up" as const;
  if (last < prev) return "down" as const;
  return "flat" as const;
}

// ------------------------------
// 메인 페이지
// ------------------------------
export default function FunnelDiagnosisPage() {
  const keys = Object.keys(METRIC_META) as MetricKey[];

  // 총점: 0~100 스케일
  const overallRaw = overallScore(MOCK_THIS_WEEK); // 0~(9지표*100)
  const maxScore = 100 * keys.length;
  const overall = Math.round((overallRaw / maxScore) * 100);
  const overallGrade: Grade = overall >= 80 ? "Good" : overall >= 60 ? "Normal" : "Bad";

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* 상단 헤더 */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">회원 채널 진단</h1>
            <p className="text-slate-600 text-sm mt-1">
              주차: {MOCK_THIS_WEEK.week} · 비교 기준: {MOCK_LAST_WEEK.week}
            </p>
          </div>
        </div>

        {/* 종합 진단 섹션 */}
        <Section title="종합 진단" right={<Badge grade={overallGrade} /> }>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* 원형 점수 게이지 */}
            <div className="p-5 rounded-2xl border bg-gradient-to-br from-slate-50 to-white flex items-center gap-5">
              <div
                className="relative w-28 h-28 shrink-0"
                aria-label="총점 원형 게이지"
                role="img"
                title={`총점 ${overall}점`}
                style={{
                  background: `conic-gradient(rgb(34 197 94) ${overall * 3.6}deg, rgb(226 232 240) ${overall * 3.6}deg)`,
                  borderRadius: "9999px",
                }}
              >
                <div className="absolute inset-2 bg-white rounded-full grid place-items-center">
                  <div className="text-xl font-extrabold">{overall}</div>
                  <div className="text-[10px] text-slate-500 -mt-1">/100</div>
                </div>
              </div>
              <div>
                <div className="text-sm text-slate-500">총점</div>
                <div className="text-slate-700">9개 지표를 동일 가중으로 환산해 100점 만점으로 표시합니다.</div>
              </div>
            </div>
            <div className="p-5 rounded-2xl border flex items-center gap-4">
              <Award className="w-10 h-10" />
              <div>
                <div className="text-sm text-slate-500">이번 주 요약</div>
                <div className="text-slate-800">풀링 CTR·지속시간 개선. 링크 CTR/구독 전환율은 기준치 근접.</div>
              </div>
            </div>
            <div className="p-5 rounded-2xl border">
              <div className="text-sm text-slate-500 mb-2">가이드</div>
              <ul className="text-sm text-slate-700 list-disc pl-5 space-y-1">
                <li>총점은 0~100, 원 형태의 게이지로 표시됩니다.</li>
                <li>Great/Good/Normal/Bad/Worst = 기준치 대비 상대 등급</li>
                <li>기준: CTR 10%+, 링크 3~5%+, 지속시간 4분/35%+, 연계율 20%+, 구독 전환율 ≥0.5%</li>
              </ul>
            </div>
          </div>
        </Section>

        {/* 최근 업로드 영상 목록 */}
        <Section title="최근 업로드 영상">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-slate-600">내 채널 풀링 콘텐츠 최근 목록</p>
            <select className="text-sm border rounded-lg px-2 py-1 bg-white">
              <option>성과도 순</option>
              <option>조회수 순</option>
              <option>최신순</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <div className="flex gap-4 snap-x snap-mandatory">
              {RECENT_VIDEOS.map((rv) => (
                <div key={rv.id} className="w-72 shrink-0 snap-start">
                  <VideoCard v={rv} />
                </div>
              ))}
            </div>
          </div>
        </Section>

        {/* 피벗 테이블: 세로 = 주차, 가로 = 지표 */}
        <Section title="이번 주 vs 저번 주 (피벗)">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b">
                  <th className="py-2 px-3 w-36">주차</th>
                  {keys.map((k) => (
                    <th key={k} className="py-2 px-3 whitespace-nowrap">
                      {METRIC_META[k].label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="py-3 px-3 font-medium">이번 주 ({MOCK_THIS_WEEK.week})</td>
                  {keys.map((k) => (
                    <PivotCell key={k} k={k} thisV={MOCK_THIS_WEEK.values[k]} lastV={MOCK_LAST_WEEK.values[k]} />
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-3 text-slate-700">저번 주 ({MOCK_LAST_WEEK.week})</td>
                  {keys.map((k) => (
                    <PivotCell key={k} k={k} lastV={MOCK_LAST_WEEK.values[k]} />
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </Section>

        {/* 지표별 진단 코멘트 (해결책 접기/펼치기) */}
        <Section title="지표별 진단 결과">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {keys.map((k) => (
              <MetricComment key={k} k={k} v={MOCK_THIS_WEEK.values[k]} />
            ))}
          </div>
        </Section>

        {/* 4주 비교 섹션 (그래프 + 요약) */}
        <Section title="최근 4주 추세 비교">
          {/* 지표 선택 체크박스 */}
          <MetricTrendChart />
        </Section>

        {/* 하단 액션 바 */}
        <div className="flex flex-wrap items-center gap-3 justify-end">
          <button className="px-4 py-2 rounded-xl border bg-white hover:bg-slate-50">돌아가기</button>
          <button className="px-4 py-2 rounded-xl border bg-white hover:bg-slate-50">주차 변경</button>
          <button className="px-4 py-2 rounded-xl bg-black text-white flex items-center gap-2">
            개선 액션 추천 받기 <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ------------------------------
// 지표별 코멘트 카드 (해결책 토글)
// ------------------------------
const FALLBACK_SOLUTIONS: Record<MetricKey, string[]> = {
  pullingCTR: ["썸네일↔제목 메시지 일치도 보정", "카테고리 니즈형 타이틀", "탐색 유입 키워드/시리즈화"],
  pullingWatchTime: ["인트로 30초 기대치 초과(상승카드 8→9→10)", "컷 편집 간격 단축", "군더더기 서론 제거"],
  subConversion: ["구독 버튼 노출 구간 최적화", "채널 톤·시리즈 운영 일관성", "구독 유인 카피(A/B)"],
  pageTraffic: ["내부 링크/CTA 다중 배치", "SNS/블로그 앵커 콘텐츠로 유입 확장", "이벤트/리드마그넷 제공"],
  searchTraffic: ["제목의 키워드 전방 배치", "설명/태그에 핵심 키워드 보강", "검색 의도 맞춘 Q&A형 영상"],
  keyCTR: ["키콘텐츠 썸네일 대비/피사체 강조", "제목의 베네핏 선명화", "시리즈 넘버링/브랜드 톤 통일"],
  keyWatchTime: ["섹션 프리뷰(Tease)로 후반부 당김", "B-roll/자막 밀도 강화", "중간 훅 재배치"],
  keyBridgeRate: ["풀링→키 CTA 명확화", "엔드스크린 2옵션 제한", "연결 영상 썸네일/제목 톤 통일"],
  linkCTR: ["증거자료·휘발성 정보 제시", "고정 댓글·상단 설명·화면 링크 3중 배치", "부가 혜택(선착순/마감) 명확화"],
};

const MetricComment: React.FC<{ k: MetricKey; v: number }> = ({ k, v }) => {
  const [open, setOpen] = useState(false);
  const grade = gradeForMetric(k, v);
  const meta = METRIC_META[k];
  const title = meta.label;

  // 보통 이하일 때 사용자 제공 문제 문구 우선
  const isProblem = grade === "Normal" || grade === "Bad" || grade === "Worst";
  const problemMessages = isProblem && PROBLEM_TEXTS[k] ? PROBLEM_TEXTS[k]! : undefined;
  const solutionMessages = isProblem && SOLUTION_TEXTS[k] ? SOLUTION_TEXTS[k]! : FALLBACK_SOLUTIONS[k];

  const defaultCommentMap: Record<Grade, string> = {
    Great: "상당히 잘하고 있어요. 현재 전략을 유지하되, 실험 폭을 넓혀 상단 한계치를 탐색하세요.",
    Good: "좋습니다. 소폭의 A/B 테스트로 목표 상단(120%) 돌파를 노려보세요.",
    Normal: "보통 수준입니다. 인트로/썸네일/제목 보강으로 상향 여지가 있습니다.",
    Bad: "기준선에 못 미칩니다. 핵심 원인을 파악하고 단기 개선 액션을 즉시 실행하세요.",
    Worst: "긴급 개선이 필요합니다. 베스트 케이스 역추적 및 템플릿 교체를 권장합니다.",
  };

  return (
    <div className="p-4 rounded-xl border bg-white shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div className="font-medium">{title}</div>
        <Badge grade={grade} />
      </div>

      {/* 문제 시 문구 */}
      {isProblem && problemMessages ? (
        <ul className="text-sm text-slate-700 list-disc pl-5 mb-3 space-y-1">
          {problemMessages.map((m, i) => (
            <li key={i}>{m}</li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-slate-600 mb-3">{defaultCommentMap[grade]}</p>
      )}

      {/* 해결책 토글 */}
      <button
        className="inline-flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg border bg-white hover:bg-slate-50"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        {open ? (
          <>
            <ChevronUp className="w-4 h-4" />해결책 닫기
          </>
        ) : (
          <>
            <ChevronDown className="w-4 h-4" />해결책 보기
          </>
        )}
      </button>
      {open && (
        <div className="mt-3 flex flex-wrap gap-2">
          {solutionMessages.map((t, i) => (
            <span key={i} className="text-xs px-2.5 py-1 rounded-full border bg-slate-50 text-slate-700">
              {t}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

// 회원 콘관시 표 안에 넣을 버튼 스니펫
export const DiagnoseButton: React.FC<{ onClick?: () => void }> = ({ onClick }) => (
  <button onClick={onClick} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border bg-white hover:bg-slate-50 text-sm">
    회원 채널 진단 <span className="text-slate-400">(퍼널 진단 하기)</span>
    <ArrowRight className="w-4 h-4" />
  </button>
);

// ------------------------------
// 내장 간단 테스트 (콘솔)
// - 기존 테스트는 유지하고, 사용자 문구 적용 관련 테스트 추가
// ------------------------------
function runDevTests() {
  try {
    // 1) 등급 경계 테스트
    console.assert(gradeForMetric("pullingCTR", 12) === "Great" || gradeForMetric("pullingCTR", 12) === "Good", "CTR 12%는 최소 Good 이상이어야 합니다");
    console.assert(gradeForMetric("pullingCTR", 10) === "Good", "CTR 10%는 Good이어야 합니다");
    console.assert(gradeForMetric("pullingCTR", 8.6) !== "Worst", "CTR 8.6%는 최악이 아니어야 합니다");

    // 2) 포맷터 테스트
    console.assert(formatValue("pullingWatchTime", 3.5) === "3.5분", "시청시간 포맷 실패");
    console.assert(formatValue("pageTraffic", 1234) === "1,234건", "건수 포맷 실패");

    // 3) 총점 범위 테스트 (0~100)
    const score = Math.round((overallScore(MOCK_THIS_WEEK) / (100 * (Object.keys(METRIC_META) as MetricKey[]).length)) * 100);
    console.assert(score >= 0 && score <= 100, "총점은 0~100 사이여야 합니다");

    // 4) 추세 상태 테스트
    console.assert(trendState([1, 2]) === "up", "trend up 실패");
    console.assert(trendState([2, 1]) === "down", "trend down 실패");
    console.assert(trendState([2, 2]) === "flat", "trend flat 실패");

    // 5) 사용자 문제/해결책 문구 적용 테스트 (보통 이하 경로)
    const gradeWorstCTR = gradeForMetric("pullingCTR", 4); // goal 10, warn 5 -> 4는 Worst
    console.assert(gradeWorstCTR === "Worst", "CTR 4%는 Worst이어야 합니다");
    console.assert(Array.isArray(PROBLEM_TEXTS.pullingCTR) && PROBLEM_TEXTS.pullingCTR!.length > 0, "CTR 문제 문구가 존재해야 합니다");

    const gradeBadWT = gradeForMetric("pullingWatchTime", 2.5); // goal 4 -> Bad
    console.assert(gradeBadWT === "Bad" || gradeBadWT === "Worst", "시청지속시간 2.5분은 Bad 이하이어야 합니다");
    console.assert(Array.isArray(SOLUTION_TEXTS.pullingWatchTime) && SOLUTION_TEXTS.pullingWatchTime!.length >= 3, "시청지속시간 해결책 최소 3개 이상");

    const gradeBadSub = gradeForMetric("subConversion", 0.3); // goal 0.5 -> Bad
    console.assert(gradeBadSub === "Bad" || gradeBadSub === "Worst", "구독 전환율 0.3%는 Bad 이하이어야 합니다");
    console.assert(Array.isArray(SOLUTION_TEXTS.subConversion) && SOLUTION_TEXTS.subConversion!.length >= 2, "구독 전환율 해결책 최소 2개 이상");
  } catch (e) {
    console.warn("[DevTests] 경고:", e);
  }
}

runDevTests();

// ------------------------------
// 최근 4주 추세: 멀티라인 차트 + 요약 카드
// ------------------------------
const DEFAULT_SELECTED: MetricKey = "pullingCTR";

function pctChange(prevAvg: number, current: number) {
  if (!isFinite(prevAvg) || prevAvg === 0) return 0;
  return ((current - prevAvg) / prevAvg) * 100;
}

function summaryLabel(pct: number) {
  if (pct >= 5) return { text: "잘하고 있어요", color: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200" } as const;
  if (pct <= -5) return { text: "분발해요", color: "text-rose-700", bg: "bg-rose-50", border: "border-rose-200" } as const;
  return { text: "보통이에요", color: "text-slate-700", bg: "bg-slate-50", border: "border-slate-200" } as const;
}

const palette = [
  "#2563eb", // blue-600
  "#16a34a", // green-600
  "#ef4444", // red-500
  "#a855f7", // purple-500
  "#f59e0b", // amber-500
  "#06b6d4", // cyan-500
  "#dc2626", // red-600
  "#0ea5e9", // sky-500
  "#22c55e", // emerald-500
];

const MetricTrendChart: React.FC = () => {
  const keys = Object.keys(METRIC_META) as MetricKey[];
  const [selected, setSelected] = useState<MetricKey>(DEFAULT_SELECTED);

  const chartData = MOCK_PAST_4_WEEKS.map((w) => {
    const row: any = { week: w.week };
    keys.forEach((k) => (row[k] = w.values[k]));
    return row;
  });

  const onSelectMetric = (k: MetricKey) => setSelected(k);

  // 요약 데이터: 직전 3주 평균 대비 마지막 주 변화율
  const summaries = keys.map((k) => {
    const arr = MOCK_PAST_4_WEEKS.map((w) => w.values[k]);
    const prevAvg = arr.slice(0, -1).reduce((a, b) => a + b, 0) / Math.max(1, arr.length - 1);
    const current = arr[arr.length - 1];
    const pct = pctChange(prevAvg, current);
    const label = summaryLabel(pct);
    return { k, pct, label, current };
  });

  return (
    <div className="space-y-4">
      {/* 지표 라디오 선택 (단일 선택) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 mb-1">
        {keys.map((k) => (
          <label key={k} className="inline-flex items-center gap-2 text-sm px-2 py-1 rounded-lg border bg-white cursor-pointer select-none">
            <input
              type="radio"
              name="metric-select"
              className="accent-black"
              checked={selected === k}
              onChange={() => onSelectMetric(k)}
            />
            <span>{METRIC_META[k].label}</span>
          </label>
        ))}
      </div>

      {/* 현재 선택 안내 */}
      <div className="text-sm text-slate-600">현재 선택: <span className="font-medium text-slate-800">{METRIC_META[selected].label}</span> 지표 그래프</div>

      {/* 라인 차트 (단일 지표) */}
      <div className="h-72 bg-white rounded-xl border">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 12, right: 24, bottom: 8, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="week" />
            <YAxis />
            <Tooltip formatter={(v: any) => {
              const unit = METRIC_META[selected]?.unit;
              if (!unit) return v;
              if (unit === "%") return `${Number(v).toFixed(1)}%`;
              if (unit === "m") return `${Number(v).toFixed(1)}분`;
              return `${Math.round(Number(v)).toLocaleString()}건`;
            }} labelFormatter={() => METRIC_META[selected].label} />
            <Legend />
            <Line type="monotone" dataKey={selected} name={METRIC_META[selected].label} stroke={palette[0]} strokeWidth={2} dot={{ r: 2 }} activeDot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* 한 줄 요약 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {summaries.map(({ k, pct, label }) => (
          <div key={k} className={`flex items-center justify-between p-3 rounded-xl border ${label.bg} ${label.border}`}>
            <div className="text-sm font-medium">{METRIC_META[k].label}</div>
            <div className={`text-sm font-semibold ${label.color}`}>
              {pct > 0 ? "+" : ""}{pct.toFixed(1)}% · {label.text}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ------------------------------
// 추가 테스트 (기존 테스트 보존)
// ------------------------------
function runExtraTests() {
  try {
    // 변화율 계산
    console.assert(Math.abs(pctChange(10, 11) - 10) < 0.001, "pctChange 10% 오차");
    console.assert(Math.abs(pctChange(10, 9) + 10) < 0.001, "pctChange -10% 오차");
    // 요약 라벨 임계값
    console.assert(summaryLabel(6).text === "잘하고 있어요", "요약 라벨 상향 경계 실패");
    console.assert(summaryLabel(-6).text === "분발해요", "요약 라벨 하향 경계 실패");
    console.assert(summaryLabel(0).text === "보통이에요", "요약 라벨 보통 실패");
    // 기본 선택 지표 존재
    const __keys = Object.keys(METRIC_META) as MetricKey[];
    console.assert(__keys.includes(DEFAULT_SELECTED), "기본 선택 지표가 유효한 MetricKey여야 합니다");
  } catch (e) {
    console.warn("[ExtraTests] 경고:", e);
  }
}

runExtraTests();
