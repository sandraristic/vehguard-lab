// Illustrative EV model for live demonstrations only; not a calibrated vehicle model.
const CAPACITY_KWH = 75;
const MASS_KG = 1900;
const GRAVITY = 9.81;
const ROLLING_COEFFICIENT = 0.011;
const AIR_DENSITY = 1.225;
const DRAG_AREA = 0.65;
const DRIVE_EFFICIENCY = 0.9;
const REGEN_EFFICIENCY = 0.65;
const MAX_REGEN_KW = 60;
const AUXILIARY_KW = 0.8;
const OFF_AUXILIARY_KW = 0.05;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export const createVehicleEnergy = () => {
  let energy = CAPACITY_KWH * 0.84;
  let temperature = 32;
  let averageConsumption = 19.2; // kWh/100 km; initial illustrative estimate

  return (
    previousSpeed,
    speed,
    dt,
    {
      ambient = 22,
      windSpeed = 0,
      windDirection = "head",
      powered = true,
    } = {},
  ) => {
    const seconds = clamp(dt, 0.001, 0.25);
    const v = (previousSpeed + speed) / 7.2;
    const acceleration = (speed - previousSpeed) / (3.6 * seconds);
    const wind = windSpeed / 3.6;
    const longitudinalAir =
      v +
      (windDirection === "head" ? wind : windDirection === "tail" ? -wind : 0);
    const lateralAir = windDirection === "cross" ? wind : 0;
    const airflow = Math.hypot(longitudinalAir, lateralAir);
    const aerodynamicForce =
      0.5 * AIR_DENSITY * DRAG_AREA * airflow * longitudinalAir;
    const resistance =
      (v > 0 ? MASS_KG * GRAVITY * ROLLING_COEFFICIENT : 0) + aerodynamicForce;
    const wheelPower = ((MASS_KG * acceleration + resistance) * v) / 1000;
    const tractionPower =
      wheelPower >= 0
        ? wheelPower / DRIVE_EFFICIENCY
        : -Math.min(MAX_REGEN_KW, -wheelPower * REGEN_EFFICIENCY);
    // Parked vehicle has no traction power. Report accepted battery power at charge limits.
    const actualTraction = powered ? tractionPower : 0;
    const requestedPower =
      actualTraction + (powered ? AUXILIARY_KW : OFF_AUXILIARY_KW);
    const batteryPower = clamp(
      requestedPower,
      (-(CAPACITY_KWH - energy) * 3600) / seconds,
      (energy * 3600) / seconds,
    );
    energy = clamp(energy - (batteryPower * seconds) / 3600, 0, CAPACITY_KWH);

    // Lumped illustrative thermal response, not a cell-level thermal model.
    const heatRate = powered ? Math.abs(actualTraction) * 0.0008 : 0;
    // Effective thermal coupling: illustrative airflow-dependent cooling, not pack CFD.
    const coolingRate = (1 + Math.min(airflow, 60) / 25) / 600;
    temperature += (heatRate - (temperature - ambient) * coolingRate) * seconds;

    // Distance-weighted smoothing; avoid dividing by nearly zero speed.
    // Estimate future consumption from positive draw only, not instantaneous regen.
    const distance = (v * seconds) / 1000;
    if (v >= 2 && batteryPower > 0) {
      const consumption = clamp((batteryPower / (v * 3.6)) * 100, 8, 100);
      const weight = 1 - Math.exp(-distance / 2);
      averageConsumption += weight * (consumption - averageConsumption);
    }

    // Conditional estimates assuming fixed battery draw and thermal equilibrium.
    const charge = energy / CAPACITY_KWH * 100;
    const batteryDirection = -Math.sign(batteryPower);
    const batterySeconds = Math.abs(batteryPower) > 1e-6 && charge + batteryDirection >= 0 && charge + batteryDirection <= 100
      ? CAPACITY_KWH * 0.01 * 3600 / Math.abs(batteryPower) : null;
    const equilibrium = ambient + heatRate / coolingRate;
    const difference = equilibrium - temperature;
    const temperatureSeconds = Math.abs(difference) > 1
      ? -Math.log1p(-1 / Math.abs(difference)) / coolingRate : null;
    return {
      batteryChange: { seconds: batterySeconds, direction: batteryDirection },
      temperatureChange: { seconds: temperatureSeconds, direction: Math.sign(difference) },
      acceleration,
      batteryPower,
      regeneration: powered ? Math.max(0, -batteryPower) : 0,
      consumption: averageConsumption,
      airflow: airflow * 3.6,
      aerodynamicForce,
      battery: (energy / CAPACITY_KWH) * 100,
      temperature,
      range: (energy / averageConsumption) * 100,
    };
  };
};
