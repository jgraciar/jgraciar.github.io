// Inversor FV para prácticas. Conexión a red: fuente de corriente que
// sigue automáticamente una fuente sinusoidal CA conectada al mismo N.
// Aislada: fuente de tensión regulada con una resistencia serie equivalente.
// En modo conectado toma potencia de las entradas CC, con prioridad FV.
// Modelo promediado para prácticas, sin pérdidas de conversión ni carga de batería.
// Los atributos pvP/pvQ/pvV/pvF/pvPhase antiguos se mantienen compatibles.
import { CurrentElm } from "./CurrentElm";
import { VoltageElm } from "./VoltageElm";
import { BatteryElm } from "./BatteryElm";
import { PVGeneratorElm } from "./PVGeneratorElm";
import { CircuitElm } from "./CircuitElm";
import { SimulationManager } from "./SimulationManager";
import { EditInfo } from "./EditInfo";
import { Locale } from "./Locale";
import { Graphics } from "./Graphics";
import { Font } from "./Font";
import { Point } from "./Point";
import type { WireRouter } from "./WireRouter";
import { LabPowerMeasurement } from "./LabPowerMeasurement";
import { Choice } from "./Choice";
import { StringTokenizer } from "./StringTokenizer";
import { CircuitXMLSerializer } from "./CircuitXMLSerializer";
import { CircuitXMLDeserializer } from "./CircuitXMLDeserializer";
import {
    gridFollowingCurrent, commercialPVPower,
    islandOutputResistance, islandReferenceVoltage,
    inverterCurrentDisplay, type PVCurrentReadMode
} from "./LabPVInverter";

type GridReference={voltageRms:number;frequency:number;phase:number};
type DCSource = PVGeneratorElm | BatteryElm | VoltageElm;

const PV_POSITIVE = 2;
const BATTERY_POSITIVE = 4;
const OPEN_RESISTANCE = 1e8;

export class PVInverterElm extends CurrentElm {
    private static readonly dcLabels = ["FV+", "FV−", "BAT+", "BAT−"];
    private static readonly reverseDcSides = 1 << 16;
    private static readonly symbolHalfHeight = 36;
    private static readonly labelFont = new Font("SansSerif", 0, 10);
    private symbolCenter = new Point();
    private symbolHalfWidth = 0;
    private symbolAngle = 0;
    private dcPosts: Point[] = [];
    private dcLeads: Point[] = [];
    private dcLabelPositions: Point[] = [];
    power:number=3000;             // P solicitada; atributo XML heredado
    reactivePower:number=0;        // compatibilidad con pvQ heredado
    voltageRms:number=230;         // solo editable en aislada
    frequency:number=50;          // solo editable en aislada
    phaseDegrees:number=0;        // solo editable en aislada
    mode:"grid"|"island"="grid";
    inputMode: "manual" | "connected" = "manual";
    powerEntry:"P"|"S"="P";
    operatingS:number=3000;
    powerFactor:number=1;
    reactiveSense:"inductivo"|"capacitivo"="inductivo";
    ratedApparent:number=5500;
    ratedActive:number=5000;
    advancedReactive:boolean=false;
    legacyReactive:boolean=false;
    currentReadMode:PVCurrentReadMode=0;
    private readonly currentSamples=new LabPowerMeasurement();
    private pvSource: DCSource | null = null;
    private batterySource: DCSource | null = null;
    private pvConductance = 0;
    private batteryConductance = 0;
    private pvPower = 0;
    private batteryPower = 0;
    private connectedGridReference: GridReference | null = null;
    private connectedGridPower = 0;
    private islandVoltageScale = 0;
    private islandLoadPower = 0;

    constructor(x:number,y:number);
    constructor(x:number,y:number,x2:number,y2:number,f:number,st:StringTokenizer);
    constructor(x:number,y:number,x2?:number,y2?:number,f?:number,st?:StringTokenizer){
        if(x2===undefined)super(x,y);
        else {
            super(x,y,x2,y2!,f!,st!);
            if(st){
                this.power=Number(st.nextToken());
                this.reactivePower=Number(st.nextToken());
                this.voltageRms=Number(st.nextToken());
                this.frequency=Number(st.nextToken());
                this.phaseDegrees=Number(st.nextToken());
                this.operatingS=Math.hypot(this.power,this.reactivePower);
                this.ratedApparent=Math.max(5500,this.operatingS);
                this.ratedActive=Math.max(5000,Math.max(0,this.power));
                this.powerFactor=this.operatingS>0?
                    Math.abs(this.power)/this.operatingS:1;
                this.legacyReactive=this.reactivePower!==0;
            }
        }
    }
    getDumpType():number{return 1555;}
    getXmlDumpType():string{return "PVInverter";}
    getElmType():string{return Locale.LS("Inversor fotovoltaico FV");}

    getPostCount(): number { return 6; }
    getPost(n: number): Point | null {
        return n < 2 ? super.getPost(n) : this.dcPosts[n - 2] ?? null;
    }
    getNumHandles(): number { return 2; }
    getDragLength(): number { return 96; }

    getMouseDistance(x: number, y: number): number {
        return this.dcPosts.reduce((distance, post) =>
            Math.min(distance, (x - post.x) ** 2 + (y - post.y) ** 2),
            super.getMouseDistance(x, y));
    }

    setPoints(): void {
        super.setPoints();
        this.symbolCenter = new Point((this.x + this.x2) / 2, (this.y + this.y2) / 2);
        this.symbolAngle = Math.atan2(this.dy, this.dx);
        this.symbolHalfWidth = Math.min(34, this.dn * 0.42);
        this.calcLeads(this.symbolHalfWidth * 2);

        const grid = 16;
        // El margen evita que un giro deje un punto casi en el punto medio
        // de la cuadrícula al lado incorrecto por redondeo de coma flotante.
        const snapOffset = (offset: number) =>
            Math.sign(offset) * Math.round(Math.abs(offset) / grid + 1e-9) * grid;
        const reverse = this.hasFlag(PVInverterElm.reverseDcSides) ? -1 : 1;
        const halfHeight = PVInverterElm.symbolHalfHeight;
        const labelInside = this.symbolHalfWidth >= 22;
        // Los dos bornes CA conservan sus coordenadas guardadas. Los nuevos
        // bornes CC se alinean con la cuadrícula a partir del primer borne CA.
        for (let i = 0; i < PVInverterElm.dcLabels.length; i++) {
            const side = i < 2 ? -reverse : reverse;
            const column = i % 2 === 0 ? -1 : 1;
            const post = this.symbolPoint(column * grid, side * 3 * grid);
            this.dcPosts[i] = new Point(
                this.x + snapOffset(post.x - this.x),
                this.y + snapOffset(post.y - this.y)
            );
            const leadX = column * Math.min(grid, this.symbolHalfWidth * 0.65);
            this.dcLeads[i] = this.symbolPoint(leadX, side * halfHeight);
            this.dcLabelPositions[i] = labelInside
                ? this.symbolPoint(column * 16, side * (halfHeight - 14))
                : this.symbolPoint(column * 27, side * (halfHeight + 9));
        }

        this.setBbox(this.x, this.y, this.x2, this.y2);
        for (const edge of [-1, 1]) {
            this.adjustBbox(
                this.symbolPoint(edge * this.symbolHalfWidth, -halfHeight),
                this.symbolPoint(edge * this.symbolHalfWidth, halfHeight)
            );
        }
        this.dcPosts.forEach(post => this.adjustBbox(post, post));
    }

    private symbolPoint(along: number, across: number): Point {
        const cos = Math.cos(this.symbolAngle);
        const sin = Math.sin(this.symbolAngle);
        return new Point(
            this.symbolCenter.x + along * cos - across * sin,
            this.symbolCenter.y + along * sin + across * cos
        );
    }

    flipX(center2: number, count: number): void {
        this.flags ^= PVInverterElm.reverseDcSides;
        super.flipX(center2, count);
    }

    flipY(center2: number, count: number): void {
        this.flags ^= PVInverterElm.reverseDcSides;
        super.flipY(center2, count);
    }

    flipXY(xmy: number, count: number): void {
        this.flags ^= PVInverterElm.reverseDcSides;
        super.flipXY(xmy, count);
    }

    addRoutingObstacle(router: WireRouter): void {
        super.addRoutingObstacle(router);
        const width = this.symbolHalfWidth;
        const height = PVInverterElm.symbolHalfHeight;
        router.addObstacle([
            this.symbolPoint(-width, -height), this.symbolPoint(-width, height),
            this.symbolPoint(width, -height), this.symbolPoint(width, height)
        ]);
    }

    private operation(connectedPower?: number){
        if(connectedPower === undefined && this.legacyReactive){
            const s=Math.hypot(this.power,this.reactivePower);
            const scale=s>this.ratedApparent?this.ratedApparent/s:1;
            return {p:this.power*scale,q:this.reactivePower*scale,s:s*scale,
                    limited:scale<1};
        }
        return commercialPVPower({
            entry:connectedPower === undefined ? this.powerEntry : "P",
            value:connectedPower ?? (this.powerEntry==="P"?this.power:this.operatingS),
            cosPhi:this.powerFactor || 1,sense:this.reactiveSense,
            ratedApparent:this.ratedApparent,
            ratedActive:this.ratedActive
        });
    }
    // Detecta el generador CA que comparte la referencia de neutro.
    // Cuando hay varias fases en la misma red, selecciona la fase de
    // la fuente físicamente más próxima a la salida del inversor.
    // NO es un PLL dinámico; solo fuentes senoidales VoltageElm.
    private gridReference():GridReference|null{
        const sim=SimulationManager.theSim;
        if(!sim||!this.nodes||this.nodes.length<2)return null;
        const output=this.getPost(1);
        const candidates=sim.elmList.filter((e:any)=>
            e instanceof VoltageElm &&
            e.waveform===VoltageElm.WF_AC &&
            e.frequency>0 && e.maxVoltage>0 &&
            e.nodes?.length>=2 &&
            (e.nodes[0]===this.nodes[0]||e.nodes[1]===this.nodes[0])
        ) as VoltageElm[];
        if(!candidates.length)return null;
        candidates.sort((a,b)=>{
            const rank=(source:VoltageElm)=>{
                // Comparar las bornas de FASE, no las de neutro.
                // Cuando L1, L2 y L3 comparten N, comparar el extremo
                // del neutro puede sincronizar L2 con la fuente de L1.
                const phasePost=source.nodes[1]===this.nodes[0]?0:1;
                const post=source.getPost(phasePost);
                return (post&&output?
                    Math.abs(post.y-output.y)*100+Math.abs(post.x-output.x):1e9);
            };
            return rank(a)-rank(b);
        });
        const source=candidates[0];
        const normal=source.nodes[1]===this.nodes[0];
        return {
            voltageRms:Math.abs(source.maxVoltage)/Math.SQRT2,
            frequency:source.frequency,
            phase:source.phaseShift-2*Math.PI*source.frequency*source.freqTimeZero+
                (normal?0:Math.PI)
        };
    }

    getConnection(a: number, b: number): boolean {
        return (a < 2 || this.inputMode === "connected") &&
            Math.floor(a / 2) === Math.floor(b / 2);
    }

    getCurrentIntoNode(n: number): number {
        if (n < 2) return n === 0 ? -this.current : this.current;
        const positive = n < BATTERY_POSITIVE ? PV_POSITIVE : BATTERY_POSITIVE;
        const conductance = positive === PV_POSITIVE ? this.pvConductance : this.batteryConductance;
        const current = this.dcVoltage(positive) * conductance;
        return n === positive ? -current : current;
    }

    canViewInScope(): boolean { return true; }
    nonLinear(): boolean { return this.inputMode === "connected"; }

    setParentList(elements: CircuitElm[]): void {
        if (this.inputMode !== "connected") return;
        // El análisis unifica los nodos unidos por cables antes de este paso.
        const findSource = (positive: number) => elements.find((element): element is DCSource =>
            (element instanceof PVGeneratorElm && positive === PV_POSITIVE ||
                element instanceof BatteryElm && positive === BATTERY_POSITIVE ||
                element instanceof VoltageElm && element.waveform === VoltageElm.WF_DC) &&
            element.getPostCount() === 2 &&
            element.nodes[1] === this.nodes[positive] &&
            element.nodes[0] === this.nodes[positive + 1] &&
            this.nodes[positive] !== this.nodes[positive + 1]) ?? null;
        const pvSource = findSource(PV_POSITIVE);
        const batterySource = findSource(BATTERY_POSITIVE);
        if (pvSource !== this.pvSource || batterySource !== this.batterySource)
            this.clearInputState();
        this.pvSource = pvSource;
        this.batterySource = batterySource;
    }

    private clearInputState(): void {
        this.pvConductance = this.batteryConductance = 0;
        this.pvPower = this.batteryPower = 0;
        this.connectedGridReference = null;
        this.connectedGridPower = this.islandVoltageScale = this.islandLoadPower = 0;
        this.currentSamples.clear();
    }

    reset(): void {
        super.reset();
        this.clearInputState();
    }

    private dcVoltage(positive: number): number {
        return this.nodes[positive].v - this.nodes[positive + 1].v;
    }

    private islandVoltage(time: number, scale: number): number {
        return scale * islandReferenceVoltage({
            voltageRms: this.voltageRms, frequency: this.frequency, ratedApparent: this.ratedApparent
        }, time);
    }

    private dcSourceModel(source: DCSource | null) {
        if (source instanceof PVGeneratorElm) {
            const mpp = source.maximumPowerPoint();
            return { available: mpp.voltage * mpp.current, voltage: mpp.voltage, resistance: 0 };
        }
        const voltage = source instanceof BatteryElm && source.soc > 0 ?
            source.getVoltageForSoc(source.soc) : source instanceof VoltageElm ? source.getVoltage() : 0;
        const resistance = source instanceof BatteryElm ? source.r0 + source.r1 :
            source instanceof VoltageElm ? source.internalResistance : 0;
        // Se dimensiona la carga en la rama de alta tensión del equivalente CC.
        let available = 0;
        if (voltage > 0) available = resistance > 0 ? voltage ** 2 / (4 * resistance) : Infinity;
        return { available, voltage, resistance };
    }

    private inputConductance(source: DCSource | null, power: number, voltage: number, resistance: number): number {
        if (power <= 0) return 0;
        if (source instanceof PVGeneratorElm) return source.loadConductance(power);
        const loadedVoltage = (voltage + Math.sqrt(Math.max(0, voltage ** 2 - 4 * resistance * power))) / 2;
        return power / loadedVoltage ** 2;
    }

    startIteration(): void {
        if (this.inputMode !== "connected") return;
        this.connectedGridReference = this.mode === "grid" ? this.gridReference() : null;
        const pv = this.dcSourceModel(this.pvSource);
        const battery = this.dcSourceModel(this.batterySource);
        const limit = this.mode === "grid" ? this.operation(this.ratedActive).p :
            Math.min(this.ratedActive, this.ratedApparent);
        const available = Math.min(limit, pv.available + battery.available);
        let demand = 0;
        if (this.mode === "island") {
            demand = Math.min(available, Math.max(0, this.islandLoadPower));
            this.islandVoltageScale = available > 0 ?
                Math.sqrt(available / Math.max(available, this.islandLoadPower)) : 0;
        } else if (this.connectedGridReference) {
            demand = available;
        }
        const pvDemand = Math.min(demand, pv.available);
        this.pvConductance = this.inputConductance(this.pvSource, pvDemand, pv.voltage, pv.resistance);
        this.batteryConductance = this.inputConductance(this.batterySource, demand - pvDemand, battery.voltage, battery.resistance);
        this.connectedGridPower = Math.min(demand, this.pvPower + this.batteryPower);
    }

    dumpXml(doc:Document,elem:Element):void{
        super.dumpXml(doc,elem);
        const op=this.operation();
        CircuitXMLSerializer.dumpAttr(elem,"pvP",
            this.mode === "grid" && this.inputMode === "manual" ? op.p : this.power);
        CircuitXMLSerializer.dumpAttr(elem,"pvQ",this.mode==="grid"?op.q:0);
        CircuitXMLSerializer.dumpAttr(elem,"pvV",this.voltageRms);
        CircuitXMLSerializer.dumpAttr(elem,"pvF",this.frequency);
        CircuitXMLSerializer.dumpAttr(elem,"pvPhase",this.phaseDegrees);
        elem.setAttribute("pvMode",this.mode);
        if (this.inputMode === "connected") elem.setAttribute("pvInput", this.inputMode);
        // 0 = RMS predeterminado; 2 = instantánea (compatibilidad con XML).
        if(this.currentReadMode!==0)
            CircuitXMLSerializer.dumpAttr(elem,"pvIView",this.currentReadMode);
        elem.setAttribute("pvSet",this.powerEntry);
        CircuitXMLSerializer.dumpAttr(elem,"pvSnom",this.ratedApparent);
        CircuitXMLSerializer.dumpAttr(elem,"pvPnom",this.ratedActive);
        CircuitXMLSerializer.dumpAttr(elem,"pvSvalue",this.operatingS);
        elem.setAttribute("pvSense",this.reactiveSense);
        if(this.advancedReactive)elem.setAttribute("pvQmode","advanced");
        // Los XML antiguos con Q libre se siguen leyendo correctamente.
        if(!this.legacyReactive)
            CircuitXMLSerializer.dumpAttr(elem,"pvCos",this.powerFactor);
    }
    undumpXml(xml:CircuitXMLDeserializer):void{
        super.undumpXml(xml);
        this.power=xml.parseDoubleAttr("pvP",this.power);
        this.reactivePower=xml.parseDoubleAttr("pvQ",this.reactivePower);
        this.voltageRms=xml.parseDoubleAttr("pvV",this.voltageRms);
        this.frequency=xml.parseDoubleAttr("pvF",this.frequency);
        this.phaseDegrees=xml.parseDoubleAttr("pvPhase",this.phaseDegrees);
        const a=xml.currentXmlElement;
        this.mode=a.getAttribute("pvMode")==="island"?"island":"grid";
        this.inputMode = a.getAttribute("pvInput") === "connected" ? "connected" : "manual";
        const readMode=xml.parseIntAttr("pvIView",0);
        this.currentReadMode=readMode===2?2:0; // El antiguo 1 vuelve a RMS.
        this.clearInputState();
        this.powerEntry=a.getAttribute("pvSet")==="S"?"S":"P";
        this.operatingS=xml.parseDoubleAttr("pvSvalue",
            Math.hypot(this.power,this.reactivePower));
        this.ratedApparent=xml.parseDoubleAttr("pvSnom",
            Math.max(5500,Math.hypot(this.power,this.reactivePower)));
        this.ratedActive=xml.parseDoubleAttr("pvPnom",
            Math.max(5000,Math.max(this.power,0)));
        this.reactiveSense=a.getAttribute("pvSense")==="capacitivo"||
            (this.reactivePower<0&&a.getAttribute("pvSense")==null)
            ?"capacitivo":"inductivo";
        const pf=a.getAttribute("pvCos");
        this.legacyReactive=pf==null&&this.reactivePower!==0;
        this.advancedReactive=a.getAttribute("pvQmode")==="advanced";
        this.powerFactor=pf==null?
            (this.operatingS>0?Math.abs(this.power)/this.operatingS:1):
            xml.parseDoubleAttr("pvCos",1);
        if(!Number.isFinite(this.powerFactor)||this.powerFactor<=0||
           this.powerFactor>1)this.powerFactor=this.legacyReactive?0:1;
    }
    // No heredar la comprobación de trayectoria de CurrentElm: en aislada
    // se permiten cargas desconectadas (tensión en vacío sin intensidad).
    validate():boolean{return true;}
    // En aislada, la corriente no se puede calcular con la tensión del
    // paso anterior: debe utilizar la tensión resuelta en el paso actual.
    // CircuitJS invoca calculateCurrent() al actualizar los nodos.
    calculateCurrent():void{
        if(this.mode!=="island")return;
        const sim=SimulationManager.theSim;
        if(!sim||!this.nodes||this.nodes.length<2)return;
        const scale = this.inputMode === "connected" ? this.islandVoltageScale : 1;
        if (scale === 0) {
            this.current = 0;
            return;
        }
        const ref = this.islandVoltage(sim.t, scale);
        this.current=(ref-this.getVoltageDiff())/
            islandOutputResistance(this);
    }
    stamp():void{
        const sim=SimulationManager.theSim;
        // Impedancia auxiliar cuando la salida o una entrada queda en vacío.
        const outputResistance = this.mode === "island" && this.inputMode === "manual" ?
            islandOutputResistance(this) : OPEN_RESISTANCE;
        sim.stampResistor(this.nodes[0], this.nodes[1], outputResistance);
        if (this.inputMode === "connected") {
            sim.stampResistor(this.nodes[PV_POSITIVE], this.nodes[PV_POSITIVE + 1], OPEN_RESISTANCE);
            sim.stampResistor(this.nodes[BATTERY_POSITIVE], this.nodes[BATTERY_POSITIVE + 1], OPEN_RESISTANCE);
        }
    }
    doStep():void{
        const sim=SimulationManager.theSim;
        const connected = this.inputMode === "connected";
        if (connected) {
            sim.stampConductance(this.nodes[PV_POSITIVE], this.nodes[PV_POSITIVE + 1], this.pvConductance);
            sim.stampConductance(this.nodes[BATTERY_POSITIVE], this.nodes[BATTERY_POSITIVE + 1], this.batteryConductance);
        }
        if(this.mode==="island"){
            const scale = connected ? this.islandVoltageScale : 1;
            if (scale === 0) return;
            const ref = this.islandVoltage(sim.t, scale);
            const resistance=islandOutputResistance(this);
            if (connected) sim.stampConductance(this.nodes[0], this.nodes[1], 1 / resistance);
            sim.stampCurrentSource(this.nodes[0],this.nodes[1],ref/resistance);
            return;
        }
        const ref = connected ? this.connectedGridReference : this.gridReference();
        if(!ref){this.current=0;return;}
        const op = this.operation(connected ? this.connectedGridPower : undefined);
        // La corriente almacenada debe llevar el MISMO signo que la fuente
        // Norton estampada, para que CircuitJS calcule correctamente las
        // corrientes en los conductores y sus bolitas de circulación.
        this.current=-gridFollowingCurrent({
            voltageRms:ref.voltageRms,frequency:ref.frequency,
            power:op.p,reactivePower:op.q,phase:ref.phase,time:sim.t
        });
        sim.stampCurrentSource(this.nodes[0],this.nodes[1],this.current);
    }
    // Se registra la corriente efectivamente calculada por CircuitJS en cada
    // paso, no un valor nominal deducido de P/S. También funciona en aislada.
    stepFinished():void{
        super.stepFinished();
        const sim=SimulationManager.theSim;
        if (!sim) return;
        this.currentSamples.add(sim.t, 0, this.getCurrent());
        if (this.inputMode !== "connected") return;
        this.pvPower = Math.max(0, this.dcVoltage(PV_POSITIVE)) ** 2 * this.pvConductance;
        this.batteryPower = Math.max(0, this.dcVoltage(BATTERY_POSITIVE)) ** 2 * this.batteryConductance;
        if (this.mode === "island" && this.islandVoltageScale > 0) {
            // Estima la demanda activa a tensión nominal. El promedio evita
            // que la potencia alternante de las cargas module la salida.
            const power = this.getVoltageDiff() * this.current / this.islandVoltageScale ** 2;
            const weight = -Math.expm1(-sim.timeStep * this.frequency / 5);
            this.islandLoadPower += weight * (power - this.islandLoadPower);
        }
    }
    // Al igual que el resto de componentes de CircuitJS, el inversor
    // dibuja su lectura solo cuando está activado "Mostrar valores".
    // La magnitud es RMS por defecto, no la muestra instantánea.
    private displayedCurrent(){
        const frequency=this.mode==="island"?this.frequency:
            (this.gridReference()?.frequency??this.frequency);
        return inverterCurrentDisplay(
            this.currentSamples,this.currentReadMode,frequency);
    }
    draw(g:Graphics):void{
        this.draw2Leads(g);
        for (let i = 0; i < this.dcPosts.length; i++) {
            this.setVoltageColor(g, this.nodes[i + 2].v);
            CircuitElm.drawThickLine(g, this.dcPosts[i], this.dcLeads[i]);
        }
        this.setVoltageColor(g,(this.nodes[0].v+this.nodes[1].v)/2);
        this.setPowerColor(g,false);

        const ctx = g.context;
        const halfWidth = this.symbolHalfWidth;
        const halfHeight = PVInverterElm.symbolHalfHeight;
        g.save();
        ctx.translate(this.symbolCenter.x, this.symbolCenter.y);
        ctx.rotate(this.symbolAngle);
        ctx.lineWidth = 2;
        ctx.strokeRect(-halfWidth, -halfHeight, 2 * halfWidth, 2 * halfHeight);
        // Símbolo de conversión CC/CA: diagonal, línea continua y discontinua,
        // y una onda sinusoidal en el lado de CA.
        ctx.scale(Math.min(1, halfWidth / 30), 0.65);
        g.drawLine(-10, 9, 10, -9);
        g.drawLine(-23, -4, -10, -4);
        g.drawLine(-23, 1, -20, 1);
        g.drawLine(-18, 1, -15, 1);
        g.drawLine(-13, 1, -10, 1);
        ctx.beginPath();
        ctx.moveTo(10, 2);
        ctx.bezierCurveTo(13, -7, 16, -7, 17, 2);
        ctx.bezierCurveTo(19, 11, 22, 11, 25, 2);
        ctx.stroke();
        g.restore();

        g.setFont(PVInverterElm.labelFont);
        for (let i = 0; i < this.dcLabelPositions.length; i++) {
            const label = this.dcLabelPositions[i];
            this.drawCenteredText(g, PVInverterElm.dcLabels[i], label.x, label.y, true);
        }
        const neutralLabel = this.symbolPoint(-halfWidth - 7, -7);
        const lineLabel = this.symbolPoint(halfWidth + 7, -7);
        this.drawCenteredText(g, "N", neutralLabel.x, neutralLabel.y, true);
        this.drawCenteredText(g, "L", lineLabel.x, lineLabel.y, true);

        this.updateDotCount();
        if (!this.isCreating()) {
            this.drawDots(g, this.point1, this.lead1!, this.curcount);
            const secondLeadOffset = -(this.dn / 2 + halfWidth);
            this.drawDots(g, this.lead2!, this.point2, this.addCurCount(this.curcount, secondLeadOffset));
        }
        if(this.showValues()){
            const measure=this.displayedCurrent();
            const unit=this.currentReadMode===0?"A(rms)":"A";
            const value=measure.value===null?"…":
                CircuitElm.getUnitTextWithScale(
                    measure.value,unit,CircuitElm.SCALE_AUTO);
            const phase = this.symbolPoint(halfWidth + 8, 0);
            const mostlyVertical = Math.abs(this.dy) > Math.abs(this.dx);
            g.setColor(CircuitElm.whiteColor);
            g.setFont(CircuitElm.valueFont);
            this.drawCenteredText(g, value, phase.x + (mostlyVertical ? 8 : 0),
                phase.y - (mostlyVertical ? 0 : 13), !mostlyVertical);
        }
        this.drawPosts(g);
    }
    private currentReadSelector():EditInfo{
        return this.option("Lectura de intensidad",
            ["Eficaz RMS (por defecto)","Instantánea i(t)"],
            this.currentReadMode===2?1:0);
    }
    private inputSelector(): EditInfo {
        return this.option("Origen de la alimentación CC", ["Datos introducidos", "Elementos conectados"],
            this.inputMode === "manual" ? 0 : 1);
    }
    private option(label:string,items:string[],selected:number):EditInfo{
        const e=new EditInfo(label,selected,-1,-1);
        e.choice=new Choice();
        items.forEach(item=>e.choice!.add(item));
        e.choice.select(selected);
        return e;
    }
    getEditInfo(n:number):EditInfo|null{
        if(n===0)return this.option("Tipo de inversor",
            ["Conexión a red (U/f automáticas)","Fotovoltaica aislada"],this.mode==="grid"?0:1);
        if (n === 1) return new EditInfo("Potencia activa nominal Pn (W)", this.ratedActive, 0, 0);
        if (n === 2) return new EditInfo("Potencia aparente máxima Smax (VA)", this.ratedApparent, 0, 0);
        if(this.mode==="island"){
            if(n===3)return new EditInfo("Tensión de salida U RMS (V, fase-N)",
                this.voltageRms,0,0);
            if(n===4)return new EditInfo("Frecuencia de salida (Hz)",this.frequency,0,0);
            if(n===5)return this.currentReadSelector();
            if (n === 6) return this.inputSelector();
            return null;
        }
        if (n === 3) return this.inputMode === "connected" ? this.inputSelector() :
            new EditInfo("Potencia FV activa actual P (W)", this.power, 0, 0);
        if (n === 4) return this.currentReadSelector();
        if (n === 5) return EditInfo.createCheckbox(
            "Regulación avanzada de cos φ (por defecto 1)",
            this.advancedReactive);
        if (this.inputMode === "manual" && n === (this.advancedReactive ? 8 : 6))
            return this.inputSelector();
        if(!this.advancedReactive)return null;
        if (n === 6) return new EditInfo("cos φ de consigna",this.powerFactor,
            0.8,1).setDimensionless();
        if (n === 7) return this.option("Sentido de potencia reactiva",
            ["Inductivo","Capacitivo"],this.reactiveSense==="inductivo"?0:1);
        return null;
    }
    setEditValue(n:number,ei:EditInfo):void{
        if(n===0&&ei.choice){
            const next=ei.choice.getSelectedIndex()===1?"island":"grid";
            if(next!==this.mode){
                this.mode=next;
                this.legacyReactive=false;
                this.clearInputState();
                ei.newDialog=true;
            }
            return;
        }
        const inputOption = this.mode === "island" ? 6 : this.inputMode === "connected" ? 3 :
            this.advancedReactive ? 8 : 6;
        if (n === inputOption && ei.choice) {
            const next = ei.choice.getSelectedIndex() === 1 ? "connected" : "manual";
            if (next !== this.inputMode) {
                this.inputMode = next;
                this.pvSource = this.batterySource = null;
                this.clearInputState();
                ei.newDialog = true;
            }
            return;
        }
        if (n === 1 && Number.isFinite(ei.value) && ei.value > 0) this.ratedActive = ei.value;
        if (n === 2 && Number.isFinite(ei.value) && ei.value > 0) this.ratedApparent = ei.value;
        if(this.mode==="island"){
            if(n===3&&Number.isFinite(ei.value)&&ei.value>0)
                this.voltageRms=ei.value;
            if(n===4&&Number.isFinite(ei.value)&&ei.value>0){
                this.frequency=ei.value;
                this.currentSamples.clear();
            }
            if(n===5&&ei.choice)
                this.currentReadMode=ei.choice.getSelectedIndex()===1?2:0;
            return;
        }
        if (this.inputMode === "manual" && n === 3 && Number.isFinite(ei.value) && ei.value >= 0) {
            this.power=ei.value;
            this.powerEntry="P";
            if(!this.advancedReactive)this.legacyReactive=false;
        }
        if (n === 4 && ei.choice)
            this.currentReadMode=ei.choice.getSelectedIndex()===1?2:0;
        if (n === 5 && ei.checkbox) {
            this.advancedReactive=ei.checkbox.getState();
            if(!this.advancedReactive){
                this.powerFactor=1;
                this.reactivePower=0;
                this.legacyReactive=false;
            }else if(this.legacyReactive){
                this.powerFactor=this.operatingS>0?
                    Math.min(1,Math.max(.8,
                        Math.abs(this.power)/this.operatingS)):1;
                this.legacyReactive=false;
            }
            ei.newDialog=true;
        }
        if (n === 6 && this.advancedReactive && Number.isFinite(ei.value) &&
           ei.value>=0.8&&ei.value<=1)
            this.powerFactor=ei.value;
        if (n === 7 && this.advancedReactive && ei.choice)
            this.reactiveSense=ei.choice.getSelectedIndex()===1?
                "capacitivo":"inductivo";
    }
    getInfo(arr:string[]):void{
        arr[0]=Locale.LS(this.mode==="grid"?"Inversor FV conectado a red":
            "Inversor FV aislado (fuente de tensión)");
        this.getBasicInfo(arr);
        // getBasicInfo() utiliza la intensidad instantánea por defecto.
        // Sustituirla por la indicación seleccionada en ambos modos.
        const currentDisplay=this.displayedCurrent();
        const unit=this.currentReadMode===0?"A(rms)":"A";
        arr[1]=currentDisplay.value===null?"…":
            CircuitElm.getUnitText(currentDisplay.value,unit);
        let extra = 7;
        if(this.mode==="island"){
            arr[3]=Locale.LS("S nominal = ")+CircuitElm.getUnitText(this.ratedApparent,"VA");
            arr[4]=Locale.LS("U salida = ")+CircuitElm.getUnitText(this.voltageRms,"V")+" RMS";
            arr[5]=Locale.LS("f salida = ")+CircuitElm.getUnitText(this.frequency,"Hz");
            arr[6]=Locale.LS("P y cos φ resultan de las cargas; no se imponen");
        } else {
            const op = this.operation(this.inputMode === "connected" ? this.connectedGridPower : undefined);
            const ref = this.gridReference();
            arr[3]=Locale.LS("P inyectada = ")+CircuitElm.getUnitText(op.p,"W");
            arr[4]=Locale.LS("S actual = ")+CircuitElm.getUnitText(op.s,"VA")+
                "; cos φ = "+(this.legacyReactive?
                    (op.s>0?Math.abs(op.p)/op.s:1):this.powerFactor).toFixed(3);
            arr[5]=Locale.LS("Q resultante = ")+CircuitElm.getUnitText(op.q,"VAr");
            arr[6]=ref?Locale.LS("Red: ")+CircuitElm.getUnitText(ref.voltageRms,"V")+
                " RMS; "+CircuitElm.getUnitText(ref.frequency,"Hz"):
                Locale.LS("Red CA no detectada: inyección desactivada");
            if(op.limited)arr[extra++]=Locale.LS("Limitada por P nominal o S máxima");
        }
        if (this.inputMode === "connected") {
            arr[extra++] = Locale.LS("P FV = ") + CircuitElm.getUnitText(this.pvPower, "W");
            arr[extra] = Locale.LS("P acumulador = ") + CircuitElm.getUnitText(this.batteryPower, "W");
        }
    }
}
