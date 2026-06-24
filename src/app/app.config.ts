import {
  ApplicationConfig,
  provideZonelessChangeDetection,
} from '@angular/core';
import {provideRouter} from '@angular/router';
import {providePrimeNG} from 'primeng/config';
import Aura from '@primeng/themes/aura';
import { definePreset } from '@primeng/themes';

import {routes} from './app.routes';

const AppPreset = definePreset(Aura, {
    semantic: {
        primary: {
            50: '#ffebeb',
            100: '#ffd6d6',
            200: '#ffadad',
            300: '#ff7a7a',
            400: '#ff4747',
            500: '#eb0000',
            600: '#cc0000',
            700: '#a30000',
            800: '#800000',
            900: '#660404',
            950: '#380000'
        }
    }
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(), 
    provideRouter(routes),
    providePrimeNG({
      theme: {
        preset: AppPreset,
        options: {
          darkModeSelector: '.dark',
          cssLayer: {
            name: 'primeng',
             order: 'tailwind-base, primeng, tailwind-utilities'
          }
        }
      }
    })
  ],
};
