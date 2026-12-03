import type { CharacteristicValue, PlatformAccessory } from 'homebridge';

import { CharacteristicType, ServiceType, VirtualAccessoriesPlatform } from '../platform.js';
import { AccessoryConfiguration } from '../configuration/configurationAccessory.js';
import { Accessory } from './accessory.js';

/**
 * Slats - Accessory implementation
 */
export class Slats extends Accessory {

  private static readonly DEFAULT_TILT_ANGLE: number = 0;   // degrees

  private static readonly SWING_MODE_STORAGE_KEY: string = 'SwingMode';
  private static readonly TILT_ANGLE_STORAGE_KEY: string = 'TiltAngle';

  constructor(
    platform: VirtualAccessoriesPlatform,
    accessory: PlatformAccessory,
    accessoryConfiguration: AccessoryConfiguration,
  ) {
    super(platform, accessory, accessoryConfiguration, ServiceType.Slats);

    const slatsConfiguration = this.accessoryConfiguration.slats;

    // Default state
    const SlatType: number = (slatsConfiguration.slatType === 'vertical') ?
      Slats.VERTICAL :
      Slats.HORIZONTAL;
    let SwingMode: number = (slatsConfiguration.defaultSwingMode === 'enabled') ?
      Slats.SWING_ENABLED :
      Slats.SWING_DISABLED;
    let TiltAngle: number = slatsConfiguration.defaultTiltAngle ?? Slats.DEFAULT_TILT_ANGLE;

    // If the accessory is stateful retrieve stored state
    if (this.accessoryConfiguration.accessoryIsStateful) {
      const accessoryState = this.loadAccessoryState(this.storagePath);

      const cachedSwingMode: number = accessoryState[Slats.SWING_MODE_STORAGE_KEY] as number;
      if (cachedSwingMode !== undefined) {
        SwingMode = cachedSwingMode;
      }

      const cachedTiltAngle: number = accessoryState[Slats.TILT_ANGLE_STORAGE_KEY] as number;
      if (cachedTiltAngle !== undefined) {
        TiltAngle = cachedTiltAngle;
      }
    }

    // Update the initial state of the accessory
    this.setSlatType(SlatType);
    this.setSwingMode(SwingMode);
    this.setCurrentSlatState(Slats.slatStateForSwingMode(SwingMode));
    this.setCurrentTiltAngle(TiltAngle);
    this.setTargetTiltAngle(TiltAngle);

    // Last register handlers

    this.service.getCharacteristic(CharacteristicType.SlatType)
      .onGet(this.getSlatTypeHandler.bind(this));

    this.service.getCharacteristic(CharacteristicType.CurrentSlatState)
      .onGet(this.getCurrentSlatStateHandler.bind(this));

    this.service.getCharacteristic(CharacteristicType.SwingMode)
      .onSet(this.setSwingModeHandler.bind(this))
      .onGet(this.getSwingModeHandler.bind(this));

    this.service.getCharacteristic(CharacteristicType.CurrentTiltAngle)
      .onGet(this.getCurrentTiltAngleHandler.bind(this));

    this.service.getCharacteristic(CharacteristicType.TargetTiltAngle)
      .onSet(this.setTargetTiltAngleHandler.bind(this))
      .onGet(this.getTargetTiltAngleHandler.bind(this));
  }

  //
  // ****************************** Handlers ******************************
  //

  // SlatType

  async getSlatTypeHandler(): Promise<CharacteristicValue> {
    const SlatType: number = this.getSlatType();
    this.log.debug(`[${this.accessoryName}] Getting Slat Type: ${Slats.getSlatTypeName(SlatType)}`);

    return SlatType;
  }

  // CurrentSlatState

  async getCurrentSlatStateHandler(): Promise<CharacteristicValue> {
    const CurrentSlatState: number = this.getCurrentSlatState();
    this.log.debug(`[${this.accessoryName}] Getting Current Slat State: ${Slats.getSlatStateName(CurrentSlatState)}`);

    return CurrentSlatState;
  }

  // SwingMode

  async getSwingModeHandler(): Promise<CharacteristicValue> {
    const SwingMode: number = this.getSwingMode();
    this.log.debug(`[${this.accessoryName}] Getting Swing Mode: ${Slats.getSwingModeName(SwingMode)}`);

    return SwingMode;
  }

  async setSwingModeHandler(value: CharacteristicValue) {
    const SwingMode: number = this.updateSwingMode(value as number);
    this.log.info(`[${this.accessoryName}] Setting Swing Mode: ${Slats.getSwingModeName(SwingMode)}`);

    // Slats are swinging while swing mode is enabled, otherwise they are fixed
    const CurrentSlatState: number = this.updateCurrentSlatState(Slats.slatStateForSwingMode(SwingMode));
    this.log.info(`[${this.accessoryName}] Setting Current Slat State: ${Slats.getSlatStateName(CurrentSlatState)}`);

    this.saveState();
  }

  // CurrentTiltAngle

  async getCurrentTiltAngleHandler(): Promise<CharacteristicValue> {
    const CurrentTiltAngle: number = this.getCurrentTiltAngle();
    this.log.debug(`[${this.accessoryName}] Getting Current Tilt Angle: ${CurrentTiltAngle}°`);

    return CurrentTiltAngle;
  }

  // TargetTiltAngle

  async getTargetTiltAngleHandler(): Promise<CharacteristicValue> {
    const TargetTiltAngle: number = this.getTargetTiltAngle();
    this.log.debug(`[${this.accessoryName}] Getting Target Tilt Angle: ${TargetTiltAngle}°`);

    return TargetTiltAngle;
  }

  async setTargetTiltAngleHandler(value: CharacteristicValue) {
    const TargetTiltAngle: number = this.updateTargetTiltAngle(value as number);
    this.log.info(`[${this.accessoryName}] Setting Target Tilt Angle: ${TargetTiltAngle}°`);

    // Virtual slats tilt instantly
    const CurrentTiltAngle: number = this.updateCurrentTiltAngle(TargetTiltAngle);
    this.log.info(`[${this.accessoryName}] Setting Current Tilt Angle: ${CurrentTiltAngle}°`);

    this.saveState();
  }

  //

  protected getJsonState(): string {
    const json = JSON.stringify({
      [Slats.SWING_MODE_STORAGE_KEY]: this.getSwingMode(),
      [Slats.TILT_ANGLE_STORAGE_KEY]: this.getCurrentTiltAngle(),
    });
    return json;
  }

  //
  // ****************************** Characteristics ******************************
  //

  // Lazy static getters

  static get HORIZONTAL(): number     { return CharacteristicType.SlatType.HORIZONTAL; }
  static get VERTICAL(): number       { return CharacteristicType.SlatType.VERTICAL; }

  static get FIXED(): number          { return CharacteristicType.CurrentSlatState.FIXED; }
  static get JAMMED(): number         { return CharacteristicType.CurrentSlatState.JAMMED; }
  static get SWINGING(): number       { return CharacteristicType.CurrentSlatState.SWINGING; }

  static get SWING_DISABLED(): number { return CharacteristicType.SwingMode.SWING_DISABLED; }
  static get SWING_ENABLED(): number  { return CharacteristicType.SwingMode.SWING_ENABLED; }

  private static slatStateForSwingMode(swingMode: number): number {
    return (swingMode === Slats.SWING_ENABLED) ? Slats.SWINGING : Slats.FIXED;
  }

  static getSlatTypeName(type: number): string {
    let name: string;

    switch (type) {
    case undefined: { name = 'undefined'; break; }
    case Slats.HORIZONTAL: { name = 'HORIZONTAL'; break; }
    case Slats.VERTICAL: { name = 'VERTICAL'; break; }
    default: { name = type.toString(); }
    }

    return name;
  }

  static getSlatStateName(state: number): string {
    let name: string;

    switch (state) {
    case undefined: { name = 'undefined'; break; }
    case Slats.FIXED: { name = 'FIXED'; break; }
    case Slats.JAMMED: { name = 'JAMMED'; break; }
    case Slats.SWINGING: { name = 'SWINGING'; break; }
    default: { name = state.toString(); }
    }

    return name;
  }

  static getSwingModeName(mode: number): string {
    let name: string;

    switch (mode) {
    case undefined: { name = 'undefined'; break; }
    case Slats.SWING_DISABLED: { name = 'DISABLED'; break; }
    case Slats.SWING_ENABLED: { name = 'ENABLED'; break; }
    default: { name = mode.toString(); }
    }

    return name;
  }
}
