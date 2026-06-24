import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgxEchartsDirective, provideEchartsCore } from 'ngx-echarts';
import * as echarts from 'echarts/core';
import { BarChart, BarSeriesOption } from 'echarts/charts';
import { GridComponent, TooltipComponent, LegendComponent, TitleComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { Store } from '../store';

echarts.use([BarChart, GridComponent, TooltipComponent, LegendComponent, TitleComponent, CanvasRenderer]);

import { EChartsOption } from 'echarts';

@Component({
  selector: 'app-capacity',
  standalone: true,
  imports: [CommonModule, NgxEchartsDirective],
  providers: [
    provideEchartsCore({ echarts })
  ],
  template: `
    <div class="flex flex-col gap-6">
        <h2 class="text-2xl font-bold text-gray-900">Capacity Overview</h2>

        <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
             <div echarts [options]="chartOptions()" class="h-[500px] w-full"></div>
        </div>
    </div>
  `
})
export class CapacityComponent {
    lines = Store.lines;

    chartOptions = computed<EChartsOption>(() => {
        const weeks = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'];
        const lineData = this.lines();
        
        const seriesData: BarSeriesOption[] = [];
        
        lineData.forEach(line => {
            seriesData.push({
                name: line.name + ' Planned',
                type: 'bar',
                stack: line.name,
                data: line.plannedHours,
                itemStyle: {
                    color: (params: { dataIndex: number }) => {
                        const planned = line.plannedHours[params.dataIndex];
                        const avail = line.availableHours[params.dataIndex];
                        return planned > avail ? '#eb0000' : '#4b5563'; // Red if over capacity, else grey
                    }
                }
            });
            seriesData.push({
                name: line.name + ' Available Margin',
                type: 'bar',
                stack: line.name,
                data: line.plannedHours.map((p, i) => Math.max(0, line.availableHours[i] - p)),
                itemStyle: {
                    color: '#e5e7eb' // Light grey for remaining capacity
                }
            });
        });

        return {
            tooltip: {
                trigger: 'axis',
                axisPointer: { type: 'shadow' }
            },
            legend: {
                data: lineData.map(l => l.name + ' Planned')
            },
            grid: {
                left: '3%',
                right: '4%',
                bottom: '3%',
                containLabel: true
            },
            xAxis: {
                type: 'category',
                data: weeks
            },
            yAxis: {
                type: 'value',
                name: 'Hours'
            },
            series: seriesData
        };
    });
}
