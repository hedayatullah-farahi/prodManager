import { Component, computed } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Store } from '../store';
import { SelectModule } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { ButtonModule } from 'primeng/button';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-operator',
  standalone: true,
  imports: [CommonModule, SelectModule, InputNumberModule, ButtonModule, FormsModule, DatePipe, MatIconModule],
  template: `
    <div class="flex flex-col gap-6 max-w-4xl mx-auto">
        <h2 class="text-2xl font-bold text-gray-900 mb-2">Operator Console</h2>

        <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div class="bg-gray-50 border-b border-gray-200 p-6">
                <h3 class="text-lg font-bold">Material Weight Recording</h3>
                <p class="text-sm text-gray-500">Record raw material weights for batch tracking and traceability.</p>
            </div>

            <div class="p-6 flex flex-col gap-6" [ngClass]="{'opacity-60 pointer-events-none': batchCompleted()}">
                @if (batchCompleted()) {
                    <div class="bg-green-50 border border-green-200 text-green-800 p-3 rounded font-bold flex items-center justify-center gap-2">
                         <mat-icon>lock</mat-icon> Batch Completed - Weights Locked
                    </div>
                }

                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label for="select-line" class="block text-sm font-semibold mb-2 text-gray-700">1. Select Line</label>
                        <p-select inputId="select-line" [options]="lines()" [(ngModel)]="selectedLineId" optionLabel="name" optionValue="id" placeholder="Choose Line" class="w-full"></p-select>
                    </div>

                    <div>
                        <label for="select-batch" class="block text-sm font-semibold mb-2 text-gray-700">2. Select Batch</label>
                        <p-select inputId="select-batch" [options]="availableBatches()" [(ngModel)]="selectedBatchId" optionLabel="id" optionValue="id" placeholder="Choose Batch" [disabled]="!selectedLineId" class="w-full"></p-select>
                    </div>

                    <div>
                        <label for="select-machine" class="block text-sm font-semibold mb-2 text-gray-700">3. Select Machine</label>
                        <p-select inputId="select-machine" [options]="availableMachines()" [(ngModel)]="selectedMachineId" optionLabel="name" optionValue="id" placeholder="Choose Machine" [disabled]="!selectedBatchId" class="w-full">
                            <ng-template let-machine pTemplate="item">
                                <div class="flex items-center justify-between w-full">
                                    <span>{{machine.name}}</span>
                                    @if (machine.state!=='In Progress' && machine.state!=='Idling') {
                                        <span class="text-[10px] bg-red-100 text-red-700 px-1 rounded">Disabled</span>
                                    }
                                </div>
                            </ng-template>
                        </p-select>
                    </div>
                </div>

                <div class="border-t border-gray-200 pt-6">
                    <label for="weight-input" class="block text-sm font-semibold mb-2 text-gray-700">Record Weight</label>
                    <div class="flex gap-4">
                        <div class="flex-1 max-w-xs">
                             <div class="p-inputgroup">
                                 <p-inputnumber inputId="weight-input" [(ngModel)]="weightAmount" [minFractionDigits]="1" placeholder="0.0"></p-inputnumber>
                                 <span class="p-inputgroup-addon">kg</span>
                             </div>
                        </div>
                        <button pButton icon="pi pi-check" class="p-button-danger border-red-600 bg-red-600" (click)="saveWeight()" [disabled]="!canSave()">Save Record</button>
                    </div>
                </div>
            </div>
        </div>

        <div class="mt-4">
            <h3 class="text-lg font-bold mb-4">Recorded Weights Log</h3>
            <div class="bg-white border rounded shadow-sm overflow-hidden min-h-[200px]">
                <table class="w-full text-left text-sm border-collapse">
                    <thead class="bg-gray-50 border-b">
                        <tr>
                            <th class="p-3 font-semibold text-gray-600">Timestamp</th>
                            <th class="p-3 font-semibold text-gray-600">Stage / Machine</th>
                            <th class="p-3 font-semibold text-gray-600 text-right">Value</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-100">
                        @for (weight of recordedLogs(); track $index) {
                            <tr class="hover:bg-gray-50">
                                <td class="p-3 text-gray-500 font-mono">{{ weight.timestamp | date:'short' }}</td>
                                <td class="p-3 font-medium text-gray-900">{{ weight.stage }}</td>
                                <td class="p-3 text-right font-mono font-bold text-gray-900">{{ weight.value | number:'1.2-2' }} {{ weight.unit }}</td>
                            </tr>
                        }
                        @if (recordedLogs().length === 0) {
                            <tr>
                                <td colspan="3" class="p-6 text-center text-gray-400 italic">No weights recorded for this batch yet.</td>
                            </tr>
                        }
                    </tbody>
                </table>
            </div>
        </div>
    </div>
  `
})
export class OperatorComponent {
    lines = Store.lines;
    batches = Store.batches;
    machines = Store.machines;

    selectedLineId = '';
    selectedBatchId = '';
    selectedMachineId = '';
    weightAmount: number | null = null;

    availableBatches = computed(() => {
        if(!this.selectedLineId) return [];
        return this.batches().filter(b => b.lineId === this.selectedLineId && b.status !== 'Completed');
    });

    availableMachines = computed(() => {
        if(!this.selectedBatchId) return [];
        // Only return machines that are somewhat active
        const b = this.batches().find(x => x.id === this.selectedBatchId);
        if(!b) return [];
        return this.machines().filter(m => b.machines.includes(m.id) && (m.state === 'In Progress' || m.state === 'Idling' || m.state === 'Loading'));
    });

    batchCompleted = computed(() => {
        if (!this.selectedBatchId) return false;
        const b = this.batches().find(x => x.id === this.selectedBatchId);
        return b?.status === 'Completed';
    });

    canSave() {
        return !!(this.selectedLineId && this.selectedBatchId && this.selectedMachineId && this.weightAmount && this.weightAmount > 0 && !this.batchCompleted());
    }

    recordedLogs = computed(() => {
        if (!this.selectedBatchId) return [];
        const b = this.batches().find(x => x.id === this.selectedBatchId);
        return b ? b.weights : [];
    });

    saveWeight() {
        if (!this.canSave()) return;
        
        const machine = this.machines().find(m => m.id === this.selectedMachineId);
        const stageName = machine ? machine.name : 'Unknown Stage';

        Store.batches.update(bs => bs.map(b => {
            if(b.id === this.selectedBatchId) {
                return {
                    ...b,
                    weights: [{ stage: stageName, value: this.weightAmount!, unit: 'kg', timestamp: new Date() }, ...b.weights]
                }
            }
            return b;
        }));

        this.weightAmount = null;
    }
}
