import assert from 'node:assert/strict';
import {isCalendarDate,isOffsetDateTime}from './calendarTime.js';
for(const d of ['2027-02-30','2026-02-29','1900-02-29','2026-04-31','0000-01-01'])assert.equal(isCalendarDate(d),false,d);
for(const d of ['2028-02-29','2000-02-29','2026-10-26'])assert.equal(isCalendarDate(d),true,d);
assert.equal(isOffsetDateTime('2027-02-30T08:00:00+08:00'),false);assert.equal(isOffsetDateTime('2026-10-26T24:00:00+08:00'),false);assert.equal(isOffsetDateTime('2026-10-26T08:00:00'),false);assert.equal(isOffsetDateTime('2026-10-26T08:00:00.123+08:00'),true);assert.equal(isOffsetDateTime('2026-10-26T00:00:00Z'),true);
console.log('calendar/time: leap year, invalid day, midnight normalization and explicit offset checks passed');
