import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store, Batch } from '../store';
import { addHours, subHours, differenceInMinutes } from 'date-fns';
import { SelectButtonModule } from 'primeng/selectbutton';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-schedule',
  standalone: true,
  imports: [CommonModule, SelectButtonModule, FormsModule],
  template: `
    <div class="flex flex-col gap-6 h-full">
        <div class="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-200">
            <div>
                <h2 class="text-xl font-bold text-gray-900">Production Schedule</h2>
                <p class="text-sm text-gray-500">Timeline view for all production lines</p>
            </div>
            
            <div class="flex space-x-2">
                <p-selectbutton [options]="viewOptions" [(ngModel)]="currentView" optionLabel="label" optionValue="value" size="small"></p-selectbutton>
            </div>
        </div>

        <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto relative flex-1 min-h-[400px]">
            <!-- Timeline Header -->
            <div class="flex border-b border-gray-200 bg-gray-50 sticky top-0 z-10">
                <div class="w-48 shrink-0 bg-gray-50 border-r border-gray-200 p-3 font-semibold text-gray-700">Line</div>
                <div class="flex-1 relative min-w-[800px] h-12">
                    <!-- Time ticks -->
                    @for (tick of timeTicks(); track tick.time) {
                        <div class="absolute top-0 bottom-0 border-l border-gray-200 text-xs text-gray-500 pl-1 pt-1"
                             [style.left.%]="tick.percentage">
                            {{ tick.label }}
                        </div>
                    }
                    <!-- Today/Now Indicator -->
                    <div class="absolute top-0 bottom-0 border-l-2 border-red-500 z-20 shadow-[0_0_8px_rgba(235,0,0,0.5)]"
                         [style.left.%]="nowPercentage()">
                       <div class="bg-red-500 text-white text-[10px] font-bold px-1 rounded-sm absolute -translate-x-1/2 -top-2">NOW</div>
                    </div>
                </div>
            </div>

            <!-- Timeline Rows -->
            @for (line of lines(); track line.id) {
                <div class="flex border-b border-gray-100 min-h-[80px] group hover:bg-gray-50 transition-colors">
                    <div class="w-48 shrink-0 border-r border-gray-200 p-4 bg-white group-hover:bg-gray-50 z-10">
                        <h4 class="font-bold text-gray-900">{{ line.name }}</h4>
                        <p class="text-xs text-gray-500">{{ line.productionType }}</p>
                    </div>
                    <div class="flex-1 relative min-w-[800px] py-2 bg-slate-50/30">
                        <!-- Striping for non-working hours could go here -->
                        
                        <!-- Batches -->
                        @for (batch of getBatchesForLine(line.id); track batch.id) {
                            <div class="absolute h-10 rounded shadow-sm border px-2 py-1 overflow-hidden transition-transform hover:scale-[1.02] cursor-pointer flex flex-col justify-center"
                                 [style.left.%]="getBatchLeft(batch)"
                                 [style.width.%]="getBatchWidth(batch)"
                                 [ngClass]="{
                                    'bg-blue-100 border-blue-300 text-blue-800': batch.status === 'Scheduled',
                                    'bg-green-100 border-green-400 text-green-800': batch.status === 'Started',
                                    'bg-gray-200 border-gray-300 text-gray-600': batch.status === 'Completed',
                                    'ring-2 ring-red-500 !bg-red-50': isConflicted(batch)
                                 }">
                                <div class="font-bold text-xs truncate">{{ batch.id }}</div>
                                <div class="text-[10px] opacity-80 truncate">{{ batch.status }}</div>
                            </div>
                        }
                    </div>
                </div>
            }
        </div>
    </div>
  `
})
export class ScheduleComponent {
    lines = Store.lines;
    batches = Store.batches;
    
    viewOptions = [
        { label: 'Day', value: 'day' },
        { label: 'Week', value: 'week' },
        { label: 'Month', value: 'month' }
    ];
    currentView = signal<'day' | 'week' | 'month'>('day');

    timeStart = new Date(new Date().setHours(0, 0, 0, 0));
    timeEnd = new Date(new Date().setHours(23, 59, 59, 999));
    totalMinutes = 1440; // 24 hours

    timeTicks = computed(() => {
        const ticks = [];
        for (let i = 0; i <= 24; i += 4) {
            ticks.push({
                time: i,
                label: `${i.toString().padStart(2, '0')}:00`,
                percentage: (i / 24) * 100
            });
        }
        return ticks;
    });

    nowPercentage() {
        const now = new Date();
        const minsFromStart = differenceInMinutes(now, this.timeStart);
        return Math.max(0, Math.min((minsFromStart / this.totalMinutes) * 100, 100));
    }

    getBatchesForLine(lineId: string) {
        // Enforce mock dates for visual rendering
        return this.batches().filter(b => b.lineId === lineId).map(b => {
            const now = new Date();
            if (!b.startTime) {
                b.startTime = subHours(now, 2);
                b.estEndTime = addHours(now, 4);
            }
            return b;
        });
    }

    getBatchLeft(batch: Batch) {
        if (!batch.startTime) return 0;
        const minsFromStart = differenceInMinutes(batch.startTime, this.timeStart);
        return Math.max(0, (minsFromStart / this.totalMinutes) * 100);
    }

    getBatchWidth(batch: Batch) {
        if (!batch.startTime || !batch.estEndTime) return 10;
        const durationMins = differenceInMinutes(batch.estEndTime, batch.startTime);
        return Math.max(2, (durationMins / this.totalMinutes) * 100);
    }

    isConflicted(batch: Batch) {
        // Mock simple conflict: if on Metco6820 and delayed, pretend overlap
        return batch.status === 'Started' && batch.productionType === 'Metco6820' && batch.progress < 50; 
    }
}
