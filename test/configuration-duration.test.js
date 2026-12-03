import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ConfigurationUtils } from '../dist/configuration/utils.js';

const configurationUtils = new ConfigurationUtils({
  error: (message) => assert.fail(message),
});
const device = { accessoryID: 'test-device', accessoryName: 'Test accessory' };

function validate(accessoryType, properties, errorFields = []) {
  const config = configurationUtils.deserializeAccessoryConfig({ ...device, accessoryType, ...properties });
  assert.deepEqual(config.isValid(), [errorFields.length === 0, errorFields]);
  return config;
}

const resetTimer = (settings, errorFields) => validate('switch', {
  switch: { defaultState: 'off', hasResetTimer: true },
  resetTimer: settings,
}, errorFields).resetTimer;

const filter = (lifespan, errorFields) => validate('filtermaintenance', {
  filterMaintenance: { lifespan },
}, errorFields).filterMaintenance.lifespan;

const valve = (duration, errorFields) => validate('valve', {
  valve: { type: 'generic', duration },
}, errorFields).valve.duration;

test('fixed reset rejects fractional components, including a total above seven days', () => {
  for (const [unit, value] of Object.entries({ days: 6.5, hours: 1.5, minutes: 1.5, seconds: 1.5 })) {
    resetTimer({ duration: { days: 0, [unit]: value } }, ['resetTimer.duration.' + unit]);
  }
  resetTimer({ duration: { days: 6.5, hours: 23 } }, ['resetTimer.duration.days']);
});

test('fixed reset preserves zero, integer bounds, and normalization at seven days', () => {
  assert.equal(resetTimer({ duration: { days: 0 } }).duration.toSeconds(), 0);
  assert.equal(resetTimer({
    duration: { days: 6, hours: 23, minutes: 59, seconds: 59 },
  }).duration.toSeconds(), 604799);
  assert.equal(resetTimer({
    duration: { days: 7, hours: 1.5, minutes: 59, seconds: 59 },
  }).duration.toSeconds(), 604800);
});

test('random reset validates both active endpoints and compares normalized durations strictly', () => {
  const settings = {
    durationIsRandom: true,
    duration: { days: 0.5 },
    durationRandomMin: { days: 0 },
    durationRandomMax: { days: 7, seconds: 1.5 },
  };
  const timer = resetTimer(settings);
  assert.equal(timer.durationRandomMin.toSeconds(), 0);
  assert.equal(timer.durationRandomMax.toSeconds(), 604800);
  resetTimer({ ...settings, durationRandomMin: { days: 0, hours: 1.5 } }, ['resetTimer.durationRandomMin.hours']);
  resetTimer({ ...settings, durationRandomMax: { days: 6.5, hours: 23 } }, ['resetTimer.durationRandomMax.days']);
  const rangeErrors = ['resetTimer.durationRandomMin', 'resetTimer.durationRandomMax'];
  resetTimer({ ...settings, durationRandomMin: { days: 7 } }, rangeErrors);
  resetTimer({ ...settings, durationRandomMin: { days: 1 }, durationRandomMax: { days: 0 } }, rangeErrors);
});

test('filter lifespan rejects fractions and zero, and caps at 30 days', () => {
  filter({ days: 29.5, hours: 23 }, ['filterMaintenance.lifespan.days']);
  filter({ days: 29, minutes: 1.5 }, ['filterMaintenance.lifespan.minutes']);
  filter({ days: 0 }, ['filterMaintenance.lifespan']);
  assert.equal(filter({ days: 0, seconds: 1 }).toSeconds(), 1);
  assert.equal(filter({ days: 29, hours: 23, minutes: 59, seconds: 59 }).toSeconds(), 2591999);
  assert.equal(filter({ days: 30, hours: 1.5 }).toSeconds(), 2592000);
});

test('valve rejects fractional active components and preserves the 60-minute cap', () => {
  valve({ minutes: 59.5, seconds: 59 }, ['valve.duration.minutes']);
  valve({ minutes: 59, seconds: 58.5 }, ['valve.duration.seconds']);
  assert.equal(valve({ minutes: 0 }).toSeconds(), 0);
  assert.equal(valve({ minutes: 59, seconds: 59 }).toSeconds(), 3599);
  assert.equal(valve({ minutes: 60, seconds: 1.5 }).toSeconds(), 3600);
});
