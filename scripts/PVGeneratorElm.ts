import { CircuitElm } from "./CircuitElm";
import { CircuitXMLDeserializer } from "./CircuitXMLDeserializer";
import { CircuitXMLSerializer } from "./CircuitXMLSerializer";
import { EditInfo } from "./EditInfo";
import { Graphics } from "./Graphics";
import { Locale } from "./Locale";
import type { WireRouter } from "./WireRouter";
import {
    defaultPVGeneratorSettings, pvGeneratorCurrent, pvGeneratorLoadConductance,
    pvGeneratorMaximumPowerPoint, pvGeneratorStamp, validPVGeneratorSettings,
    type PVGeneratorSettings
} from "./LabPVGenerator";

const fields = [
    {key: "openCircuitVoltage", attribute: "pvVoc", label: "Tensión de circuito abierto Voc (V)"},
    {key: "maximumPowerVoltage", attribute: "pvVmp", label: "Tensión en el punto de máxima potencia Vmp (V)"},
    {key: "shortCircuitCurrent", attribute: "pvIsc", label: "Corriente de cortocircuito Isc (A)"},
    {key: "maximumPowerCurrent", attribute: "pvImp", label: "Corriente en el punto de máxima potencia Imp (A)"},
    {key: "irradiance", attribute: "pvIrradiance", label: "Irradiancia (W/m²)"}
] as const;

export class PVGeneratorElm extends CircuitElm {
    private settings = {...defaultPVGeneratorSettings};
    private pendingSettings: PVGeneratorSettings | null = null;
    private previousStamp: ReturnType<typeof pvGeneratorStamp> | null = null;

    constructor(x: number, y: number);
    constructor(x: number, y: number, x2: number, y2: number, flags: number);
    constructor(x: number, y: number, x2?: number, y2?: number, flags?: number) {
        if (x2 === undefined)
            super(x, y);
        else
            super(x, y, x2, y2!, flags!);
    }

    getDumpType(): number { return 1559; }
    getXmlDumpType(): string { return "PVGenerator"; }
    getElmType(): string { return Locale.LS("Generador fotovoltaico"); }
    nonLinear(): boolean { return true; }

    getVoltageDiff(): number { return this.nodes[1].v - this.nodes[0].v; }
    getPower(): number { return -this.getVoltageDiff() * this.getCurrent(); }

    maximumPowerPoint() {
        return pvGeneratorMaximumPowerPoint(this.settings);
    }

    loadConductance(power: number): number {
        return pvGeneratorLoadConductance(this.settings, power);
    }

    dumpXml(doc: Document, elem: Element): void {
        super.dumpXml(doc, elem);
        for (const {key, attribute} of fields)
            CircuitXMLSerializer.dumpAttr(elem, attribute, this.settings[key]);
    }

    undumpXml(xml: CircuitXMLDeserializer): void {
        super.undumpXml(xml);
        const settings = {...defaultPVGeneratorSettings};
        for (const {key, attribute} of fields)
            settings[key] = xml.parseDoubleAttr(attribute, settings[key]);
        this.settings = validPVGeneratorSettings(settings) ? settings : {...defaultPVGeneratorSettings};
    }

    doStep(): void {
        const sim = CircuitElm.sim;
        const voltage = this.getVoltageDiff();
        const stamp = pvGeneratorStamp(this.settings, voltage);
        if (sim.subIterations > 0 && this.previousStamp) {
            // Juzgar la convergencia por la corriente en el último punto
            // resuelto, incluso si el redondeo cambia el tramo en el codo.
            const residual = (stamp.currentSource - this.previousStamp.currentSource) -
                (stamp.conductance - this.previousStamp.conductance) * voltage;
            const tolerance = 1e-8 + 1e-9 * stamp.currentSource;
            if (Math.abs(residual) > tolerance)
                sim.converged = false;
        }

        sim.stampConductance(this.nodes[0], this.nodes[1], stamp.conductance);
        sim.stampCurrentSource(this.nodes[0], this.nodes[1], stamp.currentSource);
        this.previousStamp = stamp;
    }

    calculateCurrent(): void {
        this.current = pvGeneratorCurrent(this.settings, this.getVoltageDiff());
    }

    setPoints(): void {
        super.setPoints();
        this.calcLeads(32);
    }

    addRoutingObstacle(router: WireRouter): void {
        this.addRoutingObstacleWithLeads(router, 12);
    }

    draw(g: Graphics): void {
        if (!this.dn)
            return;

        this.setBbox(this.point1, this.point2, 12);
        this.draw2Leads(g);
        this.setVoltageColor(g, (this.nodes[0].v + this.nodes[1].v) / 2);
        this.setPowerColor(g, false);

        const halfWidth = Math.min(this.dn, 32) / 2;
        const halfHeight = 10;
        g.save();
        g.context.translate((this.point1.x + this.point2.x) / 2, (this.point1.y + this.point2.y) / 2);
        g.context.rotate(Math.atan2(this.dy, this.dx));
        g.setLineWidth(2);
        g.drawRect(-halfWidth, -halfHeight, 2 * halfWidth, 2 * halfHeight);
        g.setLineWidth(1);
        g.drawLine(-halfWidth, 0, halfWidth, 0);
        for (const x of [-halfWidth / 3, halfWidth / 3])
            g.drawLine(x, -halfHeight, x, halfHeight);
        g.restore();

        const negative = this.interpPoint(this.lead1!, this.lead2!, 0, -17);
        const positive = this.interpPoint(this.lead1!, this.lead2!, 1, -17);
        g.setFont(CircuitElm.valueFont);
        this.drawCenteredText(g, "−", negative.x, negative.y, true);
        this.drawCenteredText(g, "+", positive.x, positive.y, true);
        this.updateDotCount();
        if (!this.isCreating()) {
            this.drawDots(g, this.point1, this.lead1!, this.curcount);
            this.drawDots(g, this.point2, this.lead2!, -this.curcount);
        }
        if (this.showValues())
            this.drawValues(g, CircuitElm.getShortUnitText(-this.getPower(), "W"), 23);
        this.drawPosts(g);
    }

    getEditInfo(index: number): EditInfo | null {
        const field = fields[index];
        if (!field)
            return null;

        const edit = new EditInfo(field.label, this.settings[field.key]).setUnitStep();
        return field.key === "irradiance" ? edit.setNonNegative() :
            edit.setPositive().disallowSliders();
    }

    setEditValue(index: number, edit: EditInfo): void {
        const field = fields[index];
        if (!field)
            return;

        const fromDialog = edit.textf !== null;
        const baseSettings = fromDialog && index > 0 ? this.pendingSettings ?? this.settings : this.settings;
        const settings = {...baseSettings, [field.key]: edit.value};
        // El diálogo entrega los campos en orden. Aplicar el conjunto al
        // recibir el último valor para poder editar Voc y Vmp juntos.
        if (fromDialog && field.key !== "irradiance") {
            this.pendingSettings = settings;
            return;
        }
        if (fromDialog)
            this.pendingSettings = null;
        if (validPVGeneratorSettings(settings)) {
            this.settings = settings;
        } else {
            edit.setErrorFieldName("Generador fotovoltaico");
            edit.setError(Locale.LS("Valores FV no válidos: Voc/2 ≤ Vmp < Voc e Isc/2 ≤ Imp ≤ Isc"));
        }
    }

    getInfo(info: string[]): void {
        info[0] = this.getElmType();
        this.getBasicInfo(info);
        info[3] = Locale.LS("P FV = ") + CircuitElm.getUnitText(-this.getPower(), "W");
        info[4] = Locale.LS("Irradiancia = ") + CircuitElm.getUnitText(this.settings.irradiance, "W/m²");
    }
}
