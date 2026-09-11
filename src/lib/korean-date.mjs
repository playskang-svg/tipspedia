// 한국식 날짜 표기 — 24절기와 달 이름.
// 절기는 태양 황경(Meeus 근사식, 오차 0.01° 안팎)으로 계산한다. 표를 베끼지 않는 이유는
// 절기 날짜가 해마다 하루씩 움직이기 때문이다. 경계일 몇 시간 오차는 표기 용도로 감수한다.

const TERMS = ["춘분", "청명", "곡우", "입하", "소만", "망종", "하지", "소서", "대서", "입추", "처서", "백로", "추분", "한로", "상강", "입동", "소설", "대설", "동지", "소한", "대한", "입춘", "우수", "경칩"];
export const KO_MONTHS = ["일월", "이월", "삼월", "사월", "오월", "유월", "칠월", "팔월", "구월", "시월", "십일월", "십이월"];

const rad = (d) => (d * Math.PI) / 180;
const norm = (d) => ((d % 360) + 360) % 360;

/** 태양의 겉보기 황경(도). date는 UTC 시각 기준 Date. */
export function sunLongitude(date) {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const T = (jd - 2451545) / 36525;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(rad(M)) + (0.019993 - 0.000101 * T) * Math.sin(rad(2 * M)) + 0.000289 * Math.sin(rad(3 * M));
  const omega = 125.04 - 1934.136 * T;
  return norm(L0 + C - 0.00569 - 0.00478 * Math.sin(rad(omega)));
}

/** 지금 지나고 있는 절기 이름. 춘분=0°부터 15°마다 하나. */
export function solarTerm(date) {
  return TERMS[Math.floor(sunLongitude(date) / 15) % 24];
}

/** "2026년 9월 11일" */
export function koDate(d) {
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
}
