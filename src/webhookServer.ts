/* eslint-disable brace-style */

import { Server } from 'http';
import { Accessory } from './accessories/accessory.js';
import { SecurityServiceTriggerType } from './accessories/virtualAccessorySecuritySystem.js';
import { BinarySensor } from './sensors/binarySensor.js';
import { Trigger } from './sensors/triggers/trigger.js';
import { VirtualLogger } from './utils/virtualLogger.js';

import { TriggerableAlarm } from './accessories/triggerableAlarm.js';
import { TriggerableSensor } from './sensors/triggerableSensor.js';
import { UpdatableChargingStatus } from './accessories/updatableChargingState.js';
import { UpdatableObstruction } from './accessories/updatableObstruction.js';
import { UpdatableMeasurementSensor } from './sensors/updatableSensor.js';

import { SensorValueUpdateNotAllowed } from './errors.js';

import express, { Express, Request, Response } from 'express';

 
function ToBoolean(value: string): boolean {
  switch (value.toLowerCase()) {
  case 'true':
    return true;
  case 'false':
    return false;
  default:
    throw new Error('Invalid boolean string');
  }
}

/**
 * WebhookServer
 */
export class WebhookServer {

  private static accessoryIdPattern: string = '^[A-Za-z0-9\\-]{5,}$';

  private readonly accessories: Map<string, Accessory> = new Map<string, Accessory>();
  private readonly log: VirtualLogger;

  private readonly serverName: string = 'Sensor Server';

  private server: Express = express();
  private httpServer?: Server;
  readonly port: number;

  private readonly UseQueryParamsHeader: string = 'Use-Query-Params';

  constructor(
    log: VirtualLogger,
    port: number,
  );
  constructor(
    log: VirtualLogger,
    port: number,
    accessories?: Accessory[],
  ) {
    this.log = log;
    this.port = port;

    // parse application/x-www-form-urlencoded
    this.server.use(express.urlencoded({ extended: true }));

    // parse application/json
    this.server.use(express.json());

    if (accessories) {
      this.addAccessories(accessories);
    }

    // Routes

    // id
    // value: number
    const routeHumidity: string = '/humidity';
    this.log.info(`[${this.serverName}] Setting up route: ${routeHumidity}`);
    this.server.post(routeHumidity, (request: Request, response: Response) => {
      if (!this.parametersArePresent(request, response)) {
        return;
      }

      const useQueryParams: boolean = this.usingQueryParams(request);

      const accessoryId: unknown = (useQueryParams) ? request.query.id : request.body.id;
      const humidity: unknown = (useQueryParams) ? request.query.value : request.body.value;

      if (this.accessoryIdIsValid(accessoryId, response) &&
          this.percentageIsValid(humidity, response, request))
      {
        this.processRequest(routeHumidity, accessoryId, [ 'humidifierdehumidifier', 'measurement' ], Number(humidity), response);
      }
    });

    // id
    // value: number
    const routeTemperature: string = '/temperature';
    this.log.info(`[${this.serverName}] Setting up route: ${routeTemperature}`);
    this.server.post(routeTemperature, (request: Request, response: Response) => {
      if (!this.parametersArePresent(request, response)) {
        return;
      }

      const useQueryParams: boolean = this.usingQueryParams(request);

      const accessoryId: unknown = (useQueryParams) ? request.query.id : request.body.id;
      const temperature: unknown = (useQueryParams) ? request.query.value : request.body.value;

      if (this.accessoryIdIsValid(accessoryId, response) &&
          this.numberIsValid(temperature, response, request))
      {
        this.processRequest(routeTemperature, accessoryId, [ 'heatercooler', 'measurement' ], Number(temperature), response);
      }
    });

    // id
    // value: boolean
    const routeObstruction: string = '/obstruction';
    this.log.info(`[${this.serverName}] Setting up route: ${routeObstruction}`);
    this.server.post(routeObstruction, (request: Request, response: Response) => {
      if (!this.parametersArePresent(request, response)) {
        return;
      }

      const useQueryParams: boolean = this.usingQueryParams(request);

      const accessoryId: unknown = (useQueryParams) ? request.query.id : request.body.id;
      const obstruction: string = (useQueryParams) ? request.query.value : request.body.value;

      if (this.accessoryIdIsValid(accessoryId, response) &&
          this.booleanIsValid(obstruction, response, request))
      {
        this.processRequest(routeObstruction, accessoryId, [ 'garagedoor' ], ToBoolean(obstruction.toString()), response);
      }
    });

    // id
    // value: boolean
    const routeTriggerAlarm: string = '/triggeralarm';
    this.log.info(`[${this.serverName}] Setting up route: ${routeTriggerAlarm}`);
    this.server.post(routeTriggerAlarm, (request: Request, response: Response) => {
      if (!this.parametersArePresent(request, response)) {
        return;
      }

      const useQueryParams: boolean = this.usingQueryParams(request);

      const accessoryId: unknown = (useQueryParams) ? request.query.id : request.body.id;
      const trigger: string = (useQueryParams) ? request.query.value : request.body.value;

      if (this.accessoryIdIsValid(accessoryId, response) &&
          this.booleanIsValid(trigger, response, request))
      {
        // eslint-disable-next-line max-len
        this.processRequest(routeTriggerAlarm, accessoryId, [ 'securitysystem' ], (ToBoolean(trigger.toString()) ? SecurityServiceTriggerType.TriggerAlarm : SecurityServiceTriggerType.None), response);
      }
    });

    // id
    // value: boolean
    const routeTriggerPanic: string = '/triggerpanic';
    this.log.info(`[${this.serverName}] Setting up route: ${routeTriggerPanic}`);
    this.server.post(routeTriggerPanic, (request: Request, response: Response) => {
      if (!this.parametersArePresent(request, response)) {
        return;
      }

      const useQueryParams: boolean = this.usingQueryParams(request);

      const accessoryId: unknown = (useQueryParams) ? request.query.id : request.body.id;
      const trigger: string = (useQueryParams) ? request.query.value : request.body.value;

      if (this.accessoryIdIsValid(accessoryId, response) &&
          this.booleanIsValid(trigger, response, request))
      {
        // eslint-disable-next-line max-len
        this.processRequest(routeTriggerPanic, accessoryId, [ 'securitysystem' ], (ToBoolean(trigger.toString()) ? SecurityServiceTriggerType.TriggerPanic : SecurityServiceTriggerType.None), response);
      }
    });

    // id
    // value: boolean
    const routeTriggerSensor: string = '/triggersensor';
    this.log.info(`[${this.serverName}] Setting up route: ${routeTriggerSensor}`);
    this.server.post(routeTriggerSensor, (request: Request, response: Response) => {
      if (!this.parametersArePresent(request, response)) {
        return;
      }

      const useQueryParams: boolean = this.usingQueryParams(request);

      const accessoryId: unknown = (useQueryParams) ? request.query.id : request.body.id;
      const trigger: string = (useQueryParams) ? request.query.value : request.body.value;

      if (this.accessoryIdIsValid(accessoryId, response) &&
          this.booleanIsValid(trigger, response, request))
      {
        this.processRequest(routeTriggerSensor, accessoryId, [ 'sensor' ], ToBoolean(trigger.toString()), response);
      }
    });

    // id
    // charging: boolean
    // charge: number
    const routeChargingState: string = '/chargingstate';
    this.log.info(`[${this.serverName}] Setting up route: ${routeChargingState}`);
    this.server.post(routeChargingState, (request: Request, response: Response) => {
      if (!this.parametersArePresent(request, response)) {
        return;
      }

      const useQueryParams: boolean = this.usingQueryParams(request);

      const accessoryId: unknown = (useQueryParams) ? request.query.id : request.body.id;
      const charging: string = (useQueryParams) ? request.query.charging : request.body.charging;
      const charge: unknown = (useQueryParams) ? request.query.charge : request.body.charge;

      if (charging === undefined && charge === undefined) {
        response.status(HttpResponse.BadRequest).send('At least one of charging or charge must be supplied');
        return;
      }

      if (this.accessoryIdIsValid(accessoryId, response) &&
          (charging === undefined || this.booleanIsValid(charging, response, request)) &&
          (charge === undefined || this.percentageIsValid(charge, response, request)))
      {
        const chargingState: ChargingState = new ChargingState(
          charging === undefined ? undefined : ToBoolean(charging.toString()),
          charge === undefined ? undefined : Number(charge),
        );
        this.processRequest(routeChargingState, accessoryId, [ 'battery' ], chargingState, response);
      }
    });
  }

  start() {
    this.log.info(`[${this.serverName}] Starting Sensor Server`);
    this.httpServer = this.server.listen(this.port, () => {
      this.log.info(`[${this.serverName}] Sensor Server running on port ${this.port}`);
    });
  }

  stop() {
    this.log.info(`[${this.serverName}] Stopping Sensor Server`);
    this.httpServer?.close(() => {
      this.log.info(`[${this.serverName}] Sensor Server terminated`);
    });
  }

  addAccessories(
    accessories: Accessory[],
  ) {
    accessories.forEach((accessory) => {
      this.addAccessory(accessory);
    });
  }

  addAccessory(
    accessory: Accessory,
  ) {
    let addedAccessory: boolean = false;

    if (
      (<TriggerableAlarm><unknown>accessory).triggerAlarm !== undefined ||
      (<TriggerableSensor><unknown>accessory).triggerSensor !== undefined ||
      (<UpdatableChargingStatus><unknown>accessory).updateChargingStatus !== undefined ||
      (<UpdatableObstruction><unknown>accessory).updateObstruction !== undefined ||
      (<UpdatableMeasurementSensor><unknown>accessory).updateMeasurementSensor !== undefined
    ) {
      this.accessories.set(accessory.accessoryConfiguration.accessoryID, accessory);
      addedAccessory = true;
    }
    else if (accessory instanceof BinarySensor) {
      const trigger: Trigger = (<BinarySensor><unknown>accessory).getTrigger();
      if ((<TriggerableSensor><unknown>trigger).triggerSensor !== undefined) {
        this.accessories.set(accessory.accessoryConfiguration.accessoryID, accessory);
        addedAccessory = true;
      }
    }

    if (addedAccessory === true) {
      this.log.info(`[${this.serverName}] Added accessory ${accessory.accessoryConfiguration.accessoryName} (${accessory.accessoryConfiguration.accessoryID})`);
    }
    else {
      // eslint-disable-next-line max-len
      this.log.debug(`[${this.serverName}] Skipping accessory ${accessory.accessoryConfiguration.accessoryName} (${accessory.accessoryConfiguration.accessoryID})`);
    }
  }

  removeAccessory(
    accessory: Accessory,
  ): boolean {
    const found: boolean = this.accessories.delete(accessory.accessoryConfiguration.accessoryID);
    this.log.info(`[${this.serverName}] Removed accessory ${accessory.accessoryConfiguration.accessoryName} (${accessory.accessoryConfiguration.accessoryID})`);

    return found;
  }

  getAccessories(): Accessory[] {
    const accessories: Accessory[] = [...this.accessories.values()];
    return accessories;
  }

  private accessoryIdIsValid(
    accessoryId: unknown,
    response: Response,
  ): accessoryId is string {
    const patternRegex: RegExp = new RegExp(WebhookServer.accessoryIdPattern);
    const isValidAccessoryId: boolean = (
      typeof accessoryId === 'string' &&
      patternRegex.test(accessoryId)
    );

    if (!isValidAccessoryId) {
      // Do not invoke conversion methods on malformed objects or arrays.
      const invalidId: string = accessoryId !== null && typeof accessoryId === 'object' ? typeof accessoryId : String(accessoryId);
      const errorMsg: string = `Invalid accessory id: ${invalidId}`;
      this.log.error(`[${this.serverName}] ${errorMsg}`);
      response.status(HttpResponse.BadRequest).send(`${errorMsg}`);

      return false;
    }

    return true;
  }

  private percentageIsValid(
    value: unknown,
    response: Response,
    request: Request,
  ): boolean {
    if (!this.numberIsValid(value, response, request)) {
      return false;
    }

    const valuePercent: number = Number(value);

    if (!Number.isInteger(valuePercent) || valuePercent < 0 || valuePercent > 100 ||
        (typeof value === 'string' && !/^[+-]?\d+$/.test(value))) {
      const errorMsg: string = `Invalid value: ${value}. Value must be a percentage`;
      this.log.error(`[${this.serverName}] ${errorMsg}`);
      response.status(HttpResponse.BadRequest).send(`${errorMsg}`);

      return false;
    }

    return true;
  }

  private numberIsValid(
    value: unknown,
    response: Response,
    request: Request,
  ): boolean {
    const isScalar: boolean = this.usingStringValues(request)
      ? typeof value === 'string' && value === value.trim() && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)
      : typeof value === 'number';

    if (!isScalar || !Number.isFinite(Number(value))) {
      // Do not invoke conversion methods on malformed objects or arrays.
      const invalidValue: string = value !== null && typeof value === 'object' ? typeof value : String(value);
      const errorMsg: string = `Invalid value: ${invalidValue}. Value must be a finite number`;
      this.log.error(`[${this.serverName}] ${errorMsg}`);
      response.status(HttpResponse.BadRequest).send(`${errorMsg}`);

      return false;
    }

    return true;
  }

  private booleanIsValid(
    value: unknown,
    response: Response,
    request: Request,
  ): boolean {
    const valueBoolean: boolean = (
      this.usingStringValues(request)
        ? typeof value === 'string' && ['true', 'false'].includes(value.toLowerCase())
        : typeof value === 'boolean'
    );

    if (!valueBoolean) {
      // Avoid invoking user-supplied conversion methods when reporting malformed values.
      const invalidValue: string = value !== null && (typeof value === 'object' || typeof value === 'function')
        ? typeof value : String(value);
      const errorMsg: string = `Invalid value: ${invalidValue}. Value must be a boolean`;
      this.log.error(`[${this.serverName}] ${errorMsg}`);
      response.status(HttpResponse.BadRequest).send(`${errorMsg}`);

      return false;
    }

    return true;
  }

  private processRequest(
    route: string,
    accessoryId: string,
    accessoryTypes: string[],
    value: number | boolean | ChargingState,
    response: Response,
  ) {
    const accessory: Accessory | undefined = this.accessories.get(accessoryId);

    if (accessory !== undefined && accessoryTypes.includes(accessory.accessoryConfiguration.accessoryType)) {
      try {
        if ((<TriggerableAlarm><unknown>accessory).triggerAlarm !== undefined) {
          (<TriggerableAlarm><unknown>accessory).triggerAlarm(<number>value, accessoryId);
        }
        else if ((<TriggerableSensor><unknown>accessory).triggerSensor !== undefined) {
          (<TriggerableSensor><unknown>accessory).triggerSensor(<boolean>value, accessoryId);
        }
        else if ((<UpdatableChargingStatus><unknown>accessory).updateChargingStatus !== undefined) {
          const chargingState: ChargingState = (<ChargingState>value);
          (<UpdatableChargingStatus><unknown>accessory).updateChargingStatus(chargingState.charging, chargingState.charge, accessoryId);
        }
        else if ((<UpdatableObstruction><unknown>accessory).updateObstruction !== undefined) {
          (<UpdatableObstruction><unknown>accessory).updateObstruction(<boolean>value, accessoryId);
        }
        // Heater/Cooler, Humidifier/Dehumidifier, Temperature Sensor, Humidity Sensor
        else if ((<UpdatableMeasurementSensor><unknown>accessory).updateMeasurementSensor !== undefined) {
          (<UpdatableMeasurementSensor><unknown>accessory).updateMeasurementSensor(<number>value, accessoryId);
        }
        else if (accessory instanceof BinarySensor) {
          const trigger: Trigger = (<BinarySensor><unknown>accessory).getTrigger();
          if ((<TriggerableSensor><unknown>trigger).triggerSensor !== undefined) {
            (<TriggerableSensor><unknown>trigger).triggerSensor(<boolean>value, accessoryId);
          }
        }

        const msgValue: string = 
          (typeof value === 'number' || typeof value === 'boolean') ?
            value.toString() :
            JSON.stringify(value);
        const message: string = `Set accessory with id: ${accessoryId} to value: ${msgValue}`;
        this.log.debug(`[${this.serverName}] ${message}`);
        response.status(HttpResponse.Ok).send(`${message}`);
      }
      catch (error) {
        let errorMsg: string = error as string;
        if (error instanceof SensorValueUpdateNotAllowed) {
          errorMsg = error.message;
        }

        this.log.error(`[${this.serverName}] ${errorMsg}`);
        response.status(HttpResponse.BadRequest).send(`${errorMsg}`);
      }
    }
    else {
      const errorMsg: string = `No accessory found  with id '${accessoryId}' and able to respond to request '${route}'`;
      this.log.error(`[${this.serverName}] ${errorMsg}`);
      response.status(HttpResponse.NotFound).send(`${errorMsg}`);
    }
  }

  private parametersArePresent(
    request: Request,
    response: Response,
  ): boolean {
    const header = request.header(this.UseQueryParamsHeader)?.trim().toLowerCase();
    if (header !== undefined && header !== 'true' && header !== 'false') {
      const errorMsg = `Invalid ${this.UseQueryParamsHeader} header. Value must be true or false`;
      this.log.error(`[${this.serverName}] ${errorMsg}`);
      response.status(HttpResponse.BadRequest).send(errorMsg);
      return false;
    }

    const useQueryParams: boolean = this.usingQueryParams(request);
    this.log.debug(`[${this.serverName}] ${this.UseQueryParamsHeader}: ${useQueryParams}`);

    this.log.debug(`[${this.serverName}] Request: ${request.method} ${request.path}`);
    this.log.debug(`[${this.serverName}] POST body: ${JSON.stringify(request.body)}`);
    this.log.debug(`[${this.serverName}] POST query: ${JSON.stringify(request.query)}`);

    // POST body
    if (!useQueryParams && (request.body == null || JSON.stringify(request.body) === '{}')) {
      const errorMsg: string = 'No parameters found in POST body';
      this.log.error(`[${this.serverName}] ${errorMsg}`);
      response.status(HttpResponse.BadRequest).send(`${errorMsg}`);

      return false;
    }
    // POST query
    if (useQueryParams && JSON.stringify(request.query) === '{}') {
      const errorMsg: string = 'No parameters found in POST query. The webhook server is using query parameters';
      this.log.error(`[${this.serverName}] ${errorMsg}`);
      response.status(HttpResponse.BadRequest).send(`${errorMsg}`);

      return false;
    }

    return true;
  }

  private usingStringValues(request: Request): boolean {
    return this.usingQueryParams(request) || request.is('application/x-www-form-urlencoded') === 'application/x-www-form-urlencoded';
  }

  private usingQueryParams(
    request: Request,
  ): boolean {
    const useQueryParamsHeader: string | undefined = request.header(this.UseQueryParamsHeader);

    return (useQueryParamsHeader === undefined) ? false : ToBoolean(useQueryParamsHeader.trim());
  }
}

class HttpResponse {

  static Ok: number = 200;
  static BadRequest: number = 400;
  static NotFound: number = 404;
}

class ChargingState {

  charging: boolean | undefined;
  charge: number | undefined;

  constructor(
    charging: boolean | undefined,
    charge: number | undefined,
  ) {
    this.charging = charging;
    this.charge = charge;
  }

  isEmpty() {
    return (this.charging === undefined &&
      this.charge === undefined);
  }
}
