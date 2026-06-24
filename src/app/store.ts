import { signal } from '@angular/core';

export type Role = 'Operator' | 'Planner' | 'Admin';
export type LineStatus = 'Running' | 'Delayed' | 'Stopped' | 'Idle';
export type BatchStatus = 'Created' | 'Scheduled' | 'Started' | 'Paused' | 'Completed';
export type MachineState = 'In Progress' | 'Finished' | 'Idling' | 'Loading' | 'Offline';

export interface ProductionLine {
  id: string;
  name: string;
  productionType: string;
  status: LineStatus;
  currentBatchId?: string;
  progress: number;
  machineCount: number;
  estCompletion: string;
  flag: 'Green' | 'Yellow' | 'Red';
  plannedHours: number[]; // mock for 8 weeks
  availableHours: number[]; // mock for 8 weeks
}

export interface Batch {
  id: string;
  productionType: string;
  lineId: string;
  status: BatchStatus;
  progress: number;
  machines: string[];
  startTime?: Date;
  estEndTime?: Date;
  weights: { stage: string; value: number; unit: string; timestamp: Date }[];
  operatorComments: string[];
}

export interface Machine {
  id: string;
  name: string;
  ip: string;
  state: MachineState;
  connection: 'Online' | 'Offline' | 'Unknown' | 'Connecting';
  lastPing: Date;
  ntpSynced: boolean;
  powerCycles: number;
  currentBatchId?: string;
  parameters: {
    name: string;
    value: number;
    target: number;
    unit: string;
    outOfRange: boolean;
  }[];
}

export interface Alert {
  id: string;
  severity: 'Info' | 'Warning' | 'Error';
  message: string;
  timestamp: Date;
  acknowledged: boolean;
  link?: string;
}

const initialLines: ProductionLine[] = [
  { id: 'L1', name: 'Line 1', productionType: 'Metco233c', status: 'Running', currentBatchId: 'B-2241', progress: 67, machineCount: 4, estCompletion: '14:30', flag: 'Green', plannedHours: [40, 42, 38, 45, 50, 42, 40, 39], availableHours: [40, 40, 40, 40, 40, 40, 40, 40] },
  { id: 'L2', name: 'Line 2', productionType: 'Metco6820', status: 'Delayed', currentBatchId: 'B-2242', progress: 34, machineCount: 3, estCompletion: '16:00', flag: 'Yellow', plannedHours: [30, 35, 45, 40, 35, 30, 40, 40], availableHours: [40, 40, 40, 40, 40, 40, 40, 40] },
  { id: 'L3', name: 'Line 3', productionType: 'Idle', status: 'Idle', progress: 0, machineCount: 0, estCompletion: '-', flag: 'Green', plannedHours: [20, 20, 20, 20, 10, 0, 0, 0], availableHours: [40, 40, 40, 40, 40, 40, 40, 40] }
];

const initialBatches: Batch[] = [
  { id: 'B-2241', productionType: 'Metco233c', lineId: 'L1', status: 'Started', progress: 67, machines: ['M1', 'M2', 'M3', 'M4'], weights: [], operatorComments: [] },
  { id: 'B-2242', productionType: 'Metco6820', lineId: 'L2', status: 'Started', progress: 34, machines: ['M5', 'M6', 'M7'], weights: [], operatorComments: [] }
];

const initialMachines: Machine[] = [
  { id: 'M1', name: 'Mixer A', ip: '192.168.1.10', state: 'In Progress', connection: 'Online', lastPing: new Date(), ntpSynced: true, powerCycles: 2, currentBatchId: 'B-2241', parameters: [{ name: 'Speed', value: 120, target: 120, unit: 'rpm', outOfRange: false }] },
  { id: 'M2', name: 'Sinter Furnace', ip: '192.168.1.11', state: 'In Progress', connection: 'Online', lastPing: new Date(), ntpSynced: true, powerCycles: 1, currentBatchId: 'B-2241', parameters: [{ name: 'Temp', value: 1450, target: 1450, unit: '°C', outOfRange: false }, { name: 'Pressure', value: 1.2, target: 1.2, unit: 'bar', outOfRange: false }] },
  { id: 'M3', name: 'Cooling Tube', ip: '192.168.1.12', state: 'In Progress', connection: 'Unknown', lastPing: new Date(Date.now() - 60000), ntpSynced: false, powerCycles: 5, currentBatchId: 'B-2241', parameters: [{ name: 'Flow', value: 15, target: 20, unit: 'L/min', outOfRange: true }] },
  { id: 'M4', name: 'Packager 1', ip: '192.168.1.13', state: 'Idling', connection: 'Online', lastPing: new Date(), ntpSynced: true, powerCycles: 0, currentBatchId: 'B-2241', parameters: [{ name: 'Count', value: 50, target: 100, unit: 'pkg', outOfRange: false }] },
  { id: 'M5', name: 'Mixer B', ip: '192.168.1.20', state: 'Finished', connection: 'Online', lastPing: new Date(), ntpSynced: true, powerCycles: 3, currentBatchId: 'B-2242', parameters: [{ name: 'Speed', value: 0, target: 0, unit: 'rpm', outOfRange: false }] },
  { id: 'M6', name: 'Sinter Furnace 2', ip: '192.168.1.21', state: 'In Progress', connection: 'Connecting', lastPing: new Date(), ntpSynced: true, powerCycles: 0, currentBatchId: 'B-2242', parameters: [{ name: 'Temp', value: 1300, target: 1500, unit: '°C', outOfRange: true }] },
  { id: 'M7', name: 'Packager 2', ip: '192.168.1.22', state: 'Offline', connection: 'Offline', lastPing: new Date(Date.now() - 3600000), ntpSynced: false, powerCycles: 12, currentBatchId: 'B-2242', parameters: [{ name: 'Count', value: 0, target: 100, unit: 'pkg', outOfRange: false }] },
  { id: 'M8', name: 'Spare Mixer', ip: '192.168.1.30', state: 'Offline', connection: 'Offline', lastPing: new Date(Date.now() - 86400000), ntpSynced: true, powerCycles: 1, parameters: [] }
];

const initialAlerts: Alert[] = [
  { id: 'A1', severity: 'Info', message: 'Batch B-2241 started.', timestamp: new Date(), acknowledged: true, link: '/batches' },
  { id: 'A2', severity: 'Warning', message: 'Machine M6 Temp out of range.', timestamp: new Date(), acknowledged: false, link: '/machines' },
  { id: 'A3', severity: 'Error', message: 'Machine M7 Offline.', timestamp: new Date(Date.now() - 300000), acknowledged: false, link: '/devices' },
  { id: 'A4', severity: 'Warning', message: 'NTP Sync failure on M3.', timestamp: new Date(Date.now() - 600000), acknowledged: false, link: '/devices' },
  { id: 'A5', severity: 'Info', message: 'Routine maintenance due for M1.', timestamp: new Date(Date.now() - 86400000), acknowledged: true }
];

export const Store = {
  role: signal<Role>('Operator'),
  lines: signal<ProductionLine[]>(initialLines),
  batches: signal<Batch[]>(initialBatches),
  machines: signal<Machine[]>(initialMachines),
  alerts: signal<Alert[]>(initialAlerts),
};
