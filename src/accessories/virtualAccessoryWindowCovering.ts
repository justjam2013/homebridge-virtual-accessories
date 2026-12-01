import type { CharacteristicValue, PlatformAccessory } from 'homebridge';

import { CharacteristicType, ServiceType, VirtualAccessoriesPlatform } from '../platform.js';
import { AccessoryConfiguration } from '../configuration/configurationAccessory.js';
import { PositionAccessory } from './positionAccessory.js';

import { OpenableAccessoryConfiguration } from '../configuration/configurationOpenableAccesory.js';

/**
 * WindowCovering - Accessory implementation
 */
export class WindowCovering extends PositionAccessory {

  private static readonly DEFAULT_TILT_ANGLE: number = 0;   // degrees

  private static readonly HORIZONTAL_TILT_STORAGE_KEY: string = 'HorizontalTiltAngle';
  private static readonly VERTICAL_TILT_STORAGE_KEY: string = 'VerticalTiltAngle';

  constructor(
    platform: VirtualAccessoriesPlatform,
    accessory: PlatformAccessory,
    accessoryConfiguration: AccessoryConfiguration,
  ) {
    super(platform, accessory, accessoryConfiguration, ServiceType.WindowCovering);

    const windowCoveringConfiguration = this.accessoryConfiguration.windowCovering;

    // If the accessory is stateful retrieve stored state
    const accessoryState = this.accessoryConfiguration.accessoryIsStateful ? this.loadAccessoryState(this.storagePath) : {};

    // Horizontal tilt (optional characteristics)

    if (windowCoveringConfiguration.hasHorizontalTilt) {
      let HorizontalTiltAngle: number = windowCoveringConfiguration.defaultHorizontalTiltAngle ?? WindowCovering.DEFAULT_TILT_ANGLE;

      const cachedHorizontalTiltAngle: number = accessoryState[WindowCovering.HORIZONTAL_TILT_STORAGE_KEY] as number;
      if (cachedHorizontalTiltAngle !== undefined) {
        HorizontalTiltAngle = cachedHorizontalTiltAngle;
      }

      // Update the initial state of the accessory
      this.updateCurrentHorizontalTiltAngle(HorizontalTiltAngle);
      this.updateTargetHorizontalTiltAngle(HorizontalTiltAngle);

      // Register handlers
      this.service.getCharacteristic(CharacteristicType.CurrentHorizontalTiltAngle)
        .onGet(this.getCurrentHorizontalTiltAngleHandler.bind(this));

      this.service.getCharacteristic(CharacteristicType.TargetHorizontalTiltAngle)
        .onSet(this.setTargetHorizontalTiltAngleHandler.bind(this))
        .onGet(this.getTargetHorizontalTiltAngleHandler.bind(this));
    }
    else {
      this.removeCharacteristic(this.service.getCharacteristic(CharacteristicType.CurrentHorizontalTiltAngle));
      this.removeCharacteristic(this.service.getCharacteristic(CharacteristicType.TargetHorizontalTiltAngle));
    }

    // Vertical tilt (optional characteristics)

    if (windowCoveringConfiguration.hasVerticalTilt) {
      let VerticalTiltAngle: number = windowCoveringConfiguration.defaultVerticalTiltAngle ?? WindowCovering.DEFAULT_TILT_ANGLE;

      const cachedVerticalTiltAngle: number = accessoryState[WindowCovering.VERTICAL_TILT_STORAGE_KEY] as number;
      if (cachedVerticalTiltAngle !== undefined) {
        VerticalTiltAngle = cachedVerticalTiltAngle;
      }

      // Update the initial state of the accessory
      this.updateCurrentVerticalTiltAngle(VerticalTiltAngle);
      this.updateTargetVerticalTiltAngle(VerticalTiltAngle);

      // Register handlers
      this.service.getCharacteristic(CharacteristicType.CurrentVerticalTiltAngle)
        .onGet(this.getCurrentVerticalTiltAngleHandler.bind(this));

      this.service.getCharacteristic(CharacteristicType.TargetVerticalTiltAngle)
        .onSet(this.setTargetVerticalTiltAngleHandler.bind(this))
        .onGet(this.getTargetVerticalTiltAngleHandler.bind(this));
    }
    else {
      this.removeCharacteristic(this.service.getCharacteristic(CharacteristicType.CurrentVerticalTiltAngle));
      this.removeCharacteristic(this.service.getCharacteristic(CharacteristicType.TargetVerticalTiltAngle));
    }
  }

  //
  // ****************************** Handlers ******************************
  //

  // CurrentHorizontalTiltAngle

  async getCurrentHorizontalTiltAngleHandler(): Promise<CharacteristicValue> {
    const currentHorizontalTiltAngle: number = this.getCurrentHorizontalTiltAngle();
    this.log.debug(`[${this.accessoryName}] Getting Current Horizontal Tilt Angle: ${currentHorizontalTiltAngle}°`);

    return currentHorizontalTiltAngle;
  }

  // TargetHorizontalTiltAngle

  async getTargetHorizontalTiltAngleHandler(): Promise<CharacteristicValue> {
    const targetHorizontalTiltAngle: number = this.getTargetHorizontalTiltAngle();
    this.log.debug(`[${this.accessoryName}] Getting Target Horizontal Tilt Angle: ${targetHorizontalTiltAngle}°`);

    return targetHorizontalTiltAngle;
  }

  async setTargetHorizontalTiltAngleHandler(value: CharacteristicValue) {
    const TargetHorizontalTiltAngle: number = this.updateTargetHorizontalTiltAngle(value as number);
    this.log.info(`[${this.accessoryName}] Setting Target Horizontal Tilt Angle: ${TargetHorizontalTiltAngle}°`);

    // Virtual blinds tilt instantly
    const CurrentHorizontalTiltAngle: number = this.updateCurrentHorizontalTiltAngle(TargetHorizontalTiltAngle);
    this.log.info(`[${this.accessoryName}] Setting Current Horizontal Tilt Angle: ${CurrentHorizontalTiltAngle}°`);

    this.saveState();
  }

  // CurrentVerticalTiltAngle

  async getCurrentVerticalTiltAngleHandler(): Promise<CharacteristicValue> {
    const currentVerticalTiltAngle: number = this.getCurrentVerticalTiltAngle();
    this.log.debug(`[${this.accessoryName}] Getting Current Vertical Tilt Angle: ${currentVerticalTiltAngle}°`);

    return currentVerticalTiltAngle;
  }

  // TargetVerticalTiltAngle

  async getTargetVerticalTiltAngleHandler(): Promise<CharacteristicValue> {
    const targetVerticalTiltAngle: number = this.getTargetVerticalTiltAngle();
    this.log.debug(`[${this.accessoryName}] Getting Target Vertical Tilt Angle: ${targetVerticalTiltAngle}°`);

    return targetVerticalTiltAngle;
  }

  async setTargetVerticalTiltAngleHandler(value: CharacteristicValue) {
    const TargetVerticalTiltAngle: number = this.updateTargetVerticalTiltAngle(value as number);
    this.log.info(`[${this.accessoryName}] Setting Target Vertical Tilt Angle: ${TargetVerticalTiltAngle}°`);

    // Virtual blinds tilt instantly
    const CurrentVerticalTiltAngle: number = this.updateCurrentVerticalTiltAngle(TargetVerticalTiltAngle);
    this.log.info(`[${this.accessoryName}] Setting Current Vertical Tilt Angle: ${CurrentVerticalTiltAngle}°`);

    this.saveState();
  }

  //

  protected getJsonState(): string {
    const state = JSON.parse(super.getJsonState());

    if (this.accessoryConfiguration.windowCovering.hasHorizontalTilt) {
      state[WindowCovering.HORIZONTAL_TILT_STORAGE_KEY] = this.getCurrentHorizontalTiltAngle();
    }
    if (this.accessoryConfiguration.windowCovering.hasVerticalTilt) {
      state[WindowCovering.VERTICAL_TILT_STORAGE_KEY] = this.getCurrentVerticalTiltAngle();
    }

    return JSON.stringify(state);
  }

  protected getOpenableAccessoryConfiguration(): OpenableAccessoryConfiguration {
    return this.accessoryConfiguration.windowCovering;
  }
}
