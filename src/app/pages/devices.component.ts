import { Component, computed } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Store, Machine } from '../store';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-devices',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule, MessageModule, InputTextModule, FormsModule, DatePipe, MatIconModule],
  template: `
    <div class="flex flex-col gap-6">
        <h2 class="text-2xl font-bold text-gray-900">Device Status</h2>

        @if (ntpWarning()) {
             <div class="bg-red-50 border-l-4 border-red-500 p-4 rounded shadow-sm text-red-900 flex items-start gap-3">
                 <mat-icon>warning</mat-icon>
                 <div>
                     <h4 class="font-bold">NTP Sync Warning</h4>
                     <p class="text-sm">One or more devices have lost Network Time Protocol sync. Data timestamps from these devices may be inaccurate causing scheduling conflicts.</p>
                 </div>
             </div>
        }

        @if (offlineWarning()) {
             <div class="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded shadow-sm text-yellow-900 flex items-start gap-3">
                 <mat-icon>wifi_off</mat-icon>
                 <div>
                     <h4 class="font-bold">Offline Devices Detected</h4>
                     <p class="text-sm">Devices are unreachable. If a device was recently power cycled, it may have obtained a new IP address. Please update the IP if necessary.</p>
                 </div>
             </div>
        }

        <div class="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
             <p-table [value]="machines()" [tableStyle]="{ 'min-width': '50rem' }" editMode="row" dataKey="id">
                 <ng-template pTemplate="header">
                     <tr>
                         <th>Machine Name</th>
                         <th>IP Address</th>
                         <th>Connection</th>
                         <th>Last Ping</th>
                         <th>NTP Synced</th>
                         <th>Power Cycles</th>
                         @if (isAdmin()) {
                             <th>Admin</th>
                         }
                     </tr>
                 </ng-template>
                 <ng-template pTemplate="body" let-machine let-editing="editing" let-ri="rowIndex">
                     <tr [pEditableRow]="machine">
                         <td class="font-bold">{{ machine.name }}</td>
                         <td>
                             <p-cellEditor>
                                 <ng-template pTemplate="input">
                                     <input pInputText type="text" [(ngModel)]="machine.ip" class="w-full text-sm font-mono" />
                                 </ng-template>
                                 <ng-template pTemplate="output">
                                     <span class="font-mono text-sm bg-gray-100 px-2 py-1 rounded">{{ machine.ip }}</span>
                                 </ng-template>
                             </p-cellEditor>
                         </td>
                         <td>
                             <span class="px-2 py-1 rounded text-xs font-bold flex items-center w-min gap-1"
                                 [ngClass]="{
                                    'bg-green-100 text-green-700': machine.connection === 'Online',
                                    'bg-red-100 text-red-700': machine.connection === 'Offline',
                                    'bg-gray-100 text-gray-700': machine.connection === 'Unknown',
                                    'bg-blue-100 text-blue-700 animate-pulse': machine.connection === 'Connecting'
                                 }">
                                 <span class="w-2 h-2 rounded-full" [ngClass]="machine.connection === 'Offline' ? 'bg-red-500' : 'bg-green-500'"></span>
                                {{ machine.connection }}
                             </span>
                         </td>
                         <td class="text-xs text-gray-500 font-mono">{{ machine.lastPing | date:'medium' }}</td>
                         <td>
                             @if (machine.ntpSynced) {
                                 <mat-icon class="text-green-500">check_circle</mat-icon>
                             } @else {
                                 <mat-icon class="text-red-500">error</mat-icon>
                             }
                         </td>
                         <td class="font-mono">{{ machine.powerCycles }}</td>
                         @if (isAdmin()) {
                             <td>
                                 <div class="flex items-center gap-2">
                                     @if (!editing) {
                                         <button pButton pRipple type="button" pInitEditableRow icon="pi pi-pencil" (click)="onRowEditInit(machine)" class="p-button-rounded p-button-text" aria-label="Edit"></button>
                                     }
                                     @if (editing) {
                                         <button pButton pRipple type="button" pSaveEditableRow icon="pi pi-check" (click)="onRowEditSave(machine)" class="p-button-rounded p-button-text p-button-success mr-2" aria-label="Save"></button>
                                         <button pButton pRipple type="button" pCancelEditableRow icon="pi pi-times" (click)="onRowEditCancel(machine)" class="p-button-rounded p-button-text p-button-danger" aria-label="Cancel"></button>
                                     }
                                 </div>
                             </td>
                         }
                     </tr>
                 </ng-template>
             </p-table>
        </div>
    </div>
  `
})
export class DevicesComponent {
    machines = Store.machines;
    role = Store.role;
    
    clonedMachines: Record<string, Machine> = {};

    isAdmin = computed(() => this.role() === 'Admin');

    ntpWarning = computed(() => this.machines().some(m => !m.ntpSynced));
    offlineWarning = computed(() => this.machines().some(m => m.connection === 'Offline'));

    onRowEditInit(machine: Machine) {
        this.clonedMachines[machine.id] = { ...machine };
    }

    onRowEditSave(machine: Machine) {
        Store.machines.update(ms => ms.map(m => m.id === machine.id ? machine : m));
        delete this.clonedMachines[machine.id];
    }

    onRowEditCancel(machine: Machine) {
        // Revert UI change by assigning back
        machine.ip = this.clonedMachines[machine.id].ip;
        delete this.clonedMachines[machine.id];
    }
}
