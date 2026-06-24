import { Component, computed } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Store, Role } from './store';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule, FormsModule, MatIconModule],
  template: `
    <div class="flex flex-col h-screen w-full bg-[#F3F4F6] text-[#1F2937] overflow-hidden font-sans">
      <!-- Top Navigation Bar -->
      <nav class="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-200 shadow-sm shrink-0 z-20">
        <div class="flex items-center gap-6">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 bg-[#eb0000] flex items-center justify-center rounded">
              <span class="text-white font-black text-xl">P</span>
            </div>
            <h1 class="text-xl font-bold tracking-tight">Prod<span class="text-[#eb0000]">Manager</span></h1>
          </div>
          <div class="h-6 w-px bg-gray-200 mx-2"></div>
          <div class="flex items-center gap-4 text-sm font-medium text-gray-500">
            @for (item of filteredMenu; track item.path) {
                <a [routerLink]="item.path" 
                   routerLinkActive="text-[#eb0000] border-b-2 border-[#eb0000] pb-1"
                   [routerLinkActiveOptions]="{exact: item.exact}"
                   class="hover:text-gray-900 cursor-pointer transition-colors pb-1 border-b-2 border-transparent">
                   {{ item.label }}
                </a>
            }
          </div>
        </div>
        
        <div class="flex items-center gap-4">
          <!-- Role Switcher styled from theme -->
          <div class="flex items-center bg-gray-100 rounded-lg p-1">
            @for (role of roles; track role) {
                <button (click)="onRoleChange(role)"
                        [ngClass]="roleSignal() === role ? 'bg-white shadow-sm text-[#eb0000]' : 'text-gray-500 hover:text-gray-700'"
                        class="px-3 py-1 text-xs font-semibold rounded transition-colors">
                  {{ role }}
                </button>
            }
          </div>
          
          <!-- Notification Bell -->
          <div class="relative px-2 py-1 cursor-pointer">
            <svg class="w-6 h-6 text-gray-500 hover:text-gray-900 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path>
            </svg>
            @if (unreadCount() > 0) {
              <span class="absolute top-0 right-1 block h-4 w-4 bg-[#eb0000] text-white text-[10px] font-bold text-center rounded-full border-2 border-white">
                {{ unreadCount() > 9 ? '9+' : unreadCount() }}
              </span>
            }
          </div>
          
          <div class="w-8 h-8 rounded-full bg-gray-300 border border-gray-200 overflow-hidden">
            <div class="w-full h-full bg-gradient-to-br from-gray-400 to-gray-600"></div>
          </div>
        </div>
      </nav>

      <!-- Main Content Area -->
      <main class="flex-1 overflow-auto p-6 h-full">
         <router-outlet></router-outlet>
      </main>

      <!-- Footer / Status Bar -->
      <footer class="bg-white border-t border-gray-200 px-6 py-2 flex justify-between items-center shrink-0 z-10">
        <div class="flex items-center gap-4 text-[10px] font-mono text-gray-400">
          <div class="flex items-center gap-1.5">
            <span class="h-1.5 w-1.5 rounded-full bg-green-500"></span>
            SYSTEMS ONLINE
          </div>
          <span>|</span>
          <div>SERVER: PROD-MS-01</div>
          <span>|</span>
          <div>LAST SYNC: 2026-06-17 06:35:00</div>
        </div>
        <div class="text-[10px] text-gray-400 italic">
          Oerlikon ProdManager v22.4.0-build.182
        </div>
      </footer>
    </div>
  `
})
export class LayoutComponent {
    roles: Role[] = ['Operator', 'Planner', 'Admin'];
    roleSignal = Store.role;

    menuItems = [
        { path: '/', label: 'Dashboard', roles: ['Operator', 'Planner', 'Admin'], exact: true },
        { path: '/schedule', label: 'Schedule', roles: ['Planner', 'Admin'], exact: false },
        { path: '/batches', label: 'Batch Mgmt', roles: ['Operator', 'Planner', 'Admin'], exact: false },
        { path: '/machines', label: 'Machine View', roles: ['Operator', 'Planner', 'Admin'], exact: false },
        { path: '/devices', label: 'Device Status', roles: ['Planner', 'Admin'], exact: false },
        { path: '/operator', label: 'Operator Console', roles: ['Operator', 'Planner', 'Admin'], exact: false },
        { path: '/capacity', label: 'Capacity', roles: ['Planner', 'Admin'], exact: false },
        { path: '/admin', label: 'Admin', roles: ['Admin'], exact: false },
    ];

    get filteredMenu() {
        const currentRole = this.roleSignal();
        return this.menuItems.filter(item => item.roles.includes(currentRole));
    }

    unreadCount = computed(() => {
        return Store.alerts().filter(a => !a.acknowledged).length;
    });

    onRoleChange(newRole: Role) {
        Store.role.set(newRole);
    }
}
