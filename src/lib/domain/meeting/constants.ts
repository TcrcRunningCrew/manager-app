// 운동 종류 / 장소 코드표. DB(meeting.activation, meeting.location)에는 숫자 코드로 저장된다.
// 폼 / 목록 / 알림 / 대시보드 / 엑셀이 모두 이 표를 쓴다.
export type CodeOption = { value: string; label: string };

export const ACTIVITY_OPTIONS: CodeOption[] = [
  { value: "1", label: "러닝" },
  { value: "2", label: "등산" },
  { value: "3", label: "자전거" },
  { value: "4", label: "기타" },
];

export const LOCATION_OPTIONS: CodeOption[] = [
  { value: "1", label: "태평_탄천" },
  { value: "2", label: "서현_황새울공원" },
  { value: "3", label: "야탑_탄천종합운동장" },
  { value: "4", label: "모란_성남종합운동장" },
  { value: "5", label: "위례" },
  { value: "6", label: "정자" },
  { value: "7", label: "판교" },
  { value: "8", label: "그 외" },
];

export const FOUNDER_OPTIONS: CodeOption[] = [
  { value: "false", label: "모임 개설자 X" },
  { value: "true", label: "모임 개설자 O" },
];

const toMap = (options: CodeOption[]): Record<string, string> =>
  Object.fromEntries(options.map((o) => [o.value, o.label]));

export const ACTIVITY_MAP = toMap(ACTIVITY_OPTIONS);
export const LOCATION_MAP = toMap(LOCATION_OPTIONS);
export const ALLOWED_ACTIVATION = new Set(ACTIVITY_OPTIONS.map((o) => o.value));
export const ALLOWED_LOCATION = new Set(LOCATION_OPTIONS.map((o) => o.value));

export const activityLabel = (code: string | number | null | undefined): string =>
  ACTIVITY_MAP[String(code ?? "")] ?? "기타";

/** 저장된 라벨의 밑줄은 화면에서 읽기 좋게 띄어 쓴다. */
export const locationLabel = (code: string | number | null | undefined): string =>
  (LOCATION_MAP[String(code ?? "")] ?? "그 외").replace(/_/g, " ");

/** 같은 날 · 운동 · 장소로 이미 출석했을 때. 모바일 API 가 이 문구로 409 를 구분한다. */
export const ALREADY_CHECKED_IN = "이미 출석했어요.";
