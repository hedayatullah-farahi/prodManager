import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store, Batch } from '../store';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DrawerModule } from 'primeng/drawer';
import { DialogModule } from 'primeng/dialog';
import { StepperModule } from 'primeng/stepper';
import { SelectModule } from 'primeng/select';
import { FormsModule } from '@angular/forms';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { TagModule } from 'primeng/tag';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-batches',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule, InputTextModule, DrawerModule, DialogModule, StepperModule, SelectModule, FormsModule, IconFieldModule, InputIconModule, TagModule, MatIconModule],
  template: `
    <div class="flex flex-col gap-6">
        <div class="flex justify-between items-center">
            <h2 class="text-2xl font-bold text-gray-900">Batch Management</h2>
            <button pButton icon="pi pi-plus" (click)="showAddModal = true" class="p-button-danger border-red-600 bg-red-600 hover:bg-red-700">Add Batch</button>
        </div>

        <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <p-table #dt dataKey="id" [value]="batches()" [paginator]="true" [rows]="10" [globalFilterFields]="['id', 'productionType', 'lineId', 'status']" selectionMode="single" [(selection)]="selectedBatch" (onRowSelect)="openDetails($any($event).data)">
                <ng-template pTemplate="caption">
                    <div class="flex justify-end p-2">
                        <p-iconfield iconPosition="left" styleClass="w-full md:w-auto block">
                            <p-inputicon class="pi pi-search"></p-inputicon>
                            <input pInputText type="text" (input)="dt.filterGlobal($any($event.target).value, 'contains')" placeholder="Search batches..." class="w-full md:w-auto" />
                        </p-iconfield>
                    </div>
                </ng-template>
                <ng-template pTemplate="header">
                    <tr>
                        <th pSortableColumn="id">Batch ID <p-sortIcon field="id"></p-sortIcon></th>
                        <th pSortableColumn="productionType">Product <p-sortIcon field="productionType"></p-sortIcon></th>
                        <th pSortableColumn="lineId">Line <p-sortIcon field="lineId"></p-sortIcon></th>
                        <th pSortableColumn="status">Status <p-sortIcon field="status"></p-sortIcon></th>
                        <th>Progress</th>
                        <th>Actions</th>
                    </tr>
                </ng-template>
                <ng-template pTemplate="body" let-batch>
                    <tr [pSelectableRow]="batch">
                        <td class="font-bold text-gray-900">{{ batch.id }}</td>
                        <td>{{ batch.productionType }}</td>
                        <td>{{ batch.lineId }}</td>
                        <td>
                            <p-tag [value]="batch.status" [severity]="getStatusSeverity(batch.status)"></p-tag>
                        </td>
                        <td>
                            <div class="w-full bg-gray-200 h-2 rounded-full mt-2">
                                <div class="h-full rounded-full bg-red-600" [style.width.%]="batch.progress"></div>
                            </div>
                        </td>
                        <td>
                            <button pButton icon="pi pi-copy" class="p-button-text p-button-sm p-button-secondary" (click)="duplicateBatch(batch); $event.stopPropagation()" title="Duplicate" aria-label="Duplicate"></button>
                        </td>
                    </tr>
                </ng-template>
                <ng-template pTemplate="emptymessage">
                    <tr>
                        <td colspan="6" class="text-center p-8 text-gray-500">No batches found.</td>
                    </tr>
                </ng-template>
            </p-table>
        </div>

        <!-- Slide-in details -->
        <p-drawer [(visible)]="showDetails" position="right" [style]="{width: '30vw'}" header="Batch Details">
            @if (activeBatch) {
                <div class="flex flex-col gap-6 p-4">
                    <div class="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <h3 class="text-xl font-bold mb-2">{{ activeBatch.id }}</h3>
                        <p-tag [value]="activeBatch.status" [severity]="getStatusSeverity(activeBatch.status)"></p-tag>
                        <div class="grid grid-cols-2 gap-4 mt-4 text-sm">
                            <div><span class="text-gray-500 block">Product</span><span class="font-semibold">{{ activeBatch.productionType }}</span></div>
                            <div><span class="text-gray-500 block">Line</span><span class="font-semibold">{{ activeBatch.lineId }}</span></div>
                            <div><span class="text-gray-500 block">Machines Configured</span><span class="font-semibold">{{ activeBatch.machines.length }}</span></div>
                            <div><span class="text-gray-500 block">Progress</span><span class="font-semibold">{{ activeBatch.progress }}%</span></div>
                        </div>
                    </div>
                
                    <div>
                        <h4 class="font-bold border-b pb-2 mb-4">Timeline</h4>
                        <div class="relative border-l ml-3 border-gray-200 space-y-6 pb-4">
                            <!-- Mock Timeline Steps -->
                            <div class="relative pl-6">
                                <span class="absolute -left-1.5 top-1 w-3 h-3 rounded-full bg-green-500 ring-4 ring-white"></span>
                                <p class="text-sm font-bold">Created</p>
                                <p class="text-xs text-gray-500">Planner John • Today 08:00</p>
                            </div>
                            <div class="relative pl-6">
                                <span class="absolute -left-1.5 top-1 w-3 h-3 rounded-full bg-blue-500 ring-4 ring-white"></span>
                                <p class="text-sm font-bold">Scheduled</p>
                                <p class="text-xs text-gray-500">Auto • Today 08:05</p>
                            </div>
                            <div class="relative pl-6">
                                <span class="absolute -left-1.5 top-1 w-3 h-3 rounded-full bg-red-500 ring-4 ring-white"></span>
                                <p class="text-sm font-bold">Started</p>
                                <p class="text-xs text-gray-500">Operator Mike • Today 09:30</p>
                            </div>
                        </div>
                    </div>

                    <div class="mt-auto">
                        <label for="add-comment" class="block text-sm font-medium mb-2">Add Comment / @mention</label>
                        <textarea id="add-comment" rows="3" class="w-full border border-gray-300 rounded-lg p-2 text-sm" placeholder="e.g. @planner check material params"></textarea>
                        <button pButton class="mt-2 w-full flex justify-center">Post</button>
                    </div>
                </div>
            }
        </p-drawer>

        <!-- Add Batch Drawer / Modal -->
        <p-dialog header="Create New Batch" [(visible)]="showAddModal" [modal]="true" [style]="{width: '50vw'}" (onHide)="resetForm()">
            <p-stepper [(value)]="activeStep" class="mt-4">
                <p-step-list>
                    <p-step [value]="1">Production Type</p-step>
                    <p-step [value]="2">Parameters</p-step>
                    <p-step [value]="3">Review</p-step>
                </p-step-list>
                
                <p-step-panels>
                    <p-step-panel [value]="1">
                        <ng-template pTemplate="content">
                            <div class="flex flex-col gap-4 py-6">
                                <div>
                                    <label for="new-batch-type" class="block mb-2 font-medium text-gray-700">Select Production Type</label>
                                    <p-select inputId="new-batch-type" [options]="['Metco233c', 'Metco6820']" [(ngModel)]="newBatchType" placeholder="Select Type" styleClass="w-full" appendTo="body"></p-select>
                                </div>
                                @if (newBatchType) {
                                    <div class="bg-blue-50 text-blue-800 p-4 rounded-lg flex gap-3 items-start border border-blue-200 mt-2">
                                        <mat-icon>info</mat-icon>
                                        <div>
                                            <p class="font-bold">Auto-assigned to Line {{ newBatchType === 'Metco233c' ? '1' : '2' }}</p>
                                            <p class="text-sm mt-1">Standard machines for this recipe will be pre-configured and locked.</p>
                                        </div>
                                    </div>
                                }
                            </div>
                            <div class="flex justify-end gap-2 mt-4 pt-4 border-t border-gray-100">
                                <button pButton class="p-button-text p-button-sm text-gray-600" (click)="showAddModal = false">Cancel</button>
                                <button pButton icon="pi pi-arrow-right" iconPos="right" class="p-button-sm p-button-danger border-red-600 bg-red-600" [disabled]="!newBatchType" (click)="activeStep = 2">Next</button>
                            </div>
                        </ng-template>
                    </p-step-panel>

                    <p-step-panel [value]="2">
                        <ng-template pTemplate="content">
                            <div class="flex flex-col gap-5 py-6">
                                <div>
                                    <label for="raw-weight" class="block mb-2 font-medium text-gray-700">Raw Material Weight (kg)</label>
                                    <p-iconfield iconPosition="right" styleClass="w-full block">
                                        <input id="raw-weight" pInputText type="number" [(ngModel)]="weightAmount" class="w-full" placeholder="Enter planned weight" />
                                        <p-inputicon class="pi pi-box"></p-inputicon>
                                    </p-iconfield>
                                </div>
                                <div class="grid grid-cols-2 gap-4">
                                    <div>
                                        <label for="start-date" class="block mb-2 font-medium text-gray-700">Planned Start Date</label>
                                        <input id="start-date" pInputText type="date" [(ngModel)]="startDate" class="w-full" />
                                    </div>
                                    <div>
                                        <label for="start-time" class="block mb-2 font-medium text-gray-700">Planned Start Time</label>
                                        <input id="start-time" pInputText type="time" [(ngModel)]="startTime" class="w-full" />
                                    </div>
                                </div>
                                <div class="bg-gray-50 border border-gray-200 p-3 rounded-lg text-sm text-gray-600 flex justify-between items-center mt-2">
                                    <span>Estimated End Time (Auto-calculated)</span>
                                    <span class="font-bold font-mono text-gray-900 border px-2 py-0.5 rounded bg-white shadow-sm">+4h 30m later</span>
                                </div>
                            </div>
                            <div class="flex justify-between mt-4 pt-4 border-t border-gray-100">
                                <button pButton icon="pi pi-arrow-left" class="p-button-text p-button-sm text-gray-600" (click)="activeStep = 1">Back</button>
                                <div class="flex gap-2">
                                    <button pButton class="p-button-text p-button-sm text-gray-600" (click)="showAddModal = false">Cancel</button>
                                    <button pButton icon="pi pi-arrow-right" iconPos="right" class="p-button-sm p-button-danger border-red-600 bg-red-600" [disabled]="!weightAmount || !startDate || !startTime" (click)="activeStep = 3">Next</button>
                                </div>
                            </div>
                        </ng-template>
                    </p-step-panel>

                    <p-step-panel [value]="3">
                        <ng-template pTemplate="content">
                            <div class="flex flex-col gap-4 py-6">
                                <div class="bg-gray-50 p-6 rounded-xl border border-gray-200 space-y-4">
                                    <div class="flex justify-between pb-3 border-b border-gray-200">
                                        <span class="text-gray-500">Production Type</span>
                                        <span class="font-bold text-gray-900">{{ newBatchType }}</span>
                                    </div>
                                    <div class="flex justify-between pb-3 border-b border-gray-200">
                                        <span class="text-gray-500">Assigned Line</span>
                                        <span class="font-bold text-gray-900">Line {{ newBatchType === 'Metco233c' ? '1' : '2' }}</span>
                                    </div>
                                    <div class="flex justify-between pb-3 border-b border-gray-200">
                                        <span class="text-gray-500">Total Weight (Input)</span>
                                        <span class="font-bold text-gray-900">{{ weightAmount }} kg</span>
                                    </div>
                                    <div class="flex justify-between">
                                        <span class="text-gray-500">Planned Start</span>
                                        <span class="font-bold text-gray-900">{{ startDate }} at {{ startTime }}</span>
                                    </div>
                                </div>
                            </div>
                            <div class="flex justify-between mt-4 pt-4 border-t border-gray-100">
                                <button pButton icon="pi pi-arrow-left" class="p-button-text p-button-sm text-gray-600" (click)="activeStep = 2">Back</button>
                                <div class="flex gap-2">
                                    <button pButton class="p-button-text p-button-sm text-gray-600" (click)="showAddModal = false">Cancel</button>
                                    <button pButton icon="pi pi-check" class="p-button-sm p-button-danger border-red-600 bg-red-600 shadow-lg hover:shadow-xl" (click)="createBatch()">Confirm &amp; Schedule</button>
                                </div>
                            </div>
                        </ng-template>
                    </p-step-panel>
                </p-step-panels>
            </p-stepper>
        </p-dialog>
    </div>
  `
})
export class BatchesComponent {
    batches = Store.batches;
    selectedBatch: Batch | null = null;
    showDetails = false;
    activeBatch: Batch | null = null;
    
    showAddModal = false;
    activeStep = 1;
    newBatchType = '';
    weightAmount: number | null = null;
    startDate = '';
    startTime = '';

    getStatusSeverity(status: string) {
        switch (status) {
            case 'Completed': return 'success';
            case 'Started': return 'warn';
            case 'Scheduled': return 'info';
            case 'Paused': return 'danger';
            default: return 'secondary';
        }
    }

    openDetails(batch: Batch) {
        this.activeBatch = batch;
        this.showDetails = true;
    }

    resetForm() {
        this.activeStep = 1;
        this.newBatchType = '';
        this.weightAmount = null;
        this.startDate = '';
        this.startTime = '';
    }

    createBatch() {
        if (!this.newBatchType) return;
        const newId = 'B-' + Math.floor(Math.random() * 10000);
        const lId = this.newBatchType === 'Metco233c' ? 'L1' : 'L2';
        const nb: Batch = {
            id: newId, productionType: this.newBatchType, lineId: lId, status: 'Scheduled', progress: 0, machines: [], operatorComments: [], 
            weights: [{ stage: 'Initial Input', value: this.weightAmount || 0, unit: 'kg', timestamp: new Date() }]
        };
        Store.batches.update(b => [nb, ...b]);
        this.showAddModal = false;
        this.resetForm();
    }

    duplicateBatch(batch: Batch) {
        const newId = batch.id + '-COPY';
        const nb: Batch = { ...batch, id: newId, status: 'Created', progress: 0 };
        Store.batches.update(b => [nb, ...b]);
    }
}
