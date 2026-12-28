import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// 우리 글자 크기 토큰(text-tcrc-body 등)을 알려 주지 않으면 색상 클래스와 겹친다고 보고 지워 버린다.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ "text-tcrc": ["hero", "title1", "title2", "title3", "body", "caption", "label"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const countFormat = new Intl.NumberFormat("ko-KR");

/** 1234 → "1,234" */
export function formatCount(value: number): string {
  return countFormat.format(value);
}
