import { Component, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '../store';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatIconModule],
  template: `
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 h-full">
      <!-- LEFT SIDE: KPI & PRODUCTION LINES -->
      <div class="xl:col-span-8 flex flex-col gap-6">
          <!-- KPI Strip -->
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div class="bg-white p-4 border border-gray-200 rounded shadow-sm">
                  <p class="text-xs font-bold text-gray-400 uppercase tracking-wider">Lines Active</p>
                  <p class="text-3xl font-mono font-bold mt-1">{{ linesActive() }}</p>
              </div>
              
              <div class="bg-white p-4 border border-gray-200 rounded shadow-sm">
                  <p class="text-xs font-bold text-gray-400 uppercase tracking-wider">Batches Running</p>
                  <p class="text-3xl font-mono font-bold mt-1">{{ batchesRunning() }}</p>
              </div>

              <div class="bg-white p-4 border border-gray-200 rounded shadow-sm"
                   [ngClass]="linesDelayed() > 0 ? 'border-l-4 border-l-[#eb0000]' : ''">
                  <p class="text-xs font-bold uppercase tracking-wider" [ngClass]="linesDelayed() > 0 ? 'text-[#eb0000]' : 'text-gray-400'">Lines Delayed</p>
                  <p class="text-3xl font-mono font-bold mt-1" [ngClass]="linesDelayed() > 0 ? 'text-[#eb0000]' : 'text-gray-900'">{{ linesDelayed() }}</p>
              </div>

              <div class="bg-white p-4 border border-gray-200 rounded shadow-sm"
                   [ngClass]="unacknowledgedAlerts() > 0 ? 'border-l-4 border-l-yellow-500' : ''">
                  <p class="text-xs font-bold uppercase tracking-wider" [ngClass]="unacknowledgedAlerts() > 0 ? 'text-yellow-600' : 'text-gray-400'">Alerts Today</p>
                  <p class="text-3xl font-mono font-bold mt-1">{{ unacknowledgedAlerts() }}</p>
              </div>
          </div>

          <!-- Production Lines -->
          <div class="flex-1 flex flex-col gap-4">
              <h2 class="text-sm font-bold text-gray-500 uppercase tracking-widest">Active Production Lines</h2>
              
              @for (line of lines(); track line.id) {
                  <div class="bg-white border border-gray-200 rounded p-4 flex flex-col gap-4 shadow-sm"
                       [ngClass]="{
                          'border-l-4 border-l-green-500': line.status === 'Running',
                          'border-l-4 border-l-[#eb0000]': line.status === 'Delayed',
                          'border-dashed border-gray-300 opacity-70 bg-gray-50': line.status === 'Idle'
                       }">
                      
                      <div class="flex justify-between items-start">
                          <div>
                              <div class="flex items-center gap-2">
                                  <a [routerLink]="['/line', line.id]" class="text-lg font-bold hover:text-[#eb0000] cursor-pointer" [ngClass]="line.status === 'Idle' ? 'text-gray-400' : 'text-gray-900'">{{ line.name }}</a>
                                  <span class="px-2 py-0.5 rounded-full bg-gray-100 text-[10px] font-bold text-gray-600 border border-gray-200">{{ line.productionType }}</span>
                                  <span class="px-2 py-0.5 rounded-full text-[10px] font-bold"
                                        [ngClass]="{
                                          'bg-green-100 text-green-700': line.status === 'Running',
                                          'bg-red-100 text-[#eb0000]': line.status === 'Delayed',
                                          'bg-gray-200 text-gray-500 border border-gray-300': line.status === 'Idle'
                                        }">
                                      {{ line.status | uppercase }}
                                  </span>
                              </div>
                              @if (line.status !== 'Idle') {
                                <p class="text-xs font-mono text-gray-400 mt-1 uppercase">Batch {{ line.currentBatchId }} • {{ line.machineCount }} Machines Active</p>
                              }
                          </div>
                          
                          <div class="flex flex-col items-end gap-2">
                              @if (line.status !== 'Idle') {
                                <div class="flex items-center gap-2">
                                  <span class="h-3 w-3 rounded-full"
                                        [ngClass]="{
                                           'bg-green-500': line.flag === 'Green',
                                           'bg-yellow-500': line.flag === 'Yellow',
                                           'bg-[#eb0000]': line.flag === 'Red'
                                        }"></span>
                                  <span class="text-xs font-bold uppercase tracking-tighter" [ngClass]="{
                                    'text-green-600': line.flag === 'Green',
                                    'text-yellow-600': line.flag === 'Yellow',
                                    'text-[#eb0000]': line.flag === 'Red'
                                  }">
                                    {{ line.flag === 'Green' ? 'OK' : (line.flag === 'Yellow' ? 'Attention Required' : 'Critical Issue') }}
                                  </span>
                                </div>
                                <p class="text-xs text-gray-400 font-mono">Est. Complete: {{ line.estCompletion }}</p>
                              } @else {
                                <button routerLink="/batches" class="px-4 py-2 bg-white border border-gray-300 text-xs font-bold text-gray-700 rounded shadow-sm hover:bg-gray-100 transition-colors">PLAN NEW BATCH</button>
                              }
                          </div>
                      </div>

                      @if (line.status !== 'Idle') {
                        <div>
                            <div class="flex justify-between text-[10px] mb-1 font-bold text-gray-500">
                                <span>PROGRESS</span>
                                <span>{{ line.progress }}%</span>
                            </div>
                            <div class="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                                <div class="h-full rounded-full transition-all duration-300" 
                                     [style.width.%]="line.progress"
                                     [ngClass]="line.status === 'Delayed' ? 'bg-[#eb0000]' : 'bg-green-500'">
                                </div>
                            </div>
                        </div>

                        <!-- Keep the health flags buttons from original component as they are functional -->
                        <div class="pt-2 border-t border-gray-100 flex items-center justify-between">
                            <span class="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Set Line Health</span>
                            <div class="flex gap-1.5">
                               <button class="w-6 h-6 rounded-full border-2 transition-transform" 
                                       [ngClass]="line.flag === 'Green' ? 'bg-green-500 border-green-700 scale-110 shadow-sm' : 'bg-gray-200 border-transparent hover:bg-green-200'"
                                       (click)="setFlag(line.id, 'Green')" aria-label="Green Flag" title="OK"></button>
                               <button class="w-6 h-6 rounded-full border-2 transition-transform" 
                                       [ngClass]="line.flag === 'Yellow' ? 'bg-yellow-500 border-yellow-700 scale-110 shadow-sm' : 'bg-gray-200 border-transparent hover:bg-yellow-200'"
                                       (click)="setFlag(line.id, 'Yellow')" aria-label="Yellow Flag" title="Needs Attention"></button>
                               <button class="w-6 h-6 rounded-full border-2 transition-transform" 
                                       [ngClass]="line.flag === 'Red' ? 'bg-red-500 border-red-700 scale-110 shadow-sm' : 'bg-gray-200 border-transparent hover:bg-red-200'"
                                       (click)="setFlag(line.id, 'Red')" aria-label="Red Flag" title="Bad Batch"></button>
                            </div>
                        </div>
                      }
                  </div>
              }
          </div>
      </div>

      <!-- RIGHT SIDE: MACHINE STATUS & ALERTS -->
      <div class="xl:col-span-4 flex flex-col gap-6">
        <div class="bg-white border border-gray-200 rounded p-4 flex flex-col flex-1 shadow-sm">
          <h2 class="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Machine Status</h2>
          <div class="grid grid-cols-2 gap-3">
             @for (machine of machines(); track machine.id) {
                <div class="p-2 border rounded bg-gray-50 flex items-center gap-3 transition-colors"
                     [ngClass]="{
                        'border-gray-100': machine.state !== 'Offline' && machine.connection !== 'Offline',
                        'border-[#eb0000] border-dashed bg-red-50 animate-pulse': machine.connection === 'Offline'
                     }">
                  <div class="h-2 w-2 rounded-full shrink-0" 
                       [ngClass]="{
                          'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]': machine.state === 'In Progress' && machine.connection === 'Online',
                          'bg-green-400': machine.state === 'Finished' && machine.connection === 'Online',
                          'bg-yellow-500': machine.connection === 'Connecting',
                          'bg-gray-300': machine.state === 'Idling' || machine.connection === 'Unknown',
                          'bg-[#eb0000]': machine.connection === 'Offline'
                       }"></div>
                  <div class="min-w-0">
                    <p class="text-[10px] font-bold leading-none truncate" [ngClass]="machine.connection === 'Offline' ? 'text-[#eb0000]' : 'text-gray-900'">{{ machine.name }}</p>
                    <p class="text-[9px] font-mono leading-none mt-1 truncate" [ngClass]="machine.connection === 'Offline' ? 'text-red-400' : 'text-gray-400'">
                       {{ machine.connection === 'Offline' ? 'OFFLINE' : (machine.connection === 'Connecting' ? 'SYNCING' : machine.ip) }}
                    </p>
                  </div>
                </div>
             }
          </div>

          <!-- Alerts List -->
          <div class="mt-6 flex-1 flex flex-col border-t border-gray-100 pt-4">
            <div class="flex justify-between items-center mb-3">
              <h3 class="text-xs font-bold text-gray-400 uppercase tracking-widest">Recent Alerts</h3>
              <span class="text-[10px] text-[#eb0000] font-bold cursor-pointer hover:underline">VIEW ALL</span>
            </div>
            <div class="space-y-2 overflow-y-auto max-h-[300px]">
               @for (alert of alerts(); track alert.id) {
                  <div class="text-[11px] p-2 border-l-2 rounded-r transition-colors"
                       [ngClass]="{
                          'bg-red-50 border-[#eb0000]': alert.severity === 'Error',
                          'bg-yellow-50 border-yellow-500': alert.severity === 'Warning',
                          'bg-gray-50 border-gray-300': alert.severity === 'Info'
                       }">
                    <div class="flex justify-between font-bold mb-0.5"
                         [ngClass]="{
                            'text-[#eb0000]': alert.severity === 'Error',
                            'text-yellow-700': alert.severity === 'Warning',
                            'text-gray-700': alert.severity === 'Info'
                         }">
                      <span>{{ alert.severity }}</span>
                      <span class="font-normal opacity-70">{{ alert.timestamp | date:'shortTime' }}</span>
                    </div>
                    <p class="text-gray-600">{{ alert.message }}</p>
                  </div>
               }
            </div>
          </div>
        </div>

        <button routerLink="/batches" class="w-full bg-[#eb0000] hover:bg-[#c40000] text-white py-4 rounded font-bold text-sm shadow-lg transition-all flex items-center justify-center gap-2 shrink-0">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
          CREATE NEW BATCH
        </button>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit, OnDestroy {
    lines = Store.lines;
    alerts = Store.alerts;
    machines = Store.machines;

    linesActive = computed(() => this.lines().filter(l => l.status === 'Running' || l.status === 'Delayed').length);
    batchesRunning = computed(() => this.lines().filter(l => l.currentBatchId).length);
    linesDelayed = computed(() => this.lines().filter(l => l.status === 'Delayed').length);
    unacknowledgedAlerts = computed(() => this.alerts().filter(a => !a.acknowledged).length);

    intervalId: ReturnType<typeof setInterval> | undefined;

    ngOnInit() {
        // Simulate real-time progress
        if(typeof window !== 'undefined') {
            this.intervalId = setInterval(() => {
                Store.lines.update(lines => lines.map(l => {
                    if (l.status === 'Running' || l.status === 'Delayed') {
                        const nextProg = Math.min(l.progress + 1, 100);
                        if (nextProg === 100) {
                            return { ...l, progress: 100, status: 'Idle', currentBatchId: undefined, productionType: 'Idle', estCompletion: '-' };
                        }
                        return { ...l, progress: nextProg };
                    }
                    return l;
                }));
            }, 10000);
        }
    }

    ngOnDestroy() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }
    }

    setFlag(lineId: string, flag: 'Green' | 'Yellow' | 'Red') {
        Store.lines.update(lines => lines.map(l => l.id === lineId ? { ...l, flag } : l));
    }
}
