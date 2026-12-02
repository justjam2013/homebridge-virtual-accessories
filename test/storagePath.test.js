import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join, win32 } from 'node:path';
import process from 'node:process';
import { test } from 'node:test';
import { hap, PlatformAccessory, VirtualAccessoriesPlatform } from './helpers/persistedAccessory.js';

const device = {
  accessoryID: 'switch',
  accessoryName: 'Test switch',
  accessoryType: 'switch',
  accessoryIsStateful: true,
  switch: { defaultState: 'off' },
};
const filename = 'VA4HB_switch.json';
const uuid = hap.uuid.generate(device.accessoryID);

function setup(t, devices) {
  const directory = fs.mkdtempSync(join(tmpdir(), 'virtual-accessory-path-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const oldDirectory = join(directory, 'old');
  const persistDirectory = join(directory, 'current');
  fs.mkdirSync(oldDirectory);
  fs.mkdirSync(persistDirectory);

  const log = { info() {}, debug() {}, warn() {}, error() {} };
  const listeners = process.listeners('warning');
  const api = {
    hap,
    on() {},
    user: { persistPath: () => persistDirectory },
    platformAccessory: PlatformAccessory,
    registerPlatformAccessories: t.mock.fn(),
    updatePlatformAccessories: t.mock.fn(),
    unregisterPlatformAccessories: t.mock.fn(),
  };
  const platform = new VirtualAccessoriesPlatform(log, { name: VirtualAccessoriesPlatform.platformName, devices }, api);
  const addedListeners = process.listeners('warning').filter(listener => !listeners.includes(listener));
  t.after(() => addedListeners.forEach(listener => process.removeListener('warning', listener)));

  return { platform, api, oldPath: join(oldDirectory, filename), currentPath: join(persistDirectory, filename) };
}

test('new accessories store the relative state filename', (t) => {
  const { platform, api } = setup(t, [device]);

  platform.discoverDevices();

  assert.equal(api.registerPlatformAccessories.mock.callCount(), 1);
  const [accessory] = api.registerPlatformAccessories.mock.calls[0].arguments[2];
  assert.equal(accessory.UUID, uuid);
  assert.equal(accessory.context.storagePath, filename);
});

for (const pathStyle of ['absolute', 'Windows absolute', 'relative']) {
  test(`restored switch (${pathStyle} path) reads and writes state in the current persist directory`, async (t) => {
    const { platform, api, oldPath, currentPath } = setup(t, [device]);
    const accessory = new PlatformAccessory(device.accessoryName, uuid);
    accessory.context.storagePath = {
      absolute: oldPath,
      'Windows absolute': win32.join('C:\\old-user', 'persist', filename),
      relative: filename,
    }[pathStyle];
    fs.writeFileSync(oldPath, '{"SwitchState":false}');
    fs.writeFileSync(currentPath, '{"SwitchState":true}');

    platform.configureAccessory(accessory);
    platform.discoverDevices();

    assert.equal(accessory.context.storagePath, filename);
    assert.deepEqual(api.updatePlatformAccessories.mock.calls[0].arguments[0], [accessory]);
    assert.equal(api.registerPlatformAccessories.mock.callCount(), 0);
    const on = accessory.getService(hap.Service.Switch).getCharacteristic(hap.Characteristic.On);
    assert.equal(await on.handleGetRequest(), true);
    await on.handleSetRequest(false);
    assert.deepEqual(JSON.parse(fs.readFileSync(currentPath, 'utf8')), { SwitchState: false });
    assert.equal(fs.readFileSync(oldPath, 'utf8'), '{"SwitchState":false}');
  });
}

test('deleted cached accessory cleanup removes only the state under the current persist directory', async (t) => {
  const { platform, api, oldPath, currentPath } = setup(t, []);
  const accessory = new PlatformAccessory(device.accessoryName, uuid);
  accessory.context.storagePath = oldPath;
  fs.writeFileSync(oldPath, '{}');
  fs.writeFileSync(currentPath, '{}');
  const unlink = fs.unlink;
  let removal;
  t.mock.method(fs, 'unlink', (file, callback) => {
    removal = new Promise((resolve, reject) => {
      unlink(file, (error) => {
        callback(error);
        if (error) {
          reject(error);
        }
        else {
          resolve();
        }
      });
    });
  });

  platform.configureAccessory(accessory);
  platform.discoverDevices();

  assert.deepEqual(api.unregisterPlatformAccessories.mock.calls[0].arguments[2], [accessory]);
  assert.ok(removal);
  await removal;
  assert.equal(fs.existsSync(currentPath), false);
  assert.equal(fs.existsSync(oldPath), true);
});
