import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store, MachineState, Machine } from '../store';
import { CardModule } from 'primeng/card';
import { ProgressBarModule } from 'primeng/progressbar';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-machines',
  standalone: true,
  imports: [CommonModule, CardModule, ProgressBarModule, ButtonModule, DialogModule, ProgressSpinnerModule, FormsModule, MatIconModule],
  template: `
    <div class="flex flex-col gap-6">
        <div class="flex justify-between items-center">
            <h2 class="text-2xl font-bold text-gray-900">Machine Dashboard</h2>
            <div class="flex gap-2">
                 <button class="px-3 py-1.5 bg-white border border-gray-300 rounded text-sm font-medium hover:bg-gray-50 flex items-center gap-1">
                    <mat-icon class="text-[18px]">filter_list</mat-icon> Filter
                 </button>
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            @for (machine of machines(); track machine.id) {
                <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col transition-all"
                     [ngClass]="{'ring-2 ring-red-500 animate-pulse': hasWarning(machine)}">
                    
                    <!-- Header -->
                    <div class="p-4 border-b border-gray-100 flex justify-between items-start bg-gray-50/50">
                        <div>
                            <h3 class="font-bold text-gray-900">{{ machine.name }}</h3>
                            <p class="text-xs text-gray-500 font-mono mt-0.5">{{ machine.ip }}</p>
                        </div>
                        <div class="flex items-center gap-1 bg-white px-2 py-1 rounded-full border border-gray-200 shadow-sm text-xs font-semibold">
                            <span class="w-2 h-2 rounded-full block"
                                  [ngClass]="{
                                    'bg-green-500': machine.connection === 'Online',
                                    'bg-red-500': machine.connection === 'Offline',
                                    'bg-gray-400': machine.connection === 'Unknown',
                                    'bg-blue-500 animate-ping': machine.connection === 'Connecting'
                                  }"></span>
                            <span class="text-gray-700">{{ machine.connection }}</span>
                        </div>
                    </div>

                    <!-- Body -->
                    <div class="p-4 flex-1">
                        <div class="mb-4 flex items-center justify-between text-sm">
                            <span class="text-gray-500">Batch</span>
                            <span class="font-bold text-gray-900 bg-gray-100 px-2 rounded">{{ machine.currentBatchId || 'None' }}</span>
                        </div>

                        <div class="space-y-4">
                            @if (machine.parameters.length === 0) {
                                <div class="text-sm text-gray-400 italic text-center py-4">No live parameters</div>
                            }
                            @for (param of machine.parameters; track param.name) {
                                <div>
                                    <div class="flex justify-between text-xs mb-1">
                                        <span class="font-medium text-gray-700">{{ param.name }}</span>
                                        <span class="font-mono flex items-center gap-1" [ngClass]="param.outOfRange ? 'text-red-600 font-bold' : 'text-gray-600'">
                                            @if (param.outOfRange) { <mat-icon class="text-[14px]">warning</mat-icon> }
                                            {{ param.value }} / {{ param.target }} {{ param.unit }}
                                        </span>
                                    </div>
                                    <div class="w-full bg-gray-100 h-2 rounded-full overflow-hidden relative">
                                         <!-- Target marker -->
                                         <div class="absolute top-0 bottom-0 w-0.5 bg-gray-400 z-10" [style.left.%]="100"></div>
                                         <div class="h-full rounded-full" 
                                              [style.width.%]="(param.value / (param.target * 1.5)) * 100"
                                              [ngClass]="param.outOfRange ? 'bg-red-500' : 'bg-green-500'">
                                         </div>
                                    </div>
                                </div>
                            }
                        </div>
                    </div>

                    <!-- Footer Actions -->
                    <div class="p-3 bg-gray-50 border-t border-gray-100 grid grid-cols-4 gap-1">
                        <button [disabled]="role() === 'Operator'" (click)="setStatus(machine.id, 'In Progress')" 
                                class="col-span-1 flex flex-col items-center justify-center p-2 rounded hover:bg-gray-200 disabled:opacity-50 disabled:hover:bg-transparent" title="Started">
                            <mat-icon class="text-green-600 text-sm">play_arrow</mat-icon>
                        </button>
                        <button [disabled]="role() === 'Operator'" (click)="setStatus(machine.id, 'Idling')"
                                class="col-span-1 flex flex-col items-center justify-center p-2 rounded hover:bg-gray-200 disabled:opacity-50 disabled:hover:bg-transparent" title="Pause">
                            <mat-icon class="text-yellow-600 text-sm">pause</mat-icon>
                        </button>
                        <button [disabled]="role() === 'Operator'" (click)="setStatus(machine.id, 'Offline')"
                                class="col-span-1 flex flex-col items-center justify-center p-2 rounded hover:bg-gray-200 disabled:opacity-50 disabled:hover:bg-transparent" title="Issue">
                            <mat-icon class="text-red-600 text-sm">report_problem</mat-icon>
                        </button>
                        <button [disabled]="role() === 'Operator'" (click)="setStatus(machine.id, 'Finished')"
                                class="col-span-1 flex flex-col items-center justify-center p-2 rounded hover:bg-gray-200 disabled:opacity-50 disabled:hover:bg-transparent" title="Complete">
                            <mat-icon class="text-blue-600 text-sm">done_all</mat-icon>
                        </button>
                    </div>
                </div>
            }
        </div>
    </div>
  `
})
export class MachinesComponent {
    machines = Store.machines;
    role = Store.role;

    hasWarning(machine: Machine) {
        return machine.parameters.some(p => p.outOfRange) || machine.connection === 'Offline';
    }

    setStatus(id: string, state: MachineState) {
        if(this.role() === 'Operator') return;
        Store.machines.update(m => m.map(x => x.id === id ? { ...x, state } : x));
    }
}
