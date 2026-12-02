import assert from 'node:assert/strict';
import { generateChart } from '../../lib/ziwei/algorithm';
import type { BirthInfo } from '../../lib/ziwei/types';

const base: BirthInfo = { year: 1925, month: 3, day: 1, hour: 6, gender: 'male' };

//  gender  RangeError，「」
for (const gender of ['typo', '', 'MALE', 'Male', '男', 'female ', 'm', null, undefined, 0, 1, {}] as never[]) {
  assert.throws(
    () => generateChart({ ...base, gender }),
    RangeError,
    `${String(gender)} should be rejected`,
  );
}

// 
const male = generateChart({ ...base, gender: 'male' });
assert.equal(male.birthInfo.gender, 'male');
assert.ok(male.yinYangGender?.includes('男'), 'male chart should be 阳男/阴男');

const female = generateChart({ ...base, gender: 'female' });
assert.equal(female.birthInfo.gender, 'female');
assert.ok(female.yinYangGender?.includes('女'), 'female chart should be 阳女/阴女');

console.log('gender validation regression passed');
