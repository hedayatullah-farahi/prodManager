import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TabsModule } from 'primeng/tabs';
import { TableModule } from 'primeng/table';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, TabsModule, TableModule, MatIconModule],
  template: `
    <div class="flex flex-col gap-6 h-full">
        <h2 class="text-2xl font-bold text-gray-900">Administration Console</h2>
        
        <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <p-tabs value="0">
                <p-tablist>
                    <p-tab value="0">Production Types</p-tab>
                    <p-tab value="1">Shift Calendar</p-tab>
                    <p-tab value="2">Audit Logs</p-tab>
                </p-tablist>
                <p-tabpanels>
                    <p-tabpanel value="0">
                        <div class="flex justify-between items-center mb-4">
                            <h3 class="text-lg font-bold">Configured Production Types</h3>
                            <button class="bg-gray-100 hover:bg-gray-200 text-gray-800 px-3 py-1.5 rounded text-sm font-semibold flex items-center gap-1">
                                <mat-icon class="text-[18px]">add</mat-icon> New Type
                            </button>
                        </div>
                        <p-table [value]="prodTypes" styleClass="p-datatable-sm">
                            <ng-template pTemplate="header">
                                <tr>
                                    <th>Name</th>
                                    <th>Assigned Line</th>
                                    <th>Standard Machines</th>
                                    <th>Flexible Machines</th>
                                    <th>Effective From</th>
                                    <th>Actions</th>
                                </tr>
                            </ng-template>
                            <ng-template pTemplate="body" let-type>
                                <tr>
                                    <td class="font-bold">{{ type.name }}</td>
                                    <td>{{ type.line }}</td>
                                    <td>{{ type.std }}</td>
                                    <td>{{ type.flex }}</td>
                                    <td class="text-gray-500 font-mono text-sm">{{ type.date }}</td>
                                    <td>
                                        <button class="text-blue-600 hover:underline text-sm font-semibold mr-3">Edit</button>
                                        <button class="text-red-600 hover:underline text-sm font-semibold">Deactivate</button>
                                    </td>
                                </tr>
                            </ng-template>
                        </p-table>
                    </p-tabpanel>
                    <p-tabpanel value="1">
                        <div class="p-8 text-center text-gray-500 bg-gray-50 rounded border border-dashed border-gray-300">
                             <mat-icon class="text-4xl text-gray-300 mb-2">calendar_month</mat-icon>
                             <p>Shift calendar configuration interface goes here.</p>
                             <p class="text-sm mt-2">Manage working hours, downtime windows, and shift assignments.</p>
                        </div>
                    </p-tabpanel>
                    <p-tabpanel value="2">
                         <div class="flex justify-between items-center mb-4">
                            <h3 class="text-lg font-bold">System Audit Logs</h3>
                            <button class="text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded text-sm font-semibold flex items-center gap-1">
                                <mat-icon class="text-[18px]">download</mat-icon> Export CSV
                            </button>
                        </div>
                        <p-table [value]="auditLogs" styleClass="p-datatable-striped p-datatable-sm text-sm">
                            <ng-template pTemplate="header">
                                <tr>
                                    <th>Timestamp</th>
                                    <th>User</th>
                                    <th>Action</th>
                                    <th>Object</th>
                                    <th>Details</th>
                                </tr>
                            </ng-template>
                            <ng-template pTemplate="body" let-log>
                                <tr>
                                    <td class="font-mono text-gray-500">{{ log.ts }}</td>
                                    <td class="font-semibold">{{ log.user }}</td>
                                    <td><span class="bg-gray-100 px-1.5 rounded text-[10px] uppercase font-bold text-gray-600">{{ log.action }}</span></td>
                                    <td>{{ log.obj }}</td>
                                    <td class="text-gray-600 truncate max-w-xs">{{ log.desc }}</td>
                                </tr>
                            </ng-template>
                        </p-table>
                    </p-tabpanel>
                </p-tabpanels>
            </p-tabs>
        </div>
    </div>
  `
})
export class AdminComponent {
    prodTypes = [
        { name: 'Metco233c', line: 'Line 1', std: 3, flex: 1, date: '2023-01-01' },
        { name: 'Metco6820', line: 'Line 2', std: 2, flex: 1, date: '2023-06-15' }
    ];

    auditLogs = [
        { ts: '2024-05-12 08:14:22', user: 'Admin Sarah', action: 'UPDATE', obj: 'Line 2', desc: 'Changed planned hours' },
        { ts: '2024-05-12 09:30:01', user: 'Planner John', action: 'CREATE', obj: 'Batch B-2242', desc: 'Created draft batch' },
        { ts: '2024-05-12 10:05:40', user: 'Operator Mike', action: 'RECORD', obj: 'Batch B-2241', desc: 'Recorded 1500kg for stage Mixer A' },
        { ts: '2024-05-12 11:20:10', user: 'Admin Sarah', action: 'CONFIG', obj: 'Machine M6', desc: 'Updated temp threshold to 1500°C' },
    ];
}
