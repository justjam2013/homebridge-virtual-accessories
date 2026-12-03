import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hap, persistedAccessory } from './helpers/persistedAccessory.js';

const { Slats } = await import('../dist/accessories/virtualAccessorySlats.js');
const { SlatsConfiguration } = await import('../dist/configuration/accessories/configurationSlats.js');
const { SlatType, CurrentSlatState, SwingMode, TargetTiltAngle } = hap.Characteristic;

function slats(t, slatsConfiguration = {}, accessoryIsStateful = true) {
  return persistedAccessory(t, Slats, {
    accessoryType: 'slats',
    accessoryIsStateful,
    slats: { slatType: 'horizontal', ...slatsConfiguration },
  });
}

test('slats use the configured slat type and defaults', async (t) => {
  const fixture = slats(t, { slatType: 'vertical' });
  const accessory = fixture.create();

  assert.equal(accessory.service.UUID, hap.Service.Slats.UUID);
  assert.equal(accessory.getSlatType(), SlatType.VERTICAL);
  const slatType = accessory.service.getCharacteristic(SlatType);
  assert.equal(typeof slatType.getHandler, 'function', 'SlatType has a read handler');
  assert.equal(await slatType.handleGetRequest(), SlatType.VERTICAL);
  assert.equal(accessory.getSwingMode(), SwingMode.SWING_DISABLED);
  assert.equal(accessory.getCurrentSlatState(), CurrentSlatState.FIXED);
  assert.equal(accessory.getCurrentTiltAngle(), 0);
  assert.equal(accessory.getTargetTiltAngle(), 0);
});

test('slats start swinging when swing mode is enabled by default', (t) => {
  const fixture = slats(t, { defaultSwingMode: 'enabled', defaultTiltAngle: -45 });
  const accessory = fixture.create();

  assert.equal(accessory.getSlatType(), SlatType.HORIZONTAL);
  assert.equal(accessory.getSwingMode(), SwingMode.SWING_ENABLED);
  assert.equal(accessory.getCurrentSlatState(), CurrentSlatState.SWINGING);
  assert.equal(accessory.getCurrentTiltAngle(), -45);
});

test('swing mode drives the current slat state and survives a restart', async (t) => {
  const fixture = slats(t);
  const accessory = fixture.create();

  await accessory.service.getCharacteristic(SwingMode).handleSetRequest(SwingMode.SWING_ENABLED);
  assert.equal(accessory.getCurrentSlatState(), CurrentSlatState.SWINGING);
  assert.deepEqual(fixture.readState(), { SwingMode: SwingMode.SWING_ENABLED, TiltAngle: 0 });

  const restored = fixture.create();
  assert.equal(restored.getSwingMode(), SwingMode.SWING_ENABLED);
  assert.equal(restored.getCurrentSlatState(), CurrentSlatState.SWINGING);

  await restored.service.getCharacteristic(SwingMode).handleSetRequest(SwingMode.SWING_DISABLED);
  assert.equal(restored.getCurrentSlatState(), CurrentSlatState.FIXED);
});

test('setting a target tilt angle moves the current angle and survives a restart', async (t) => {
  const fixture = slats(t);
  const accessory = fixture.create();

  await accessory.service.getCharacteristic(TargetTiltAngle).handleSetRequest(75);
  assert.equal(accessory.getCurrentTiltAngle(), 75);
  assert.deepEqual(fixture.readState(), { SwingMode: SwingMode.SWING_DISABLED, TiltAngle: 75 });

  const restored = fixture.create();
  assert.equal(restored.getCurrentTiltAngle(), 75);
  assert.equal(restored.getTargetTiltAngle(), 75);
});

test('non-stateful slats ignore stored state', (t) => {
  const fixture = slats(t, { defaultTiltAngle: 15 }, false);
  fixture.writeState({ SwingMode: SwingMode.SWING_ENABLED, TiltAngle: -60 });

  const accessory = fixture.create();
  assert.equal(accessory.getSwingMode(), SwingMode.SWING_DISABLED);
  assert.equal(accessory.getCurrentTiltAngle(), 15);
});

test('cached slats pick up a changed slat type and keep tilting', async (t) => {
  const fixture = slats(t, { slatType: 'horizontal' });
  const accessory = fixture.create();
  assert.equal(accessory.getSlatType(), SlatType.HORIZONTAL);

  const configuration = { ...fixture.config, slats: { ...fixture.config.slats, slatType: 'vertical' } };
  const restored = new Slats(accessory.platform, accessory.accessory, configuration);

  assert.equal(restored.service, accessory.service);
  assert.equal(restored.getSlatType(), SlatType.VERTICAL);

  await restored.service.getCharacteristic(TargetTiltAngle).handleSetRequest(-15);
  assert.equal(restored.getCurrentTiltAngle(), -15);
  assert.deepEqual(fixture.readState(), { SwingMode: SwingMode.SWING_DISABLED, TiltAngle: -15 });
});

function slatsConfiguration(fields) {
  return Object.assign(new SlatsConfiguration(), fields).isValid('slats');
}

test('slats configuration requires a known slat type', () => {
  assert.deepEqual(slatsConfiguration({ slatType: 'horizontal' }), [true, []]);
  assert.deepEqual(slatsConfiguration({ slatType: 'vertical', defaultSwingMode: 'enabled', defaultTiltAngle: -90 }), [true, []]);

  assert.deepEqual(slatsConfiguration({}), [false, ['slats.slatType']]);
  assert.deepEqual(slatsConfiguration({ slatType: 'diagonal' }), [false, ['slats.slatType']]);
});

test('slats configuration validates swing mode and tilt angle', () => {
  assert.deepEqual(slatsConfiguration({ slatType: 'horizontal', defaultSwingMode: 'sometimes' }), [false, ['slats.defaultSwingMode']]);
  assert.deepEqual(slatsConfiguration({ slatType: 'horizontal', defaultTiltAngle: 95 }), [false, ['slats.defaultTiltAngle']]);
});
