import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hap, persistedAccessory } from './helpers/persistedAccessory.js';

const { WindowCovering } = await import('../dist/accessories/virtualAccessoryWindowCovering.js');
const { WindowCoveringConfiguration } = await import('../dist/configuration/accessories/configurationWindowCovering.js');
const { Utils } = await import('../dist/utils/utils.js');
const {
  CurrentHorizontalTiltAngle,
  TargetHorizontalTiltAngle,
  CurrentVerticalTiltAngle,
  TargetVerticalTiltAngle,
} = hap.Characteristic;

const TILT_CHARACTERISTICS = [CurrentHorizontalTiltAngle, TargetHorizontalTiltAngle, CurrentVerticalTiltAngle, TargetVerticalTiltAngle];

function windowCovering(t, windowCoveringConfiguration = {}, accessoryIsStateful = true) {
  const fixture = persistedAccessory(t, WindowCovering, {
    accessoryType: 'windowcovering',
    accessoryIsStateful,
    windowCovering: { defaultState: 'closed', transitionDuration: 1, ...windowCoveringConfiguration },
  });
  const create = fixture.create;
  fixture.create = () => {
    const covering = create();
    t.after(() => covering.transitionTimer.stop());
    return covering;
  };
  return fixture;
}

function hasCharacteristics(covering) {
  return TILT_CHARACTERISTICS.map(characteristic => covering.service.testCharacteristic(characteristic));
}

test('window covering without tilt exposes no tilt characteristics and persists only position', async (t) => {
  const fixture = windowCovering(t);
  const covering = fixture.create();

  assert.deepEqual(hasCharacteristics(covering), [false, false, false, false]);

  covering.saveState();
  assert.deepEqual(fixture.readState(), { Position: 0 });
});

test('window covering exposes only the configured tilt axis with its default angle', async (t) => {
  const fixture = windowCovering(t, { hasHorizontalTilt: true, defaultHorizontalTiltAngle: 45 });
  const covering = fixture.create();

  assert.deepEqual(hasCharacteristics(covering), [true, true, false, false]);
  assert.equal(covering.getCurrentHorizontalTiltAngle(), 45);
  assert.equal(covering.getTargetHorizontalTiltAngle(), 45);
});

test('window covering tilt defaults to 0 degrees when no default angle is configured', async (t) => {
  const fixture = windowCovering(t, { hasVerticalTilt: true });
  const covering = fixture.create();

  assert.deepEqual(hasCharacteristics(covering), [false, false, true, true]);
  assert.equal(covering.getCurrentVerticalTiltAngle(), 0);
  assert.equal(covering.getTargetVerticalTiltAngle(), 0);
});

test('setting a target tilt angle moves the current angle and survives a restart', async (t) => {
  const fixture = windowCovering(t, { hasHorizontalTilt: true, hasVerticalTilt: true });
  const covering = fixture.create();

  await covering.service.getCharacteristic(TargetHorizontalTiltAngle).handleSetRequest(-30);
  await covering.service.getCharacteristic(TargetVerticalTiltAngle).handleSetRequest(60);

  assert.equal(covering.getCurrentHorizontalTiltAngle(), -30);
  assert.equal(covering.getCurrentVerticalTiltAngle(), 60);
  assert.deepEqual(fixture.readState(), { Position: 0, HorizontalTiltAngle: -30, VerticalTiltAngle: 60 });

  const restored = fixture.create();
  assert.equal(restored.getCurrentHorizontalTiltAngle(), -30);
  assert.equal(restored.getTargetHorizontalTiltAngle(), -30);
  assert.equal(restored.getCurrentVerticalTiltAngle(), 60);
  assert.equal(restored.getTargetVerticalTiltAngle(), 60);
});

test('non-stateful window covering ignores stored tilt angles', async (t) => {
  const fixture = windowCovering(t, { hasHorizontalTilt: true, defaultHorizontalTiltAngle: 10 }, false);
  fixture.writeState({ Position: 0, HorizontalTiltAngle: -45 });

  const covering = fixture.create();
  assert.equal(covering.getCurrentHorizontalTiltAngle(), 10);
});

test('cached window covering drops tilt characteristics once tilt is disabled', async (t) => {
  const fixture = windowCovering(t, { hasHorizontalTilt: true, hasVerticalTilt: true });
  const covering = fixture.create();
  assert.deepEqual(hasCharacteristics(covering), [true, true, true, true]);

  const configuration = { ...fixture.config, windowCovering: { ...fixture.config.windowCovering, hasHorizontalTilt: false, hasVerticalTilt: false } };
  const restored = new WindowCovering(covering.platform, covering.accessory, configuration);
  t.after(() => restored.transitionTimer.stop());

  assert.equal(restored.service, covering.service);
  assert.deepEqual(hasCharacteristics(restored), [false, false, false, false]);
});

test('cached window covering keeps a still-enabled tilt axis working after the other is disabled', async (t) => {
  const fixture = windowCovering(t, { hasHorizontalTilt: true, hasVerticalTilt: true });
  const covering = fixture.create();

  const configuration = { ...fixture.config, windowCovering: { ...fixture.config.windowCovering, hasVerticalTilt: false } };
  const restored = new WindowCovering(covering.platform, covering.accessory, configuration);
  t.after(() => restored.transitionTimer.stop());

  assert.deepEqual(hasCharacteristics(restored), [true, true, false, false]);

  await restored.service.getCharacteristic(TargetHorizontalTiltAngle).handleSetRequest(20);
  assert.equal(restored.getCurrentHorizontalTiltAngle(), 20);
  assert.deepEqual(fixture.readState(), { Position: 0, HorizontalTiltAngle: 20 });
});

test('tilt angles must be whole degrees from -90 to 90', () => {
  for (const angle of [-90, -45, 0, 45, 90]) {
    assert.equal(Utils.isTiltAngle(angle), true, `${angle}`);
  }
  for (const angle of [-91, 91, 45.5, NaN]) {
    assert.equal(Utils.isTiltAngle(angle), false, `${angle}`);
  }
});

function windowCoveringConfiguration(fields) {
  return Object.assign(new WindowCoveringConfiguration(), { defaultState: 'closed', ...fields }).isValid('windowCovering');
}

test('window covering validates default tilt angles only for enabled axes', () => {
  assert.deepEqual(windowCoveringConfiguration({ hasHorizontalTilt: true, defaultHorizontalTiltAngle: 45 }), [true, []]);
  assert.deepEqual(windowCoveringConfiguration({ hasHorizontalTilt: true }), [true, []]);

  assert.deepEqual(
    windowCoveringConfiguration({ hasHorizontalTilt: true, defaultHorizontalTiltAngle: 91, hasVerticalTilt: true, defaultVerticalTiltAngle: -91 }),
    [false, ['windowCovering.defaultHorizontalTiltAngle', 'windowCovering.defaultVerticalTiltAngle']],
  );

  // A stale default on a disabled axis is ignored
  assert.deepEqual(windowCoveringConfiguration({ hasVerticalTilt: false, defaultVerticalTiltAngle: 180 }), [true, []]);
});
