/**
 * （ issue #26）
 *
 * FAMOUS_PERSONS  `hour` ** 0–11**（0= … 11=），
 *  0–23 。（11  7 ：
 * hour 5 「Giờ Ngọ」Giờ Tỵ、3 「Giờ Dần」Giờ Mão、4 「Giờ Mão」Giờ Thìn）。
 *
 * ：
 *   1.  hour  0–11；
 *   2. 「X」，。
 *
 *  import —— famous.ts  `server-only`，
 *  node ，。
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const BRANCH_NAMES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const src = readFileSync(new URL('../../lib/ziwei/famous.ts', import.meta.url), 'utf8');

const rows = [...src.matchAll(/hour:\s*(\d+),?[ \t]*(?:\/\/[ \t]*(.*))?/g)];
assert.ok(rows.length > 0, 'famous.ts 里没解析到任何 hour 字段，正则或文件结构变了');

let annotated = 0;
for (const [, raw, comment] of rows) {
  const hour = Number(raw);
  assert.ok(
    Number.isInteger(hour) && hour >= 0 && hour <= 11,
    `hour 必须是 0–11 的时辰地支索引，实际 ${raw}`,
  );
  if (!comment) continue;
  const named = BRANCH_NAMES.find((b) => comment.includes(`${b}时`));
  if (!named) continue;
  annotated++;
  assert.equal(
    named,
    BRANCH_NAMES[hour],
    `hour: ${hour} 的注释写着「${named}时」，但索引 ${hour} 实际是「${BRANCH_NAMES[hour]}时」`,
  );
}

console.log(`✅ 样本时辰一致性：${rows.length} 条样本 hour 均在 0–11，其中 ${annotated} 条带时辰注释且与索引一致`);
