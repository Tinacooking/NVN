/**
 * BirthForm → BirthInfo 
 *
 * ：`BirthFormState → BirthInfo` ——
 * `lib/ziwei/share.ts`  `formToBirthInfo()`，「Giờ Tý」：
 * Thái Dương 23:00–23:59 ****。：
 *   · `lib/ziwei/types.ts`  `BirthInfo.year` 「Giờ Tý」；
 *   · `README.md` ：「23:00–23:59 （Giờ Tý）、 0」；
 *   · `scripts/regression/iztro-time-index-boundary.test.ts` 。
 *
 *  `components/BirthForm.tsx`  `handleSubmit`  BirthInfo，
 * `year/month/day` ，。：
 *   · `/chart`（`BirthForm.onSubmit` → `generateChart`）「」；
 *   · `/heming`（`formToBirthInfo` → `generateChart`）「」。
 * ，（、、）。
 *
 * ：
 *   1. BirthForm  `formToBirthInfo`， BirthInfo；
 *   2. BirthForm  `formToTrueSolarTime`（Thái Dương）；
 *   3. `formToBirthInfo` Giờ Tý / Giờ Tý，。
 *
 *  1、2 （ .tsx， DOM ），
 *  `famous-hour-consistency.test.ts` 。
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { formToBirthInfo } from '../../lib/ziwei/share';
import type { BirthFormState } from '../../components/BirthForm';

const src = readFileSync(new URL('../../components/BirthForm.tsx', import.meta.url), 'utf8');

// ── 1) ：BirthForm  share.ts ──────────────
assert.match(
  src,
  /import\s*\{[^}]*\bformToBirthInfo\b[^}]*\}\s*from\s*'@\/lib\/ziwei\/share'/,
  'BirthForm 必须从 @/lib/ziwei/share 引入 formToBirthInfo，不能自己拼 BirthInfo',
);

assert.equal(
  /onSubmit\(\s*\{/.test(src),
  false,
  'BirthForm 的 onSubmit 不应收到手拼的对象字面量——晚Giờ Tý换日会因此被绕过，请改走 formToBirthInfo',
);

// ── 2) Thái Dương ─────────────────────────────────
assert.match(
  src,
  /import\s*\{[^}]*\bformToTrueSolarTime\b[^}]*\}\s*from\s*'@\/lib\/ziwei\/share'/,
  'BirthForm 必须复用 share.ts 的 formToTrueSolarTime，预览与提交共用完整修正',
);

// ── 3) formToBirthInfo  ───────────────────────────────
function formAt(
  year: string,
  month: string,
  day: string,
  clockHour: string,
  clockMinute = '30',
  overrides: Partial<BirthFormState> = {},
): BirthFormState {
  return {
    name: '',
    year,
    month,
    day,
    clockHour,
    clockMinute,
    unknownTime: false,
    province: '',
    city: '',
    longitude: 120, utcOffsetMinutes: 420,
    gender: 'male',
    ...overrides,
  };
}

const pick = (b: ReturnType<typeof formToBirthInfo>) => ({
  year: b.year,
  month: b.month,
  day: b.day,
  hour: b.hour,
});

// Giờ Tý：、 0
assert.deepEqual(
  pick(formToBirthInfo(formAt('2000', '1', '31', '23'))),
  { year: 2000, month: 2, day: 1, hour: 0 },
  '1/31 23:30 晚Giờ Tý应排到 2/1、时辰支 0',
);
assert.deepEqual(
  pick(formToBirthInfo(formAt('2000', '12', '31', '23'))),
  { year: 2001, month: 1, day: 1, hour: 0 },
  '跨年：12/31 23:30 应排到次年 1/1',
);
assert.deepEqual(
  pick(formToBirthInfo(formAt('2000', '2', '28', '23'))),
  { year: 2000, month: 2, day: 29, hour: 0 },
  '闰年：2/28 23:30 应排到 2/29',
);
assert.deepEqual(
  pick(formToBirthInfo(formAt('2001', '2', '28', '23'))),
  { year: 2001, month: 3, day: 1, hour: 0 },
  '平年：2/28 23:30 应排到 3/1',
);
assert.deepEqual(
  pick(formToBirthInfo(formAt('2000', '1', '31', '23', '0'))),
  { year: 2000, month: 2, day: 1, hour: 0 },
  '未填出生地不校正，23:00 整点即进入晚Giờ Tý',
);

// Giờ Tý 22:xx：
assert.deepEqual(
  pick(formToBirthInfo(formAt('2000', '1', '31', '0'))),
  { year: 2000, month: 1, day: 31, hour: 0 },
  '00:30 早Giờ Tý留在本日、时辰支同为 0',
);
assert.deepEqual(
  pick(formToBirthInfo(formAt('2000', '1', '31', '22', '59'))),
  { year: 2000, month: 1, day: 31, hour: 11 },
  '22:59 是Giờ Hợi，不应换日',
);

// ：、 0
assert.deepEqual(
  pick(formToBirthInfo(formAt('2000', '1', '31', '23', '30', { unknownTime: true }))),
  { year: 2000, month: 1, day: 31, hour: 0 },
  '时辰不详时不应按晚Giờ Tý换日',
);

console.log('✅ BirthForm→BirthInfo 转换一致性：单一实现 + 晚Giờ Tý边界（跨月/跨年）均正确');
