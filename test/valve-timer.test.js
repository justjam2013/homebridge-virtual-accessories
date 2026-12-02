import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hap, persistedAccessory } from './helpers/persistedAccessory.js';

const { Valve } = await import('../dist/accessories/virtualAccessoryValve.js');
const { ACTIVE, INACTIVE } = hap.Characteristic.Active;
const { IN_USE, NOT_IN_USE } = hap.Characteristic.InUse;

function fixture(t, duration = 10, stateful = true) {
  t.mock.timers.enable({ apis: ['Date', 'setInterval'], now: 100000 });
  return persistedAccessory(t, Valve, {
    accessoryIsStateful: stateful,
    valve: { type: 'generic', duration: { toSeconds: () => duration } },
  });
}

const characteristic = (valve, type) => valve.service.getCharacteristic(type);
const setActive = (valve, value) => characteristic(valve, hap.Characteristic.Active).handleSetRequest(value);
const setDuration = (valve, value) => characteristic(valve, hap.Characteristic.SetDuration).handleSetRequest(value);

test('activation, countdown, expiry and manual shutdown publish ordered states', async (t) => {
  const f = fixture(t);
  const valve = f.create();
  const changes = [];
  for (const type of [hap.Characteristic.Active, hap.Characteristic.InUse, hap.Characteristic.RemainingDuration]) {
    const c = characteristic(valve, type);
    c.on('change', (event) => {
      if (event.oldValue !== event.newValue) { changes.push([type.UUID, event.newValue]); }
    });
  }
  await setActive(valve, ACTIVE);
  assert.deepEqual(changes.slice(0, 3), [
    [hap.Characteristic.Active.UUID, ACTIVE], [hap.Characteristic.InUse.UUID, IN_USE],
    [hap.Characteristic.RemainingDuration.UUID, 10],
  ]);
  changes.length = 0;
  t.mock.timers.tick(3000);
  assert.equal(await valve.getRemainingDurationHelper(), 7);
  assert.deepEqual(changes, []);
  t.mock.timers.tick(7000);
  assert.deepEqual(changes, [
    [hap.Characteristic.InUse.UUID, NOT_IN_USE], [hap.Characteristic.Active.UUID, INACTIVE],
    [hap.Characteristic.RemainingDuration.UUID, 0],
  ]);
  assert.equal(f.readState().ValveActive, INACTIVE);
  await setActive(valve, ACTIVE);
  changes.length = 0;
  await setActive(valve, INACTIVE);
  assert.deepEqual(changes.slice(0, 3), [
    [hap.Characteristic.InUse.UUID, NOT_IN_USE], [hap.Characteristic.Active.UUID, INACTIVE],
    [hap.Characteristic.RemainingDuration.UUID, 0],
  ]);
  t.mock.timers.tick(11000);
  assert.equal(valve.getActive(), INACTIVE);
});

test('duration changes apply to next operation including transitions to and from zero', async (t) => {
  const f = fixture(t, 0);
  const valve = f.create();
  await setDuration(valve, 5);
  await setActive(valve, ACTIVE);
  t.mock.timers.tick(2000);
  await setDuration(valve, 0);
  assert.equal(await valve.getRemainingDurationHelper(), 3);
  await setActive(valve, ACTIVE);
  t.mock.timers.tick(3000);
  assert.equal(valve.getActive(), INACTIVE);
  await setActive(valve, ACTIVE);
  t.mock.timers.tick(20000);
  assert.equal(valve.getInUse(), IN_USE);
  assert.equal(await valve.getRemainingDurationHelper(), 0);
  await setDuration(valve, 2);
  t.mock.timers.tick(5000);
  assert.equal(valve.getActive(), ACTIVE);
  await setActive(valve, INACTIVE);
  await setActive(valve, ACTIVE);
  t.mock.timers.tick(2000);
  assert.equal(valve.getActive(), INACTIVE);
});

test('stateful restart resumes running duration and next duration; expired and legacy states are safe', async (t) => {
  const f = fixture(t);
  let valve = f.create();
  await setActive(valve, ACTIVE);
  await setDuration(valve, 20);
  t.mock.timers.tick(4000);
  const saved = f.readState();
  assert.equal(saved.TimerDuration, 10);
  assert.equal(saved.TimerIsRunning, true);
  assert.equal(saved.NextValveSetDuration, 20);
  assert.equal(Object.hasOwn(saved, 'ValveSetDuration'), false);
  assert.equal(Object.hasOwn(saved, 'ValveDeadline'), false);
  valve.durationTimer.stop();
  valve = f.create();
  assert.equal(valve.getActive(), ACTIVE);
  assert.equal(valve.getInUse(), IN_USE);
  assert.equal(valve.getSetDuration(), 20);
  assert.equal(await valve.getRemainingDurationHelper(), 6);
  t.mock.timers.tick(2000);
  valve.durationTimer.stop();
  valve = f.create();
  assert.equal(await valve.getRemainingDurationHelper(), 4);
  assert.equal(valve.getSetDuration(), 20);
  t.mock.timers.tick(4000);
  assert.equal(valve.getActive(), INACTIVE);
  await setActive(valve, ACTIVE);
  assert.equal(await valve.getRemainingDurationHelper(), 20);
  await setActive(valve, INACTIVE);
  f.writeState({ ValveActive: ACTIVE, TimerStartTime: '1970-01-01T00:01:00Z',
    TimerDuration: 10, TimerIsRunning: true, NextValveSetDuration: 20 });
  valve = f.create();
  assert.equal(valve.getActive(), ACTIVE);
  assert.equal(valve.getInUse(), IN_USE);
  assert.equal(await valve.getRemainingDurationHelper(), 1);
  const changes = [];
  for (const type of [hap.Characteristic.InUse, hap.Characteristic.Active, hap.Characteristic.RemainingDuration]) {
    characteristic(valve, type).on('change', (event) => {
      if (event.oldValue !== event.newValue) { changes.push([type.UUID, event.newValue]); }
    });
  }
  t.mock.timers.tick(999);
  assert.equal(valve.getActive(), ACTIVE);
  t.mock.timers.tick(100);
  assert.deepEqual(changes, [
    [hap.Characteristic.InUse.UUID, NOT_IN_USE], [hap.Characteristic.Active.UUID, INACTIVE],
    [hap.Characteristic.RemainingDuration.UUID, 0],
  ]);
  assert.equal(f.readState().ValveActive, INACTIVE);
  assert.equal(f.readState().TimerIsRunning, false);
  f.writeState({ ValveActive: ACTIVE });
  valve = f.create();
  assert.equal(valve.getActive(), INACTIVE);
  f.writeState({ ValveActive: ACTIVE, TimerIsRunning: false, NextValveSetDuration: 0 });
  valve = f.create();
  assert.equal(valve.getActive(), ACTIVE);
  await setActive(valve, INACTIVE);
});

test('remaining duration reflects elapsed time even before delayed callback runs', async (t) => {
  const f = fixture(t, 10, false);
  const valve = f.create();
  await setActive(valve, ACTIVE);
  t.mock.timers.setTime(109500);
  assert.equal(await valve.getRemainingDurationHelper(), 1);
  t.mock.timers.setTime(112000);
  assert.equal(await valve.getRemainingDurationHelper(), 0);
  t.mock.timers.tick(1);
  assert.equal(valve.getActive(), INACTIVE);
});
