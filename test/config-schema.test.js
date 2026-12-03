import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { URL } from 'node:url';
import Ajv2019 from 'ajv/dist/2019.js';

const device = { accessoryID: 'test-device', accessoryName: 'Test accessory' };
const measurement = { accessoryType: 'measurement', measurement: { type: 'temperature' } };
const duration = { days: 0, hours: 0, minutes: 1, seconds: 0 };

const triggers = [
  ['ping', 'pingTrigger', { host: '192.168.0.1', failureRetryCount: 1 }],
  ['cron', 'cronTrigger', { pattern: '* * * * *' }],
  ['sunevents', 'sunEventsTrigger', { latitude: '45', longitude: '90' }],
  ['ikeamatterstock', 'ikeaMatterStockTrigger', { country: 'USA', storeLocation: 'Renton', itemName: 'BILRESA' }],
  ['webhook', 'webhookTrigger'],
  ['startup', 'startupTrigger'],
];

const { schema } = JSON.parse(readFileSync(new URL('../config.schema.json', import.meta.url), 'utf8'));
// The test targets conditional requirements. Homebridge supplies its own UI keywords and formats.
const validate = new Ajv2019({ strict: false, validateFormats: false }).compile(schema);
const properties = schema.properties.devices.items.properties;

const check = (accessory, expected) => {
  const actual = validate({ name: 'Virtual Accessories', devices: [{ ...device, ...accessory }] });
  assert.equal(actual, expected, JSON.stringify({ accessory, errors: validate.errors }));
};

const visible = (property, accessory) => {
  const condition = new Function('model', 'arrayIndices', properties[property].condition.functionBody);
  return Boolean(condition({ devices: [device, accessory] }, 1));
};

test('measurement requires its own type', () => {
  check({ ...measurement, measurement: {}, sensor: { type: 'motion' } }, false);
  check({ ...measurement, sensor: {} }, true);
});

test('switch options apply only to enabled switches', () => {
  const options = { defaultState: 'off', hasResetTimer: true, hasCompanionSensor: true };
  const enabled = { accessoryType: 'switch', switch: options };
  const disabled = { accessoryType: 'switch', switch: { ...options, hasResetTimer: false, hasCompanionSensor: false } };
  const staleSwitch = { ...measurement, switch: options };
  const companionSensor = { name: 'Companion', type: 'motion' };

  for (const property of ['resetTimer', 'companionSensor']) {
    assert.equal(visible(property, enabled), true);
    assert.equal(visible(property, disabled), false);
    assert.equal(visible(property, staleSwitch), false);
  }

  for (const inactive of [disabled, staleSwitch]) {
    check(inactive, true);
    check({ ...inactive, resetTimer: { duration: { days: 0 } }, companionSensor: {} }, true);
  }

  const fixed = { ...enabled, companionSensor, resetTimer: { duration } };
  check(fixed, true);
  for (const property of ['resetTimer', 'companionSensor']) {
    const incomplete = { ...fixed };
    delete incomplete[property];
    check(incomplete, false);
  }
  check({ ...fixed, companionSensor: { type: 'motion' } }, false);
  check({ ...fixed, resetTimer: { duration: {} } }, false);
  check({ ...fixed, resetTimer: { duration: { days: 0 } } }, false);
  check({ ...fixed, resetTimer: { duration: { days: 7 } } }, true);

  const durationRandomMax = { ...duration, minutes: 2 };
  const random = { durationIsRandom: true, durationRandomMin: duration, durationRandomMax };
  check({ ...fixed, resetTimer: random }, true);
  check({ ...fixed, resetTimer: { ...random, durationRandomMin: { days: 0 } } }, false);
  check({ ...fixed, resetTimer: { durationIsRandom: true, durationRandomMax } }, false);
  check({ ...fixed, resetTimer: { durationIsRandom: true, durationRandomMin: duration } }, false);
});

test('changing reset timer mode requires only the newly active durations', () => {
  const accessory = { accessoryType: 'switch', switch: { defaultState: 'off', hasResetTimer: true } };
  const complete = { duration, durationRandomMin: duration, durationRandomMax: { ...duration, minutes: 2 } };
  const incomplete = { days: 0 };

  const fixedToRandom = { ...complete, duration: incomplete };
  check({ ...accessory, resetTimer: { ...fixedToRandom, durationIsRandom: false } }, false);
  check({ ...accessory, resetTimer: { ...fixedToRandom, durationIsRandom: true } }, true);

  for (const key of ['durationRandomMin', 'durationRandomMax']) {
    const randomToFixed = { ...complete, [key]: incomplete };
    check({ ...accessory, resetTimer: { ...randomToFixed, durationIsRandom: true } }, false);
    check({ ...accessory, resetTimer: { ...randomToFixed, durationIsRandom: false } }, true);
  }

  const invalidInactiveDuration = { ...complete, durationIsRandom: true, duration: { ...duration, hours: '0' } };
  check({ ...accessory, resetTimer: invalidInactiveDuration }, false);
  check({ ...accessory, resetTimer: { ...complete, durationRandomMax: { ...duration, hours: 24 } } }, false);
});

const accessoryRequirements = [
  ['filtermaintenance', 'filterMaintenance', { lifespan: { days: 0 } }, { lifespan: duration }],
  ['heatercooler', 'heaterCooler', { type: 'heater', temperatureDisplayUnits: 'celsius' }, { heatingThresholdCelsius: 20 }],
  ['humidifierdehumidifier', 'humidifierDehumidifier', { type: 'humidifier' }, { humidifierThreshold: 40 }],
  ['lightbulb', 'lightbulb', { defaultState: 'off', type: 'white' }, { brightness: 50 }],
  ['thermostat', 'thermostat', { temperatureDisplayUnits: 'celsius' }, { heatingThresholdCelsius: 20, coolingThresholdCelsius: 25 }],
  ['valve', 'valve', { type: 'generic', duration: { minutes: 1 } }, { duration: { minutes: 1, seconds: 0 } }],
];

for (const [accessoryType, property, incomplete, completion] of accessoryRequirements) {
  test(`${property} conditional requirements apply only to the active accessory`, () => {
    check({ ...measurement, [property]: incomplete }, true);
    check({ accessoryType, [property]: incomplete }, false);
    check({ accessoryType, [property]: { ...incomplete, ...completion } }, true);
  });
}

test('inactive accessory settings still enforce supplied ranges and patterns', () => {
  check({ ...measurement, filterMaintenance: { lifespan: { days: 31 } } }, false);
  check({ ...measurement, cronTrigger: { pattern: 'invalid cron pattern' } }, false);
});

for (const [trigger, property, settings] of triggers) {
  test(`${trigger} settings apply only to the selected sensor trigger`, () => {
    const sensor = { type: 'motion', trigger };
    const active = { accessoryType: 'sensor', sensor };
    const staleSensor = { ...measurement, sensor };
    const otherTrigger = trigger === 'webhook' ? 'startup' : 'webhook';

    assert.equal(visible(property, active), true);
    assert.equal(visible(property, staleSensor), false);
    assert.equal(visible(property, { ...active, sensor: { ...sensor, trigger: otherTrigger } }), false);
    check(staleSensor, true);
    check({ ...staleSensor, [property]: {} }, true);
    check(active, settings === undefined);

    if (settings) {
      check({ ...active, [property]: settings }, true);
      for (const field of Object.keys(settings)) {
        const incomplete = { ...settings };
        delete incomplete[field];
        check({ ...active, [property]: incomplete }, false);
      }
    }
  });
}
