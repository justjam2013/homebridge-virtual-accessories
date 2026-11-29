import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hap, persistedAccessory } from './helpers/persistedAccessory.js';

const { Valve } = await import('../dist/accessories/virtualAccessoryValve.js');
const { ACTIVE, INACTIVE } = hap.Characteristic.Active;
const { IN_USE, NOT_IN_USE } = hap.Characteristic.InUse;

test('valve timer expiry closes the valve and persists the inactive state', async (t) => {
  t.mock.timers.enable({ apis: ['setInterval'] });
  const fixture = persistedAccessory(t, Valve, {
    valve: { type: 'generic', duration: { toSeconds: () => 1 } },
  });
  const valve = fixture.create();
  t.after(() => valve.durationTimer.stop());

  const active = valve.service.getCharacteristic(hap.Characteristic.Active);
  const remainingDuration = valve.service.getCharacteristic(hap.Characteristic.RemainingDuration);
  assert.equal(remainingDuration.value, 0);

  await active.handleSetRequest(ACTIVE);
  assert.equal(valve.getActive(), ACTIVE);
  assert.equal(valve.getInUse(), IN_USE);
  assert.equal(remainingDuration.value, 1);

  t.mock.timers.tick(1000);

  assert.equal(valve.getActive(), INACTIVE);
  assert.equal(valve.getInUse(), NOT_IN_USE);
  assert.equal(remainingDuration.value, 0);
  assert.deepEqual(fixture.readState(), { ValveActive: INACTIVE });
});
