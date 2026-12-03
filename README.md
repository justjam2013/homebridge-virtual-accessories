<div>
    <a href="https://www.npmjs.com/package/homebridge-virtual-accessories"><img src="https://img.shields.io/github/package-json/v/justjam2013/homebridge-virtual-accessories?color=F99211" /></a>
    <a href="https://www.npmjs.com/package/homebridge-virtual-accessories"><img src="https://img.shields.io/github/v/release/justjam2013/homebridge-virtual-accessories?color=FFd461" /></a>
    <a href="https://github.com/homebridge/homebridge/wiki/Verified-Plugins"><img src="https://img.shields.io/badge/homebridge-verified-blueviolet?color=%23491F59&style=flat" /></a>
    <a href="https://github.com/justjam2013/homebridge-virtual-accessories"><img src="https://img.shields.io/badge/_homebridge_v2.0_-_ready_-4CAF50" /></a>
    <a href="https://discord.gg/Z8jmyvb"><img src="https://img.shields.io/badge/discord-%23virtual--accessories-737CF8" /></a>
</div>

<br/><br/>
<p align="center" vertical-align="middle">
    <a href="https://github.com/justjam2013/homebridge-virtual-accessories"><img src="assets/icon/VirtualAccessories.png" height="180" /></a>
    <a href="https://github.com/homebridge/homebridge"><img src="https://raw.githubusercontent.com/homebridge/branding/master/logos/homebridge-color-round-stylized.png" height="180" /></a>
</p>

<span align="center">

# Virtual Accessories For Homebridge

### Plugin for Homebridge that provides the ability to create virtual Apple Home accessories.

For Matter support, check out , [Virtual Matter Accessories For Homebridge](https://github.com/justjam2013/homebridge-virtual-matter-accessories).

</span>

## <!-- Thin separator line -->

<details>
  <summary>
    
  ## 📝 Table Of Contents

  </summary>

  - [About Virtual Accessories For Homebridge](#about-virtual-accessories-for-homebridge)
  - [Installation](#installation)
    - [Docker](#docker)
    - [MacOS](#macos)
    - [Synology](#synology)
  - [Configuration](#configuration)
  - [Accessory Configurations](#accessory-configurations)
    - [Air Purifier](#air-purifier)
    - [Battery](#battery)
    - [Door](#door)
    - [Doorbell](#doorbell)
    - [Fan](#fan)
    - [Filter Maintenance](#filter-maintenance)
    - [Garage Door](#garage-door)
    - [Heater/Cooler (Celsius)](#heatercooler-celsius)
    - [Heater/Cooler (Fahrenheit)](#heatercooler-fahrenheit)
    - [Humidifier/Dehumidifier](#humidifierdehumidifier)
    - [Lightbulb](#lightbulb)
    - [Lightbulb (color)](#lightbulb-color)
    - [Lock](#lock)
    - [Microphone](#microphone)
    - [Security System](#security-system)
    - [Slats](#slats)
    - [Speaker](#speaker)
    - [Television](#television)
    - [Valve](#valve)
    - [Window Covering - Blinds, Shades](#window-covering---blinds-shades)
    - [Window Covering with tilt - Venetian Blinds](#window-covering-with-tilt---venetian-blinds)
    - [Window](#window)
    - [Switch](#switch)
      - [Switch with reset timer](#switch-with-reset-timer)
      - [Switch with random reset timer](#switch-with-random-reset-timer)
      - [Switch with companion sensor (sensor triggered on \& off by switch state)](#switch-with-companion-sensor-sensor-triggered-on--off-by-switch-state)
    - [Binary Sensor with ping trigger](#binary-sensor-with-ping-trigger)
    - [Binary Sensor with cron trigger](#binary-sensor-with-cron-trigger)
    - [Binary Sensor with cron trigger with start and end datetimes](#binary-sensor-with-cron-trigger-with-start-and-end-datetimes)
    - [Binary Sensor with sun events trigger](#binary-sensor-with-sun-events-trigger)
    - [Binary Sensor with webhook trigger](#binary-sensor-with-webhook-trigger)
    - [Humidity Sensor](#humidity-sensor)
    - [Temperature Sensor](#temperature-sensor)
  - [Adding an external accessory in the Home app](#adding-an-external-accessory-in-the-home-app)
  - [Webhook Service Configuration](#webhook-service-configuration)
    - [Enable webhook service](#enable-webhook-service)
    - [Enable webhook service with custom port](#enable-webhook-service-with-custom-port)
    - [Update Battery charging state and charge level](#update-battery-charging-state-and-charge-level)
    - [Update Garage Door obstruction detected](#update-garage-door-obstruction-detected)
    - [Update Heater/Cooler temperature sensor](#update-heatercooler-temperature-sensor)
    - [Update Humidifier/Dehumidifier humidity sensor](#update-humidifierdehumidifier-humidity-sensor)
    - [Update Security System triggered state](#update-security-system-triggered-state)
    - [Update Sensor with webhook state](#update-sensor-with-webhook-state)
  - [Creative Uses](#creative-uses)
  - [Mentions](#mentions)
    - [Make Smart Matter](#make-smart-matter)
    - [Edgar’s Home Tech](#edgars-home-tech)
  - [Known Issues](#known-issues)
    - [Issues with Homebridge UI:](#issues-with-homebridge-ui)
    - [Issues with underlying frameworks:](#issues-with-underlying-frameworks)
    - [Issues with HomeKit](#issues-with-homekit)
  - [What if I run into a problem?](#what-if-i-run-into-a-problem)
</details>

## <!-- Thin separator line -->

## About Virtual Accessories For Homebridge

This plugin is inspired by Nick Farina's most excellent 🎸 [`homebridge-dummy`](https://github.com/nfarina/homebridge-dummy) plugin, which formed the backbone of my Apple Home automations. At the time `homebridge-dummy` was no longer being maintained, so I was motivated to create a new solution. Since then `homebridge-dummy` has found a new maintainer and gone through a rewrite, so definitely worth checking out.

But the purpose of this plugin is also to provide a single solution for creating different types of virtual Apple Home accessories. In my automations it has replaced seven separate plugins, each of which provided part of the functionality I needed, and all of which had gone unmaintained or abandoned. It also became annoying to have to figure out which plugin provided what functionality, or managed which accessory, each time I wanted or needed to make a change. The drama!

The downside to a single plugin is trading ease of accessory maintenance for a single point of failure. However, this is work in progress so I will be releasing bug fixes and updates. Also, I will slowly add new accessories and functionality, either as I need them, or, more likely, in response to requests by users who find this plugin useful.

Currently, these are the implemented virtual accessories:

-   **Air Purifier.** Allows you to create a virtual air purifier.
-   **Battery.** Allows you to create a virtual battery service. The "charging state" and "battery level" properties can be set via a [webhook call](#webhook-service-configuration).
-   **Door.** Allows you to create a virtual door.
-   **Doorbell.** Allows you to use a button as a doorbell and have it play a chime on HomePods. Due to [issues with HomeKit](#issues-with-homekit), you will need the free [Eve app](https://www.evehome.com/en-us/eve-app) to control its settings.
-   **Fan.** Allows you to create a virtual fan and set rotation direction and speed.
-   **Filter Maintenance.** Allows you to create a recurring filter maintenance/replacement schedule, with a lifetime up to 30 days.
-   **Garage Door.** Allows you to create a virtual garage door. Generates an Apple Home notification when the accessory's state changes. CarPlay will display the Garage widget on the display when you approach your home. The "obstruction detected" property can be set or reset via a [webhook call](#webhook-service-configuration). If the garage door is stateful, the obstruction detected state also persists across restarts of Homebridge. Per UL 325 safety standards, if the obstruction sensor is triggered and the garage door is open it will remain open. If the garage door is closing, it will stop and reverse back to open. It will operate as normal in all other circumstances.
-   **Heater/Cooler.** Allows you to create a virtual thermostat/AC accessory. You can select heater only, cooler only, or heater + cooler combo. The heater/cooler temperature sensor can be updated via a [webhook call](#webhook-service-configuration). Based on the threshold values, the accessory will switch to the appropriate operating state, according to the supported states.
-   **Humidifier/Dehumidifier.** Allows you to create a virtual humidifier/dehumidifier. You can select humidifier only, dehumidifier only, or humidifier + dehumidifier combo. The humidifier/dehumidifier humidity sensor can be updated via a [webhook call](#webhook-service-configuration). Based on the threshold values, the accessory will switch to the appropriate operating state, according to the supported states.
-   **Lightbulb.** Allows you to create virtual white, white ambiance, color lightbulbs. In the Home app, this can be used as a dimmer switch.
-   **Lock.** Allows you to create a virtual lock. Generates an Apple Home notification when the accessory's state changes. This will also create a HomeKey card in the Wallet app. This card is non-functional as it requires some piece of hardware to complete the loop. Also see the [note below](#issues-with-homekit) regarding issues with HomeKey.
-   **Microphone.** Allows you to create a virtual microphone.
-   **Security System.** Allows you to create a virtual security system. Generates am Apple Home notification when the accessory's state changes. The Security System can be put in a triggered state via a [webhook call](#webhook-service-configuration). A [webhook endpoint](#webhook-service-configuration) is also available for a panic alarm.
-   **Slats.** Allows you to create virtual horizontal or vertical slats with an adjustable tilt angle and swing mode.
-   **Speaker.** Allows you to create a virtual speaker.
-   **Television.** Allows you to create a virtual television.
-   **Valve.** Allows you to create different types of virtual valves: generic, irrigation, shower head, or water faucet.
-   **Window.** Allows you to create a virtual window.
-   **Window Covering.** Allows you to create virtual blinds and shades, optionally with horizontal and/or vertical tilting slats.
-   **Switch.** Allows you to create a number of different types of virtual switches.
    - **Plain old switches.** What it says on the label.
    - **Normally on/off switches.** The default state of the switch can be set to "on" or "off". This is also the default state when Homebridge restarts. If you pair it with a timer, the switch will revert back to the default state when the timer expires.
    - **Stateful switches.** The state of the switch persists across restarts of Homebridge. This includes timed switches.
    - **Switches with companion sensors.** The switch will trigger a companion sensor when it changes state, generating an Apple Home-native notification in the Home app. Selecting a critical sensor type will allow notifications to bypass Focuses like "Do Not Disturb". This is just the easier way of implementing a switch triggered sensor.
    - **Dimmer switches.** To create a dimmer switch use a virtual lightbulb.
    - **Timed switches.** This is a way to introduce timers into Apple Home. The switch will revert back to its default state when the timer expires. If the switch is stateful, the timer will be restored after a restart of Homebridge. While care is taken to restore the timer with the appropriate time correction, **absolute accuracy is not guaranteed and should not be expected**. The accuracy of the restored timer will be affected, among other things, by the hardware and software Homebridge is running on, the number of plugins installed, the order with which the plugins are restored, etc. (see note below)
-   **Binary Sensor.** Allows you to create different types of virtual binary sensors. A binary sensor is a sensor that can have either a triggeredt state or a normal (state retuns a value open or closed). If Activity Notifications are enabled in the Home app, sensors will generate notifications when their state changes in response to a detected event. Some types of notifications, classified as `critical` by Apple Home, are allowed to bypass Focuses like `Do Not Disturb` and some are allowed to appear in CarPlay. Sensors can be activated by different triggers. Currently, the available triggers are:
    - **Cron trigger.** Activates the sensor when the time and date match the schedule described by a standard cron expression (https://crontab.guru/). The sensor resets after a brief delay.
    - **Homebridge Startup trigger.** Actvates the sensor whenever Homebridge (re)starts. The sensor resets after a brief delay.
    - **Host Ping trigger.** Actvates the sensor after a configurable number of failed attempts to ping a network host. The sensor resets when ping is successful.
    - **Sun Events trigger.** Activates the sensor when the selected event happens: sunrise, sunset, and golden hour (for the photographers among us). The sensor resets after a brief delay.
    - **Switch trigger.** To create a switch triggered sensor, create a virtual switch accessory with a companion sensor. This is just the easier way of implementing a switch triggered sensor. A future version may provide the ability to create this pairing as a sensor with a switch trigger.
    - **Webhook trigger.** Triggers the sensor via a [webhook call](#webhook-service-configuration). To reset the sensor, trigger it via another web call. If the sensor is stateful (`"accessoryIsStateful": true`), its state persists across restarts of Homebridge. This is useful for sensors that represent a longer-lived state, such as presence, which would otherwise reset when Homebridge restarts.
-   **Measurement Sensor.** Allows you you to create a virtual measurement sensor. A measurement sensor returns a continuous value, rather than just open/closed. Its value is set via a [webhook call](#webhook-service-configuration). If the sensor is stateful (`"accessoryIsStateful": true`), its last value persists across restarts of Homebridge.
    - **Humidity Meter.** Allows you to create a virtual hygrometer that measures relative humidity. The humidity meter can be updated via a [webhook call](#webhook-service-configuration).
    - **Temperature Meter.** Allows you to create a virtual thermometer that measures temperature. The temperature meter can be updated via a [webhook call](#webhook-service-configuration).
 
- **Timer.** To create a timer, create a timed switch.

> [!NOTE]
> When a timed switch is restored after a restart, if the the time remaining on the timer after correction is 0 seconds (i.e. the timer expired while Homebridge was not running), this would leave the switch in a bad state. So the timer will always be restored to at least 1 second, thus allowing the timer to end, reset the switch to its default state, and the switch flip event to occur in Apple Home for any automations depending on it. This is a tradeoff wherein a late event is preferred to a lost event.

<span align="right">
  <h6>
    
  [Back to top](#top)

  </h6>
</span>

## Installation

You can install this plugin via the Homebridge UI or from the command line by typing:

```
npm install -g homebridge-virtual-accessories
```

> [!IMPORTANT]
> Virtual Accessories For Homebridge has dependencies on platform-native libraries, which get compiled for that particular platform at install time. Therefore you will need to make sure that the platform you are installing this plugin on has the necessary build tools available. The official Homebridge Docker image and the Homebridge Linux (apt) install, both provide all the necessary tools. If you are choosing to install on other platforms, you will require the appropriate technical skills to do the necessary installs. I have neither the capacity nor the hardware to test installs on every platform that Homebridge runs on. Below are platform specific installation notes, which I will update as users of this plugin report issues.

> [!IMPORTANT]
> If you **manually** upgrade or downgrade the Node.js version that Homebridge is running on, you may also need to upgrade or downgrade NPM to the version required by your new Node.js version (please refer to the [Quick Guide: Updating Node.js](https://github.com/justjam2013/homebridge-virtual-accessories/wiki/Quick-Guide:-Updating-Node.js#-table-of-contents) wiki entry). Then you will need to ensure that the platform-native library `raw-socket` is also updated. After updating Node.js (and NPM if needed), run the following commands before restarting Homebridge:
> ```
> npm rebuild @justjam2013/raw-socket --update-binary
> ```

> [!CAUTION]
> Due to Virtual Accessories For Homebridge using platform-native modules, when updating Node.js, if the `raw-socket` module is also not updated (see above), it may cause the plugin to fail to load and Homebridge to delete all of the plugin's accessories. It is therefore **strongly** recommended to toggle the `Keep Accessories Of Uninstalled Plugins` option to on, at least while performing updates. This setting is in the `Settings` screen, `Startup & Environment` section:
> 
> <img src="assets/keepaccessories.png" height="240" />

### Docker

If you are installing Virtual Accessories For Homebridge in the Homebridge Docker image, you will need to add the following lines to `config/startup.sh`:

```
npm rebuild @justjam2013/raw-socket --update-binary
```

This will rebuild the library every time the container is restarted, but it ensures that if the version of Node.js is updated in the Docker image, the platform-native library `raw-socket` will also be updated after the container starts up.

### MacOS

If you are installing Virtual Accessories For Homebridge in a Homebridge instance running on macOS, you will need to ensure that Xcode or the Xcode Command Line Tools are installed. To install Xcode or the Xcode Command Line Tools, use the following command:

```
xcode-select --install
```

### Synology

If you are installing Virtual Accessories For Homebridge in a Homebridge instance running on Synology DSM, you will need to ensure that a build toolchain is installed.

This document provides steps for installing the Entware toolchain and other needed packages: [DSM 7: Enable Compiling Of Native Modules](https://github.com/homebridge/homebridge-syno-spk/wiki/DSM-7:-Enable-Compiling-Of-Native-Modules).

The [Synology DSM 7.2.2 Developer Guide](https://help.synology.com/developer-guide/getting_started/system_requirement.html) provides information to setup the build tools for Synology DSM platforms.

<span align="right">
  <h6>
    
  [Back to top](#top)

  </h6>
</span>

## Configuration

You can configure the plugin from the Homebridge UI, or by ediiting the JSON configuration directly in the Homebridge JSON Config editor.
In the UI, required fields will be marked with an asterisk (*) and you will not be allowed to save the configuration if the required fields are not filled in.

`accessoryID`, `accessoryName`, and `accessoryType` are required fields for all the accessories.

The configuration is validated on startup, so if an accessory is misconfigured, you will see error entries in the logs to help you correct the configuration. The log entries will indicate the misconfigured fields and look something like this:

```
[12/21/2024, 12:35:38 AM] [Virtual Accessories Platform] Skipping accessory. Configuration is invalid: { "accessoryID": "12345", "accessoryName": "My Switch", ... }
[12/21/2024, 12:35:38 AM] [Virtual Accessories Platform] Invalid fields: [switchDefaultState]
```

> [!IMPORTANT]
> `accessoryID` uniquely identifies an accessory and each accessory must have a different value. This is because Apple Home requires a unique and unmodifiable serial number to identify an accessory. The accessory ID acts as a virtual serial number for each accessory that must be unique and unmodifiable. If you do assign the same accessory ID to multiple accessories by mistake, on startup the plugin will skip any accessory that has a duplicate ID and output a message in the logs alerting you to the issue. If you change the value of `accessoryID` after saving the config, Apple Home will interpret the change as the "old" accessory having been deleted and a "new" one added. This will cause the Home app to delete any scenes and automations that use the deleted accessory. Some plugins use the accessory name as the unique ID, which means that you cannot easily change the name. Virtual Accessories For Homebridge uses a dedicated field as the unique ID, allowing you to modify the accessory name, if you so choose to.<p>
I use [random.org](https://www.random.org/) to generate unique IDs. While the plugin only requires 5 digits for the IDs, I use 7-digit values between 1,000,000 and 10,000,000. This provides a range of 9 million possible IDs, which greatly reduces the chances of a duplicate.

> [!NOTE]
> `acccessoryName` is the name that will apppear on the Apple Home tile for the accessory, as well as the accessory header in the plugin config. While a unique name is not required, it is recommended to assign different names to each accessory. As Vitual Accessories For Homebridge uses `accessoryID` as the unique identifier, **you can change the accessory name at any time**, if you so choose to. The name change will be propagated to the Home app.

It is recommended to use the Homebridge UI to configure this plugin, as the requirements may vary based on the property value selections. If you choose to manually create or modify the accessory JSON configurations, the following configurations are references and do not cover all of the different value permutations. Please adjust for your requirements.

<span align="right">
  <h6>
    
  [Back to top](#top)

  </h6>
</span>

## Accessory Configurations

These are example configurations of the virtual accessories and provided for reference only. They are not intended to be exhaustive of all the different permutations and it is recommended that you use the UI to fully explore each accessory's setup.

### Air Purifier

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Air Purifier",
            "accessoryType": "airpurifier",
            "accessoryIsStateful": false,
            "airPurifier": {
                "rotationSpeed": 32
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

### Battery

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Battery",
            "accessoryType": "battery",
            "battery": {
                "isRechargeable": true,
                "lowLevelThreshold": 10
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

### Door

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Blinds",
            "accessoryType": "door",
            "accessoryIsStateful": false,
            "door": {
                "defaultState": "closed",
                "transitionDuration": 3
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

### Doorbell

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Doorbell",
            "accessoryType": "doorbell",
            "doorbell": {
                "volume": 100
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

### Fan

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Fan",
            "accessoryType": "fan",
            "fan": {
                "rotationDirection": "clockwise",
                "rotationSpeed": 80
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

### Filter Maintenance

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Filter Maintenance",
            "accessoryType": "filtermaintenance",
            "filterMaintenance": {
                "lifespan": {
                    "days": 30,
                    "hours": 0,
                    "minutes": 0,
                    "seconds": 0
                }
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```


### Garage Door

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Garage Door",
            "accessoryType": "garagedoor",
            "accessoryIsStateful": false,
            "garageDoor": {
                "defaultState": "closed",
                "transitionDuration": 7
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

### Heater/Cooler (Celsius)

```json
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Heater",
            "accessoryType": "heatercooler",
            "heaterCooler": {
                "type": "auto",
                "temperatureDisplayUnits": "celsius",
                "heatingThresholdCelsius": 20,
                "coolingThresholdCelsius": 25
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
```

### Heater/Cooler (Fahrenheit)

```json
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Heater",
            "accessoryType": "heatercooler",
            "heaterCooler": {
                "type": "auto",
                "temperatureDisplayUnits": "fahrenheit",
                "heatingThresholdFahrenheit": 68,
                "coolingThresholdFahrenheit": 77
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
```

> [!NOTE]
> Internally HomeKit stores temperature values in Celsius and converts to Fahrenheit on the fly, so when values like 70ºF, you may see values displayed like 70.1ºF or 69.9ºF due to conversions between temperature scales. This is unavoidable.

### Humidifier/Dehumidifier

```json
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Humidifier",
            "accessoryType": "humidifierdehumidifier",
            "humidifierDehumidifier": {
                "type": "auto",
                "humidifierThreshold": 40,
                "dehumidifierThreshold": 55
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
```

### Lightbulb

```json
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Lightbulb",
            "accessoryType": "lightbulb",
            "lightbulb": {
                "defaultState": "off",
                "type": "white",
                "brightness": 100
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
```

### Lightbulb (color)

```json
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Lightbulb",
            "accessoryType": "lightbulb",
            "lightbulb": {
                "defaultState": "off",
                "type": "color",
                "colorHex": "#006eff"
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
```

### Lock

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Lock",
            "accessoryType": "lock",
            "accessoryIsStateful": false,
            "lock": {
                "defaultState": "locked",
                "autoSecurityTimeout": 5,
                "walletKeyColor": "tan"
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

### Microphone

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Microphone",
            "accessoryType": "microphone",
            "microphone": {
                "volume": 100
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

### Security System

```json
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Security System",
            "accessoryType": "securitysystem",
            "securitySystem": {
                "hasNightMode": false,
                "defaultState": "disarmed",
                "awayArmingDelay": 60
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
```

### Slats

```json
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Slats",
            "accessoryType": "slats",
            "accessoryIsStateful": true,
            "slats": {
                "slatType": "horizontal",
                "defaultSwingMode": "disabled",
                "defaultTiltAngle": 0
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
```

> [!NOTE]
> The tilt angle is in degrees, from `-90` to `90`, and defaults to `0` if not specified. The slats report `Swinging` while swing mode is enabled and `Fixed` otherwise.

### Speaker

```json
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Speaker",
            "accessoryType": "speaker",
            "speaker": {
                "volume": 40
            }
        }
    ],
```

> [!NOTE]
> A Speaker is an external accessory and must be added separately to the Home app. Follow the instructions below in the
> [Adding an external accessory in the Home app](#adding-an-external-accessory-in-the-home-app) section to finish setting it up.

### Television

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Television",
            "accessoryType": "television",
            "television": {
                "inputs": [
                    "HDMI 1",
                    "HDMI 2"
                ]
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

> [!NOTE]
> A Television is an external accessory and must be added separately to the Home app. Follow the instructions below in the
> [Adding an external accessory in the Home app](#adding-an-external-accessory-in-the-home-app) section to finish setting it up.

### Thermostat

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Thermostat",
            "accessoryType": "thermostat",
            "thermostat": {
                "temperatureDisplayUnits": "celsius",
                "heatingThresholdCelsius": 18,
                "coolingThresholdCelsius": 27,
                "muteLogging": false
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

### Valve

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Valve",
            "accessoryType": "valve",
            "valve": {
                "type": "waterfaucet",
                "duration": 0
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

### Window Covering - Blinds, Shades

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Blinds",
            "accessoryType": "windowcovering",
            "accessoryIsStateful": false,
            "windowCovering": {
                "defaultState": "closed",
                "transitionDuration": 3
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

### Window Covering with tilt - Venetian Blinds

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Venetian Blinds",
            "accessoryType": "windowcovering",
            "accessoryIsStateful": true,
            "windowCovering": {
                "defaultState": "closed",
                "transitionDuration": 3,
                "hasHorizontalTilt": true,
                "defaultHorizontalTiltAngle": 0,
                "hasVerticalTilt": false
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

> [!NOTE]
> Horizontal and vertical tilt are independent and can be enabled separately or together. Tilt angles are in degrees, from `-90` to `90`, and the default tilt angle is `0` if not specified. Tilting is instantaneous: `transitionDuration` only applies to opening and closing.

### Window

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Blinds",
            "accessoryType": "window",
            "accessoryIsStateful": false,
            "window": {
                "defaultState": "closed",
                "transitionDuration": 3
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

### Switch

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Switch",
            "accessoryType": "switch",
            "accessoryIsStateful": false,
            "switch": {
                "defaultState": "off",
                "muteLogging": false
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

### Switch with reset timer

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Switch",
            "accessoryType": "switch",
            "accessoryIsStateful": false,
            "switch": {
                "defaultState": "off",
                "hasResetTimer": true
            },
            "resetTimer": {
                "duration": {
                    "days": 0,
                    "hours": 0,
                    "minutes": 0,
                    "seconds": 10
                },
                "isResettable": true
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

### Switch with random reset timer

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Switch",
            "accessoryType": "switch",
            "accessoryIsStateful": false,
            "switch": {
                "defaultState": "off",
                "hasResetTimer": true
            },
            "resetTimer": {
                "durationIsRandom": true,
                "durationRandomMin": {
                    "days": 0,
                    "hours": 0,
                    "minutes": 5,
                    "seconds": 0
                },
                "durationRandomMax": {
                    "days": 0,
                    "hours": 0,
                    "minutes": 20,
                    "seconds": 0
                },
                "isResettable": true
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

### Switch with companion sensor (sensor triggered on & off by switch state)

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Switch",
            "accessoryType": "switch",
            "accessoryIsStateful": false,
            "switch": {
                "defaultState": "off",
                "hasCompanionSensor": true
            },
            "companionSensor": {
                "name": "My Companion Sensor",
                "type": "contact"
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

### Binary Sensor with ping trigger

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Ping Sensor",
            "accessoryType": "sensor",
            "sensor": {
                "type": "contact",
                "trigger": "ping"
            },
            "pingTrigger": {
                "host": "192.168.0.200",
                "failureRetryCount": 3,
                "interval": 1,
                "isDisabled": false
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

> [!NOTE]
> The value for `host` can be an IPv4 address (192.168.0.1), IPv6 address (2001:0db8:85a3:0000:0000:8a2e:0370:7334), or hostname (www.google.com).

### Binary Sensor with cron trigger

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Cron Sensor",
            "accessoryType": "sensor",
            "sensor": {
                "type": "contact",
                "trigger": "cron"
            },
            "cronTrigger": {
                "pattern": "* * * * *",
                "zoneId": "America/Los_Angeles",
                "disableTriggerEventLogging": false,
                "isDisabled": false
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

### Binary Sensor with cron trigger with start and end datetimes

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Cron Sensor",
            "accessoryType": "sensor",
            "sensor": {
                "type": "contact",
                "trigger": "cron"
            },
            "cronTrigger": {
                "pattern": "* * * * *",
                "zoneId": "America/Los_Angeles",
                "startDateTime": "2024-11-14T19:41:00",
                "endDateTime": "2024-11-30T19:41:00",
                "disableTriggerEventLogging": false,
                "isDisabled": false
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

> [!NOTE]
> A datetime field might omit the seconds, if the value is `00`, so, either of the following are valid and equivalent per ISO standard:
> ```
> "startDateTime": "2024-11-14T19:41:00",
> "startDateTime": "2024-11-14T19:41",
> ```

### Binary Sensor with sun events trigger

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Sunrise trigger",
            "accessoryType": "sensor",
            "sensor": {
                "type": "contact",
                "trigger": "sunevents"
            },
            "sunEventsTrigger": {
                "event": "sunrise",
                "latitude": "37.226148",
                "longitude": "-115.837523",
                "zoneId": "America/Los_Angeles",
                "isDisabled": false
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

### Binary Sensor with webhook trigger

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "1234567",
            "accessoryName": "My Webhook Sensor",
            "accessoryType": "sensor",
            "accessoryIsStateful": false,
            "sensor": {
                "type": "contact",
                "trigger": "webhook"
            },
            "webhookTrigger": {
                "isDisabled": false
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

### Humidity Sensor

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "2837933",
            "accessoryName": "Humidity Meter",
            "accessoryType": "measurement",
            "accessoryIsStateful": false,
            "measurement": {
                "type": "humidity"
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

### Temperature Sensor

```json
{
    "name": "Virtual Accessories Platform",
    "devices": [
        {
            "accessoryID": "5756040",
            "accessoryName": "Temperature Meter",
            "accessoryType": "measurement",
            "accessoryIsStateful": false,
            "measurement": {
                "type": "temperature",
                "temperatureUnits": "fahrenheit"
            }
        }
    ],
    "platform": "VirtualAccessoriesForHomebridge"
}
```

## <!-- Thin separator line -->

> [!NOTE]
> Due to limitations in the current version of one of Homebridge UI's dependencies, the Homebridge UI may save additional fields to the JSON config that may not be relevant to a particular accessory. The JSON config for each individual accessory is validated on startup and extranous fields are ignored. In a future release, the startup validation may perform a config cleanup. However. this does not affect the behavior of the accessories, nor does it hurt to manually remove those fields from the JSON config.

<span align="right">
  <h6>
    
  [Back to top](#top)

  </h6>
</span>

## Adding an external accessory in the Home app

When you create an external accessory and restart Homebridge, you should see a similar message in the logs, with the code required to pair the accessory in the Home app:
> Please add [My *ExtDevice* XXXX] manually in Home app. Setup Code: XXX-XX-XXX

To add an external accessory in the Home app follow these steps:
1. In the Home app, tap the + simbol in the upper left and select `Add accessory` in the dropdown menu
2. In the `Add Accessory` popup, tap `More options...` and you should see the accessory listed in the `NEARBY` section
3. Tap the new accessory you created
4. In the `Uncertified Accessory` modal dialog, tap "Add anyway"
5. In the `Setup Code` popup, enter the setup code provided in the Homebridge logs (see above) and tap `Continue`
6. Finally, tap `Done`

<span align="right">
  <h6>
    
  [Back to top](#top)

  </h6>
</span>

## Webhook Service Configuration

Virtual Accessories For Homebridge includes a webhook service to update accessory sensors via web calls. There are no changes required to individual accessories' configurations. Simply enabling the webhook service will automatically make all supported virtual sensors available. Curently supported accessory endpoints are:

- **Battery charging state and charge level**
- **Garage Door obstruction detected**
- **Humidifier/Dehumidifier humidity sensor.** Updating the humidity sensor will trigger the virtual accessory to switch to the appropriate operating state, based on threshold values and device capabilities.
- **Heater/Cooler temperature sensor.** Updating the temperature sensor will trigger the virtual accessory to switch to the appropriate operating state, based on threshold values and device capabilities.
- **Security System alarm triggered state**
- **Sensors**

> [!NOTE]
> If your environment does not allow you to modify the body of the POST request, check the [Webhook server requests using query parameters](https://github.com/justjam2013/homebridge-virtual-accessories/wiki/Webhook-server-requests-using-query-parameters) wiki page for details on using a custom workaround.

### Enable webhook service

```json
{
    "name": "Virtual Accessories Platform",
    "sensorServer": {
        "enabled": true
    },
}
```

### Enable webhook service with custom port

```json
{
    "name": "Virtual Accessories Platform",
    "sensorServer": {
        "enabled": true,
        "port": "60221"
    },
}
```

> [!NOTE]
> The default port value is `60221`, if no value is specified in the configuratiom. If another service is running on this port, please make sure to select a different port.

Check out the Wiki page [Updating the Humidifier‐Dehumidifier humidity sensor via webhooks](https://github.com/justjam2013/homebridge-virtual-accessories/wiki/Updating-the-Humidifier%E2%80%90Dehumidifier-humidity-sensor-via-webhooks) for detailed steps for setting up a link between a real humidity sensor and the virtual sensor in a virtual humidifer/dehumidifier accessory.

### Update Battery charging state and charge level

To update a Battery charging state and charge level, issue a `POST` request with a raw json payload in the request body. Make sure `Content-Type: application/json` is added to the request headers.

The target URL (replace hostname and port per your setup) will specify the `chargingstate` path:

```
http://localhost:60221/chargingstate
```

The raw json payload will contain the accessory id of the Security System accessory and the charging state and/or the charge level % value:

```json
{
    "id": "1234567",
    "charging": true,
    "charge": 95
}
```

> [!NOTE]
> The JSON payload does not have to provide values for both "charging" and "charge". You can specify "charging" only, "charge" only, or both "charging" and "charge". If you do not want to provide one of the values, leave it out of the JSON payload. Ex:
> ```json
> {
>     "id": "1234567",
>     "charge": 95
> }
> ```

### Update Garage Door obstruction detected

To update a Garage Door obstruction detected, issue a `POST` request with a raw json payload in the request body. Make sure `Content-Type: application/json` is added to the request headers.

The target URL (replace hostname and port per your setup) will specify the `obstruction` path:

```
http://localhost:60221/obstruction
```

The raw json payload will contain the accessory id of the Garage Door accessory and the obstruction value:

```json
{
    "id": "1234567",
    "value": true
}
```

### Update Heater/Cooler temperature sensor

To update a Heater/Cooler temperature sensor, issue a `POST` request with a raw json payload in the request body. Make sure `Content-Type: application/json` is added to the request headers.

The target URL (replace hostname and port per your setup) will specify the `temperature` path:

```
http://localhost:60221/temperature
```

The raw json payload will contain the accessory id of the Heater/Cooler accessory and the temperature value:

```json
{
    "id": "1234567",
    "value": 50
}
```

> [!NOTE]
> The temperature value must be specified in the same temperature units (Celsius or Fahrenheit) as specified by the accessory's configuration.

### Update Humidifier/Dehumidifier humidity sensor

To update a Humidifier/Dehumidifier humidity sensor, issue a `POST` request with a raw json payload in the request body. Make sure `Content-Type: application/json` is added to the request headers.

The target URL (replace hostname and port per your setup) will specify the `humidity` path:

```
http://localhost:60221/humidity
```

The raw json payload will contain the accessory id of the Humidifier/Dehumidifier accessory and the humidity percentage value:

```json
{
    "id": "1234567",
    "value": 35
}
```

### Update Security System triggered state

To update a Security System triggered state, issue a `POST` request with a raw json payload in the request body. Make sure `Content-Type: application/json` is added to the request headers.

The target URL (replace hostname and port per your setup) will specify the `triggeralarm` path:

```
http://localhost:60221/triggeralarm
```

The raw json payload will contain the accessory id of the Security System accessory and the triggered state value:

```json
{
    "id": "1234567",
    "value": true
}
```

The Security System also provides a webhook endpoint for a panic alarm. A normal alarm trigger will not do anything if the alarm is `Disabled`. A panic alarm will set the Security System in a `Triggered` state whether it is `Armed` or `Disarmed`.

The target URL (replace hostname and port per your setup) will specify the `triggerpanic` path:

```
http://localhost:60221/triggerpanic
```

The raw json payload will contain the accessory id of the Security System accessory and the triggered state value:

```json
{
    "id": "1234567",
    "value": true
}
```

> [!NOTE]
> Setting the triggered state value to `false` will not do anything. To get the Security System out of the triggered state you will have to switch it to the `Disarmed` state or any one of the `Armed` modes.

### Update Sensor with webhook state

To update the state of a Sensor with a webhook trigger, issue a `POST` request with a raw json payload in the request body. Make sure `Content-Type: application/json` is added to the request headers.

The target URL (replace hostname and port per your setup) will specify the `triggersensor` path:

```
http://localhost:60221/triggersensor
```

The raw json payload will contain the accessory id of the Sensor accessory and the triggered state value:

```json
{
    "id": "1234567",
    "value": true
}
```

<span align="right">
  <h6>
    
  [Back to top](#top)

  </h6>
</span>

## Creative Uses

I started this plugin as a Homebridge 2.0 ready plugin to replace [homebridge-dummy](https://github.com/nfarina/homebridge-dummy), which, along with six other plugins, formed the backbone of my Apple Home automations. Then I got some really odd requests, like a window covering. Okay ... what the heck are you going to do with a virtual window covering?? Well, the user who requested it wanted to use "Siri open/close .." to control their trash bin, as opposed to "Siri on/off .." as would be required with switches. Yup, "I use [your plugin] for my trash" is what every plugin developer loves to hear! 🤣 <br/>

So here are creative ways people have used this plugin. Maybe they might inspire others.

#

<figure>
    <figcaption>:bulb: Tutorial: How to add a "fake" Thermostat for each of your HomePods</figcaption>
    <p></p>
    <a href="https://www.reddit.com/r/homebridge/comments/1i3xk9w/tutorial_how_to_add_a_fake_thermostat_for_each_of/">
        <img src="assets/creative-ideas/HowToAddAFakeThermostat.png" height="240">
    </a>
</figure>

<span align="right">
  <h6>
    
  [Back to top](#top)

  </h6>
</span>

## Mentions

People using Virtual Accessories For Homebridge!

### Make Smart Matter

Patrick Hunt, the content creator of the [Make Smart Matter](https://www.youtube.com/@MakeSmartMatter) YouTube channel is using Virtual Accessories For Homebridge. His videos are amusing to watch and it's cool to see him use this plugin to solve common day-to-day problems that most people that use Apple Home will encounter at some point.

<a href="https://www.youtube.com/@MakeSmartMatter">
    <img src="assets/mentions/youtube-MakeSmartMatter.png" height="240">
</a>
<p></p>

You can catch a glimpse in the [Introduction to Automations in Apple Home](https://www.youtube.com/watch?v=zspT4lNZ0QE) video at timestamp [7:46](https://www.youtube.com/watch?v=zspT4lNZ0QE&t=466s).

He again uses Virtual Accessories for Homebridge in his latest video, [Dummies for Dummies Who Use the HomePod](https://www.youtube.com/watch?v=US5NCnXidYI).

### Edgar’s Home Tech

Virtual Accessories for Homebridge is one of Edgar's favourite plugins!

<a href="https://www.youtube.com/@EdgarsHomeTech">
    <img src="assets/mentions/youtube-EdgarsHomeTech.png" height="160">
</a>
<p></p>

You can catch a glimpse in the [What I Use Homebridge For (and Why I Love It)](https://www.youtube.com/watch?v=1F2kj-hftkI) video at timestamp [1:16](https://youtu.be/1F2kj-hftkI?t=76).

<span align="right">
  <h6>
    
  [Back to top](#top)

  </h6>
</span>

## Known Issues

#### Issues with Homebridge UI:

-   None currently.

#### Issues with underlying frameworks:

-   There is an issue with checkboxes requiring two clicks to uncheck. A bug report has been opened on the framework repo.
-   There is an issue where some of the settings for the Security System may get saved in the JSON config. This does add some noise, but it does not ater the behavior of the individual accessories.

#### Issues with HomeKit:

-   The volume on the Doorbell accessory does not work. This is a limitation of Homekit. Per the [HomeKit Accessory Protocol specification](https://forum.iobroker.net/assets/uploads/files/1634848447889-apple-spezifikation-homekit.pdf), the Doorbell is `the primary service of the Video Doorbell Profile.` What that means is that a Doorbell should only be added to Apple Home as part of a Video Doorbell and the Home app will not display a standalone Doorbell. This plugin takes advantage of the fact that, although it is not displayed, the Doorbell is still there and the companion switch allows you to interact with it, leading HomeKit to play a chime on the HomePods. Unfortunately, because the Doorbell is not displayed, you cannot configure which HomePod(s) it connects to and you cannot configure the volume. You can set the volume level in the free [Eve app](https://www.evehome.com/en-us/eve-app), however it will not affect the HomePod volume.
-   Some users have reported issues with HomeKey, where the `New Features for Locks` tile keeps displaying in the Home app. Tapping `Set Up Now` causes the tile to close, but the setup popup screen does not display and the `New Features for Locks` tile appears again shortly thereafter. This has been reported as broken since iOS 18 and there are reports that it is still broken in iOS 28. Also it does not appear to affect all users. If you are having issues with it, leave the `HomeKey Color` field set to `None` and this will not setup the HomeKey functionality.

> [!NOTE]
> I considered creating a virtual Video Doorbell accessory, however I ruled it out due to the amount of work required. Also, this functionality is easily implemented with the [Homebridge Camera Ffmpeg](https://github.com/homebridge-plugins/homebridge-camera-ffmpeg) plugin.
> 
> Without a live feed, you will get a black rectangle in the Home app. Here are a few ways that you can display something instead of that black rectangle:
> - Configure it without setting a valid `source` and setting `stillImageSource` to the URL of an image.
> - Configure it by setting `source` to `"-loop 1 -i http://192.168.4.63:8086/image"` (where `http://192.168.4.63:8086/image` is the URL to a still image) and setting `maxFPS` to `1`.
> - Configure it by setting `source` to a live internet traffic cam or nature cam.
>
> I have not done this myself, so please refer to the plugin documentation for any questions.

<span align="right">
  <h6>
    
  [Back to top](#top)

  </h6>
</span>

## What if I run into a problem?

Check the [Wiki](https://github.com/justjam2013/homebridge-virtual-accessories/wiki). Here you will find entries with instructions in the event of breaking updates. I will also post detailed  instructions for using certain functionalities, like the webhook service.

If the Wiki entries do not provide answers to your problem, you can [check the #virtual accessories channel on Discord](https://discord.gg/Z8jmyvb) for any notifications, or [open a bug report or a support request here on GitHub](https://github.com/justjam2013/homebridge-virtual-accessories/issues). Please include log outputs and configuration details to the issue, making sure to remove any sensitive information such as passwords, tokens, etc. The more information you provide, the better I can investigate the issues.

Please open a [Feature Request issue](https://github.com/justjam2013/homebridge-virtual-accessories/issues/new/choose) if you have any enhancement suggestions or any additional functionality that you would like to see added, or comment on an existing issue if one is already open. If the enhancement suggestion fits within the scope of the plugin, I will consider adding it in a future release.

<span align="right">
  <h6>
    
  [Back to top](#top)

  </h6>
</span>
