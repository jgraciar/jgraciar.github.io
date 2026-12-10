export interface PVGeneratorSettings {
    openCircuitVoltage: number;
    maximumPowerVoltage: number;
    shortCircuitCurrent: number;
    maximumPowerCurrent: number;
    irradiance: number;
}

export const defaultPVGeneratorSettings: Readonly<PVGeneratorSettings> = {
    openCircuitVoltage: 400,
    maximumPowerVoltage: 320,
    shortCircuitCurrent: 11,
    maximumPowerCurrent: 10,
    irradiance: 1000
};

export function validPVGeneratorSettings(settings: PVGeneratorSettings): boolean {
    const {openCircuitVoltage, maximumPowerVoltage, shortCircuitCurrent,
           maximumPowerCurrent, irradiance} = settings;
    return Object.values(settings).every(Number.isFinite) &&
        maximumPowerVoltage > 0 && openCircuitVoltage > maximumPowerVoltage &&
        maximumPowerVoltage >= openCircuitVoltage / 2 &&
        maximumPowerCurrent > 0 && shortCircuitCurrent >= maximumPowerCurrent &&
        maximumPowerCurrent >= shortCircuitCurrent / 2 && irradiance >= 0 &&
        Number.isFinite(shortCircuitCurrent * (irradiance / 1000) / maximumPowerVoltage) &&
        Number.isFinite(highVoltageBranch(settings).currentSource) &&
        Number.isFinite(maximumPowerVoltage * maximumPowerCurrent * (irradiance / 1000));
}

// La irradiancia escala las corrientes de catálogo, medidas a 1000 W/m².
// Los dos tramos se unen en el punto de máxima potencia. El tramo por
// encima de Voc absorbe corriente, como la unión iluminada en directa.
const shuntConductance = 1e-8;

function highVoltageBranch(settings: PVGeneratorSettings) {
    const {openCircuitVoltage, maximumPowerVoltage, maximumPowerCurrent, irradiance} = settings;
    const slope = maximumPowerCurrent * (irradiance / 1000) /
        (openCircuitVoltage - maximumPowerVoltage);
    return {
        conductance: slope + shuntConductance,
        currentSource: slope * openCircuitVoltage
    };
}

export function pvGeneratorStamp(settings: PVGeneratorSettings, voltage: number) {
    const {maximumPowerVoltage, shortCircuitCurrent, maximumPowerCurrent, irradiance} = settings;
    if (voltage > maximumPowerVoltage)
        return highVoltageBranch(settings);

    const scale = irradiance / 1000;
    const slope = voltage < 0 ? 0 :
        (shortCircuitCurrent - maximumPowerCurrent) * scale / maximumPowerVoltage;
    return {
        conductance: slope + shuntConductance,
        currentSource: shortCircuitCurrent * scale
    };
}

export function pvGeneratorCurrent(settings: PVGeneratorSettings, voltage: number): number {
    const {conductance, currentSource} = pvGeneratorStamp(settings, voltage);
    return currentSource - conductance * voltage;
}

export function pvGeneratorMaximumPowerPoint(settings: PVGeneratorSettings) {
    const voltage = settings.maximumPowerVoltage;
    return {voltage, current: Math.max(0, pvGeneratorCurrent(settings, voltage))};
}

export function pvGeneratorLoadConductance(settings: PVGeneratorSettings, power: number): number {
    if (!Number.isFinite(power) || power <= 0)
        return 0;

    const {voltage, current} = pvGeneratorMaximumPowerPoint(settings);
    if (current === 0)
        return 0;
    if (power >= voltage * current)
        return current / voltage;

    // P = V (I₀ − G V). Elegir la raíz de tensión alta para consumir
    // menos potencia sin arrastrar el campo FV a una tensión baja.
    const {conductance, currentSource} = highVoltageBranch(settings);
    const openVoltage = currentSource / conductance;
    const discriminant = Math.max(0, 1 - 4 * (power / currentSource) / openVoltage);
    const operatingVoltage = openVoltage * (1 + Math.sqrt(discriminant)) / 2;
    return power / operatingVoltage / operatingVoltage;
}
