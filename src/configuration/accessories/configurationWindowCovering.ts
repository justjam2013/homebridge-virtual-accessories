/* eslint-disable curly */

import { OpenableAccessoryConfiguration } from '../configurationOpenableAccesory.js';
import { OpenableState } from '../schema.js';

import { Utils } from '../../utils/utils.js';

/**
 * 
 */
export class WindowCoveringConfiguration extends OpenableAccessoryConfiguration {
  // defaultState!: string;
  // transitionDuration!: number;

  hasHorizontalTilt: boolean = false;
  defaultHorizontalTiltAngle!: number;
  hasVerticalTilt: boolean = false;
  defaultVerticalTiltAngle!: number;

  private errorFields: string[] = [];

  readonly fieldNames = Utils.proxiedPropertiesOf(this);

  isValid(prefix: string): [boolean, string[]] {
    const isValidDefaultState: boolean = (
      Utils.required(this.defaultState) &&
      OpenableState.States.includes(this.defaultState)
    );

    const isValidTransitionDuration: boolean = (
      this.transitionDuration !== undefined?
        Utils.isValidTransition(this.transitionDuration) :
        true
    );

    const isValidDefaultHorizontalTiltAngle: boolean = (
      this.hasHorizontalTilt && this.defaultHorizontalTiltAngle !== undefined ?
        Utils.isTiltAngle(this.defaultHorizontalTiltAngle) :
        true
    );

    const isValidDefaultVerticalTiltAngle: boolean = (
      this.hasVerticalTilt && this.defaultVerticalTiltAngle !== undefined ?
        Utils.isTiltAngle(this.defaultVerticalTiltAngle) :
        true
    );

    // Store fields failing validation
    if (!isValidDefaultState) this.errorFields.push(prefix + '.' + this.fieldNames.defaultState);
    if (!isValidTransitionDuration) this.errorFields.push(prefix + '.' + this.fieldNames.transitionDuration);
    if (!isValidDefaultHorizontalTiltAngle) this.errorFields.push(prefix + '.' + this.fieldNames.defaultHorizontalTiltAngle);
    if (!isValidDefaultVerticalTiltAngle) this.errorFields.push(prefix + '.' + this.fieldNames.defaultVerticalTiltAngle);

    return [
      (isValidDefaultState &&
        isValidTransitionDuration &&
        isValidDefaultHorizontalTiltAngle &&
        isValidDefaultVerticalTiltAngle),
      this.errorFields,
    ];
  }
}
