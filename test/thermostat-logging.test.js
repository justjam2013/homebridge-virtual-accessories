import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hap, persistedAccessory } from './helpers/persistedAccessory.js';

const { Thermostat } = await import('../dist/accessories/virtualAccessoryThermostat.js');
const { ConfigurationUtils } = await import('../dist/configuration/utils.js');
const C = hap.Characteristic;

for (const muteLogging of [undefined, false, true]) {
  test(`Thermostat keeps adjustments at info and routes measurement logs with muteLogging=${muteLogging}`, async (t) => {
    const log = { info: t.mock.fn(), debug: t.mock.fn(), warn: t.mock.fn(), error: t.mock.fn() };
    const thermostat = { temperatureDisplayUnits: 'celsius', heatingThresholdCelsius: 18, coolingThresholdCelsius: 27 };
    if (muteLogging !== undefined) {
      thermostat.muteLogging = muteLogging;
    }
    const config = new ConfigurationUtils(log).deserializeAccessoryConfig({
      accessoryID: '1234567',
      accessoryName: 'Test accessory',
      accessoryType: 'thermostat',
      accessoryIsStateful: false,
      thermostat,
    });
    assert.deepEqual(config.thermostat.isValid('thermostat'), [true, []]);
    assert.equal(config.thermostat.muteLogging, muteLogging ?? false);

    const accessory = persistedAccessory(t, Thermostat, config, 'c', log).create();
    const set = (characteristic, value) => accessory.service.getCharacteristic(characteristic).handleSetRequest(value);
    const value = characteristic => accessory.service.getCharacteristic(characteristic).value;
    const operationalMessages = method => method.mock.calls
      .map(call => call.arguments[0].match(/^\[Test accessory\] Setting ([^:]+):/)?.[1])
      .filter(Boolean);

    log.info.mock.resetCalls();
    log.debug.mock.resetCalls();
    await set(C.TargetHeatingCoolingState, C.TargetHeatingCoolingState.HEAT);
    await set(C.TargetTemperature, 24);
    assert.equal(value(C.CurrentHeatingCoolingState), C.CurrentHeatingCoolingState.HEAT);
    await set(C.TemperatureDisplayUnits, C.TemperatureDisplayUnits.FAHRENHEIT);
    await set(C.CoolingThresholdTemperature, 28);
    await set(C.HeatingThresholdTemperature, 19);

    assert.deepEqual(operationalMessages(log.info), [
      'Target Heating Cooling State',
      'Current Heating Cooling State',
      'Target Temperature',
      'Current Heating Cooling State',
      'Temperature Display Units',
      'Cooling Threshold Temperature',
      'Current Heating Cooling State',
      'Heating Threshold Temperature',
      'Current Heating Cooling State',
    ]);
    assert.deepEqual(operationalMessages(log.debug), []);

    log.info.mock.resetCalls();
    log.debug.mock.resetCalls();
    accessory.updateMeasurementSensor(77, config.accessoryID);
    assert.equal(value(C.CurrentTemperature), 25);
    assert.equal(value(C.CurrentHeatingCoolingState), C.CurrentHeatingCoolingState.OFF);
    assert.deepEqual(operationalMessages(muteLogging ? log.debug : log.info), [
      'Current Temperature',
      'Current Heating Cooling State',
    ]);
    assert.deepEqual(operationalMessages(muteLogging ? log.info : log.debug), []);
    assert.throws(() => accessory.updateMeasurementSensor(21, 'invalid'), /Invalid accessory id/);
    assert.equal(log.error.mock.callCount(), 1);
  });
}
