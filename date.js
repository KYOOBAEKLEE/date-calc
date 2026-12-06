// 날짜·D-day·영업일 계산 — 확인일 2026-12-06
// 공휴일: 관공서의 공휴일에 관한 규정(대통령령 제36290호, 2026-04-30 개정) — 노동절(2026-05-01 시행)·제헌절(2026-05-11 시행) 추가.
// 2027: 우주항공청 2027년도 월력요항(2026-06-29 발표). 2026: 한국천문연구원 월력 + 개정 규정(노동절 5/1, 제헌절 7/17), 지방선거 6/3.
// 임시공휴일은 지정될 때 추가한다. 목록 밖 연도는 주말만 뺀다(화면에 경고).
var HOLIDAYS = {
  '2026-01-01':'신정','2026-02-16':'설날 연휴','2026-02-17':'설날','2026-02-18':'설날 연휴','2026-03-01':'3·1절','2026-03-02':'대체공휴일(3·1절)',
  '2026-05-01':'노동절','2026-05-05':'어린이날','2026-05-24':'부처님오신날','2026-05-25':'대체공휴일(부처님오신날)','2026-06-03':'전국동시지방선거',
  '2026-06-06':'현충일','2026-07-17':'제헌절','2026-08-15':'광복절','2026-08-17':'대체공휴일(광복절)','2026-09-24':'추석 연휴','2026-09-25':'추석',
  '2026-09-26':'추석 연휴','2026-10-03':'개천절','2026-10-05':'대체공휴일(개천절)','2026-10-09':'한글날','2026-12-25':'기독탄신일',
  '2027-01-01':'신정','2027-02-06':'설날 연휴','2027-02-07':'설날','2027-02-08':'설날 연휴','2027-02-09':'대체공휴일(설날)','2027-03-01':'3·1절',
  '2027-05-01':'노동절','2027-05-03':'대체공휴일(노동절)','2027-05-05':'어린이날','2027-05-13':'부처님오신날','2027-06-06':'현충일',
  '2027-07-17':'제헌절','2027-07-19':'대체공휴일(제헌절)','2027-08-15':'광복절','2027-08-16':'대체공휴일(광복절)','2027-09-14':'추석 연휴',
  '2027-09-15':'추석','2027-09-16':'추석 연휴','2027-10-03':'개천절','2027-10-04':'대체공휴일(개천절)','2027-10-09':'한글날',
  '2027-10-11':'대체공휴일(한글날)','2027-12-25':'기독탄신일','2027-12-27':'대체공휴일(기독탄신일)'
};
var DATA_YEARS = [2026, 2027], DAY = 864e5;
function parse(s) { var a = s.split('-').map(Number); return Date.UTC(a[0], a[1] - 1, a[2]); }
function fmt(t) { return new Date(t).toISOString().slice(0, 10); }
function isOff(t) { var w = new Date(t).getUTCDay(); return w === 0 || w === 6 || fmt(t) in HOLIDAYS; }
function covered(a, b) { // 두 날짜 사이 연도가 모두 공휴일 데이터 범위 안인가
  var y1 = new Date(Math.min(a, b)).getUTCFullYear(), y2 = new Date(Math.max(a, b)).getUTCFullYear();
  return y1 >= DATA_YEARS[0] && y2 <= DATA_YEARS[DATA_YEARS.length - 1];
}
// 두 날짜 차이. includeStart면 첫날을 1일로 센다(사귄 날, 입대일 등)
function diff(from, to, includeStart) {
  var d = (parse(to) - parse(from)) / DAY;
  return d + (includeStart ? (d >= 0 ? 1 : -1) : 0);
}
// 시작일에서 n일 뒤. includeStart면 시작일이 1일째 → 100일 = 시작일 + 99
function addDays(from, n, includeStart) { return fmt(parse(from) + (n - (includeStart && n > 0 ? 1 : 0)) * DAY); }
// 기간(양 끝 포함) 안의 영업일·휴일 목록
function businessDays(from, to) {
  var a = parse(from), b = parse(to), n = 0, hol = [];
  if (b < a) return null;
  for (var t = a; t <= b; t += DAY) {
    if (!isOff(t)) n++; else if (fmt(t) in HOLIDAYS) hol.push(fmt(t) + ' ' + HOLIDAYS[fmt(t)]);
  }
  return { days: n, total: (b - a) / DAY + 1, holidays: hol, covered: covered(a, b) };
}
// 시작일 다음 날부터 세어 n번째 영업일
function addBusinessDays(from, n) {
  var t = parse(from), k = 0;
  while (k < n) { t += DAY; if (!isOff(t)) k++; }
  return { date: fmt(t), covered: covered(parse(from), t) };
}
if (typeof module !== 'undefined') module.exports = { diff: diff, addDays: addDays, businessDays: businessDays, addBusinessDays: addBusinessDays, HOLIDAYS: HOLIDAYS };

// 검증: node date.js
if (typeof require !== 'undefined' && require.main === module) {
  var A = require('assert');
  // 우주항공청 2027 월력요항: 주5일제 휴일 119일(토 52 + 실질 공휴일 72 − 토요일 겹침 5)
  var off = 0; for (var t = parse('2027-01-01'); t <= parse('2027-12-31'); t += DAY) if (isOff(t)) off++;
  A.strictEqual(off, 119);
  A.strictEqual(Object.keys(HOLIDAYS).filter(function (d) { return d.slice(0, 4) === '2027'; }).length, 24); // 월력요항: 관공서 공휴일 76일 = 일요일 52 + 24
  // 2026: 기존 월력요항 휴일 118일 + 노동절(금)·제헌절(금) = 120일
  off = 0; for (t = parse('2026-01-01'); t <= parse('2026-12-31'); t += DAY) if (isOff(t)) off++;
  A.strictEqual(off, 120);
  // 날짜 차이·D-day
  A.strictEqual(diff('2026-12-06', '2027-01-01'), 26);
  A.strictEqual(diff('2026-12-06', '2026-12-06', true), 1);
  A.strictEqual(diff('2027-01-01', '2026-12-31'), -1);
  // 100일 기념일: 첫날 1일째 → 2026-01-01 + 99 = 4월 10일
  A.strictEqual(addDays('2026-01-01', 100, true), '2026-04-10');
  A.strictEqual(addDays('2026-01-01', 100, false), '2026-04-11');
  A.strictEqual(addDays('2028-02-28', 1, false), '2028-02-29'); // 윤년
  // 영업일: 2027년 2월 평일 20일 − 설 연휴 월(8)·대체 화(9) = 18
  var r = businessDays('2027-02-01', '2027-02-28'); A.strictEqual(r.days, 18); A.strictEqual(r.total, 28); A.ok(r.covered);
  A.strictEqual(businessDays('2027-07-01', '2027-07-31').days, 21); // 22 평일 − 제헌절 대체 7/19
  A.strictEqual(businessDays('2027-01-02', '2027-01-01'), null);
  // n영업일 뒤: 2027-02-05(금) + 1 → 2/10(수), 2027-04-30(금) + 1 → 5/4(화)
  A.strictEqual(addBusinessDays('2027-02-05', 1).date, '2027-02-10');
  A.strictEqual(addBusinessDays('2027-04-30', 1).date, '2027-05-04');
  A.strictEqual(addBusinessDays('2027-12-30', 3).covered, false); // 2028은 데이터 밖
  console.log('ok 날짜·영업일 검증 통과');
}
