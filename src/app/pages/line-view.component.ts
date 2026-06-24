import { Component, computed, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Store, Machine } from '../store';
import { CardModule } from 'primeng/card';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-line-view',
  standalone: true,
  imports: [CommonModule, CardModule, RouterLink, DatePipe, MatIconModule],
  template: `
    <div class="flex flex-col gap-6">
      @if (line()) {
        <div class="flex items-center gap-4 border-b pb-4">
            <a routerLink="/" class="text-gray-500 hover:text-red-600 bg-white border border-gray-300 w-10 h-10 flex items-center justify-center rounded shadow-sm">
               <mat-icon>arrow_back</mat-icon>
            </a>
            <div>
                <h2 class="text-2xl font-bold text-gray-900">{{ line()?.name }}</h2>
                <div class="flex items-center gap-2 mt-1 text-sm text-gray-600">
                     <span class="font-bold bg-gray-200 px-2 rounded">{{ line()?.productionType }}</span>
                     <span>•</span>
                     <span>Current Batch: <span class="font-bold text-gray-900">{{ line()?.currentBatchId || 'None' }}</span></span>
                     <span>•</span>
                     @if (line()?.status === 'Running') {
                         <span class="text-red-600">{{ line()?.status }} - {{ line()?.progress }}%</span>
                     }
                </div>
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <!-- Machines Column -->
            <div class="md:col-span-2 flex flex-col gap-4">
                <h3 class="text-lg font-semibold text-gray-900">Machines on Line</h3>
                @for (m of lineMachines(); track m.id) {
                    <div class="bg-white border rounded-lg p-4 shadow-sm flex items-center justify-between transition-all hover:shadow-md border-l-4" [ngClass]="hasWarning(m) ? 'border-l-red-500' : 'border-l-green-500'">
                        <div class="flex items-center gap-4">
                            <div class="w-12 h-12 bg-gray-50 flex items-center justify-center rounded-full border border-gray-100">
                                <mat-icon class="text-gray-600">memory</mat-icon>
                            </div>
                            <div>
                                <h4 class="font-bold text-gray-900">{{ m.name }}</h4>
                                <div class="flex items-center gap-2 text-xs mt-1">
                                    <span class="font-mono text-gray-500">{{ m.ip }}</span>
                                    <span class="px-1.5 py-0.5 rounded" [ngClass]="m.ntpSynced ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'">
                                        NTP: {{ m.ntpSynced ? 'OK' : 'Sync Error' }}
                                    </span>
                                </div>
                            </div>
                        </div>
                        
                        <div class="flex flex-col items-end gap-1">
                            <span class="font-bold text-sm bg-gray-100 px-2 py-1 rounded">{{ m.state }}</span>
                            <span class="text-[11px] text-gray-400">Last seen: {{ m.lastPing | date:'mediumTime' }}</span>
                            @if (hasWarning(m)) {
                                <span class="text-xs text-red-600 font-bold flex items-center gap-1 mt-1">
                                    <mat-icon class="text-[14px]">warning</mat-icon> Parameter Out of Range
                                </span>
                            } @else {
                                <span class="text-xs text-green-600 font-bold flex items-center gap-1 mt-1">
                                    <mat-icon class="text-[14px]">check_circle</mat-icon> Health OK
                                </span>
                            }
                        </div>
                    </div>
                }
                @if (lineMachines().length === 0) {
                    <div class="bg-gray-50 border border-gray-200 rounded p-8 text-center text-gray-500 italic">No machines active on this line.</div>
                }
            </div>
            
            <!-- Events Log -->
            <div class="flex flex-col gap-4">
                 <h3 class="text-lg font-semibold text-gray-900">Recent Events Log</h3>
                 <div class="bg-white border rounded-lg shadow-sm p-4 overflow-y-auto max-h-[500px]">
                     <div class="space-y-4 relative border-l-2 ml-4 pl-4 border-gray-200">
                         @for (event of events(); track $index) {
                             <div class="relative">
                                 <div class="absolute -left-[25px] top-1 w-3 h-3 rounded-full bg-white border-2" [ngClass]="event.type === 'error' ? 'border-red-500' : 'border-gray-500'"></div>
                                 <p class="text-sm text-gray-900">{{ event.msg }}</p>
                                 <p class="text-[10px] text-gray-400">{{ event.time | date:'mediumTime' }}</p>
                             </div>
                         }
                     </div>
                 </div>
            </div>
        </div>
      }
    </div>
  `
})
export class LineViewComponent {
    route = inject(ActivatedRoute);
    id = this.route.snapshot.paramMap.get('id');
    
    line = computed(() => Store.lines().find(l => l.id === this.id));
    
    lineMachines = computed(() => {
        const batch = this.line()?.currentBatchId;
        if (!batch) return [];
        return Store.machines().filter(m => m.currentBatchId === batch);
    });

    events = computed(() => {
        // Mock events
        return [
            { msg: 'Parameter Warning Ack by Operator', time: new Date(Date.now() - 500000), type: 'info' },
            { msg: 'Temp threshold exceeded on Sinter Furnace', time: new Date(Date.now() - 600000), type: 'error' },
            { msg: 'Batch B-X progress checked automatically', time: new Date(Date.now() - 1200000), type: 'info' },
            { msg: 'Line Started up.', time: new Date(Date.now() - 3600000), type: 'info' },
        ]
    });

    hasWarning(machine: Machine) {
        return machine.parameters.some((p: { outOfRange: boolean }) => p.outOfRange);
    }
}
