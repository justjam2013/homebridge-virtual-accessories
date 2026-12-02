import type { CharacteristicValue, PlatformAccessory } from 'homebridge';

import { CharacteristicType, ServiceType, VirtualAccessoriesPlatform } from '../platform.js';
import { AccessoryConfiguration } from '../configuration/configurationAccessory.js';
import { Accessory } from './accessory.js';

import { Timer } from '../utils/timer.js';
import { Utils } from '../utils/utils.js';

/**
 * Valve - Accessory implementation
 */
export class Valve extends Accessory {

  private durationTimer: Timer;

  private readonly stateStorageKey: string = 'ValveActive';
  private readonly timerStartTimeStorageKey: string = 'TimerStartTime';
  private readonly timerDurationStorageKey: string = 'TimerDuration';
  private readonly timerIsRunningStorageKey: string = 'TimerIsRunning';
  private readonly nextValveSetDurationStorageKey: string = 'NextValveSetDuration';

  constructor(
    platform: VirtualAccessoriesPlatform,
    accessory: PlatformAccessory,
    accessoryConfiguration: AccessoryConfiguration,
  ) {
    super(platform, accessory, accessoryConfiguration, ServiceType.Valve);

    let ValveType: number = Valve.GENERIC_VALVE;
    let Active: number = Valve.INACTIVE;
    let InUse: number = Valve.NOT_IN_USE;
    let SetDuration: number = 0;
    let RemainingDuration: number = 0;

    switch(this.accessoryConfiguration.valve.type) {
    case 'generic':
      ValveType = Valve.GENERIC_VALVE;
      break;
    case 'irrigation':
      ValveType = Valve.IRRIGATION;
      break;
    case 'showerhead':
      ValveType = Valve.SHOWER_HEAD;
      break;
    case 'waterfaucet':
      ValveType = Valve.WATER_FAUCET;
      break;
    // Should never drop down to here, but being defensive
    default:
      ValveType = Valve.GENERIC_VALVE;
      break;
    }

    // First configure the device based on the accessory details
    SetDuration = this.accessoryConfiguration.valve.duration.toSeconds();

    // Timer is not resettable
    const timerIsResettable: boolean = false;
    this.durationTimer = new Timer(
      this.accessoryName,
      this.log,
      timerIsResettable,
      SetDuration,
    );

    // Restore the running operation independently of the next SetDuration.
    if (this.accessoryConfiguration.accessoryIsStateful) {
      const accessoryState = this.loadAccessoryState(this.storagePath);
      const cachedState: number = accessoryState[this.stateStorageKey] as number;
      const cachedNextValveSetDuration: number = accessoryState[this.nextValveSetDurationStorageKey] as number;
      if (Number.isInteger(cachedNextValveSetDuration) && cachedNextValveSetDuration >= 0 && cachedNextValveSetDuration <= 3600) {
        SetDuration = cachedNextValveSetDuration;
        this.durationTimer.setDefaultDuration(SetDuration);
      }
      if (cachedState === Valve.ACTIVE) {
        const cachedTimerStartTime: string = accessoryState[this.timerStartTimeStorageKey] as string;
        const cachedTimerDuration: number = accessoryState[this.timerDurationStorageKey] as number;
        const cachedTimerIsRunning: boolean = accessoryState[this.timerIsRunningStorageKey] as boolean;
        if (cachedTimerIsRunning === true && typeof cachedTimerStartTime === 'string' && typeof cachedTimerDuration === 'number' &&
            Number.isFinite(cachedTimerDuration) && cachedTimerDuration > 0) {
          try {
            Utils.restoreRunningTimer(this.durationTimer, cachedTimerStartTime, cachedTimerDuration, () => this.stopValve(), this.accessoryName, this.log);
          }
          catch (error) {
            this.log.error(`[${this.accessoryName}] Invalid saved valve timer: ${error}`);
          }
          if (this.durationTimer.isTimerRunning()) {
            Active = Valve.ACTIVE;
            RemainingDuration = this.durationTimer.getRemainingDuration();
          }
        }
        else if (cachedTimerIsRunning === false || (cachedTimerIsRunning === undefined && SetDuration === 0)) {
          Active = Valve.ACTIVE;
        }
      }
      InUse = Active === Valve.ACTIVE ? Valve.IN_USE : Valve.NOT_IN_USE;
    }

    // Update the initial state of the accessory
    this.setValveType(ValveType);
    this.setActive(Active);
    this.setInUse(InUse);
    this.setSetDuration(SetDuration);
    this.setRemainingDuration(RemainingDuration);

    this.saveState();

    // Last register handlers

    this.service.getCharacteristic(CharacteristicType.ValveType)
      .onGet(this.getValveTypeHelper.bind(this));

    this.service.getCharacteristic(CharacteristicType.Active)
      .onSet(this.setActiveHelper.bind(this))
      .onGet(this.getActiveHelper.bind(this));

    this.service.getCharacteristic(CharacteristicType.InUse)
      .onGet(this.getInUseHelper.bind(this));

    this.service.getCharacteristic(CharacteristicType.SetDuration)
      .onSet(this.setSetDurationHelper.bind(this))
      .onGet(this.getSetDurationHelper.bind(this));

    this.service.getCharacteristic(CharacteristicType.RemainingDuration)
      .onGet(this.getRemainingDurationHelper.bind(this));
  }

  // Handlers

  //
  // ****************************** Handlers ******************************
  //

  // ValveType

  async getValveTypeHelper(): Promise<CharacteristicValue> {
    const ValveType: number = this.getValveType();
    this.log.debug(`[${this.accessoryName}] Getting Valve Type: ${Valve.getValveTypeName(ValveType)}`);

    return ValveType;
  }

  // Active

  async getActiveHelper(): Promise<CharacteristicValue> {
    const Active = this.getActive();
    this.log.debug(`[${this.accessoryName}] Getting Active: ${Valve.getActiveName(Active)}`);

    return Active;
  }

  async setActiveHelper(value: CharacteristicValue) {
    let Active: number = value as number;
    this.log.info(`[${this.accessoryName}] Setting Active: ${Valve.getActiveName(Active)}`);
    if (Active === Valve.INACTIVE) {
      this.stopValve();
    }
    else if (Active === Valve.ACTIVE && this.getActive() !== Valve.ACTIVE) {
      // This simulated valve starts flowing immediately after activation.
      Active = this.updateActive(Active);
      let InUse: number = Valve.IN_USE;
      InUse = this.updateInUse(InUse);
      this.log.info(`[${this.accessoryName}] Setting In Use: ${Valve.getInUseName(InUse)}`);
      const SetDuration: number = this.getSetDuration();
      if (SetDuration > 0) {
        this.durationTimer.start(() => this.stopValve(), SetDuration, 100);
        this.updateRemainingDuration(this.durationTimer.getRemainingDuration());
      }
      this.saveState();
    }
  }

  private stopValve(): void {
    this.durationTimer.stop();
    // Flow stops before the service becomes inactive.
    let InUse: number = Valve.NOT_IN_USE;
    InUse = this.updateInUse(InUse);
    this.log.info(`[${this.accessoryName}] Setting In Use: ${Valve.getInUseName(InUse)}`);
    this.updateActive(Valve.INACTIVE);
    this.updateRemainingDuration(0);
    this.saveState();
  }

  // InUse

  async getInUseHelper(): Promise<CharacteristicValue> {
    const InUse: number = this.getInUse();
    this.log.debug(`[${this.accessoryName}] Getting In Use: ${Valve.getInUseName(InUse)}`);

    return InUse;
  }

  // SetDuration

  async getSetDurationHelper(): Promise<CharacteristicValue> {
    const SetDuration = this.getSetDuration();
    this.log.debug(`[${this.accessoryName}] Getting Set Duration: ${SetDuration} seconds`);

    return SetDuration;
  }

  async setSetDurationHelper(value: CharacteristicValue) {
    let SetDuration: number = value as number;
    SetDuration = this.updateSetDuration(SetDuration);
    this.log.info(`[${this.accessoryName}] Setting Set Duration: ${SetDuration} seconds`);

    this.durationTimer.setDefaultDuration(SetDuration);
    this.saveState();
  }

  // RemainingDuration

  async getRemainingDurationHelper(): Promise<CharacteristicValue> {
    const RemainingDuration: number = this.durationTimer.getRemainingDuration();
    this.log.debug(`[${this.accessoryName}] Getting Remaining Duration: ${RemainingDuration} seconds`);

    return RemainingDuration;
  }

  // Abstract methods impl

  protected getJsonState(): string {
    const jsonState = {
      [this.stateStorageKey]: this.getActive(),
      [this.timerStartTimeStorageKey]: this.durationTimer.getStartTime().toString(),
      [this.timerDurationStorageKey]: this.durationTimer.getRuntime(),
      [this.timerIsRunningStorageKey]: this.durationTimer.isTimerRunning(),
      [this.nextValveSetDurationStorageKey]: this.getSetDuration(),
    };

    const json = JSON.stringify(jsonState);
    return json;
  }

  //
  // ****************************** Companion Switch ******************************
  //

  // Lazy static getters

  static get GENERIC_VALVE(): number  { return CharacteristicType.ValveType.GENERIC_VALVE; }
  static get IRRIGATION(): number     { return CharacteristicType.ValveType.IRRIGATION; }
  static get SHOWER_HEAD(): number    { return CharacteristicType.ValveType.SHOWER_HEAD; }
  static get WATER_FAUCET(): number   { return CharacteristicType.ValveType.WATER_FAUCET; }

  static get INACTIVE(): number       { return CharacteristicType.Active.INACTIVE; }
  static get ACTIVE(): number         { return CharacteristicType.Active.ACTIVE; }

  static get NOT_IN_USE(): number     { return CharacteristicType.InUse.NOT_IN_USE; }
  static get IN_USE(): number         { return CharacteristicType.InUse.IN_USE; }

  static getValveTypeName(event: number): string {
    let name: string;

    switch (event) {
    case undefined: { name = 'undefined'; break; }
    case Valve.GENERIC_VALVE: { name = 'GENERIC VALVE'; break; }
    case Valve.IRRIGATION: { name = 'IRRIGATION'; break; }
    case Valve.SHOWER_HEAD: { name = 'SHOWER HEAD'; break; }
    case Valve.WATER_FAUCET: { name = 'WATER FAUCET'; break; }
    default: { name = event.toString(); }
    }

    return name;
  }

  static getActiveName(event: number): string {
    let name: string;

    switch (event) {
    case undefined: { name = 'undefined'; break; }
    case Valve.INACTIVE: { name = 'INACTIVE'; break; }
    case Valve.ACTIVE: { name = 'ACTIVE'; break; }
    default: { name = event.toString(); }
    }

    return name;
  }

  static getInUseName(event: number): string {
    let name: string;

    switch (event) {
    case undefined: { name = 'undefined'; break; }
    case Valve.NOT_IN_USE: { name = 'NOT IN USE'; break; }
    case Valve.IN_USE: { name = 'IN USE'; break; }
    default: { name = event.toString(); }
    }

    return name;
  }
}
