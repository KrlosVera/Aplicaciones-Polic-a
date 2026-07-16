/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DailyLog, ExpenseItem } from './types';

// Helper to generate a small unique ID
export function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

const DAYS_NORMALIZED = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
const MONTHS_NORMALIZED = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
];

export const MONTH_NAME_MAP: Record<number, string> = {
  0: 'Enero', 1: 'Febrero', 2: 'Marzo', 3: 'Abril', 4: 'Mayo', 5: 'Junio',
  6: 'Julio', 7: 'Agosto', 8: 'Septiembre', 9: 'Octubre', 10: 'Noviembre', 11: 'Diciembre'
};

export const DAY_NAME_MAP: Record<number, string> = {
  0: 'Domingo', 1: 'Lunes', 2: 'Martes', 3: 'Miércoles', 4: 'Jueves', 5: 'Viernes', 6: 'Sábado'
};

function cleanAndNormalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function parseNotesToLogs(text: string, defaultYear = 2026): DailyLog[] {
  const lines = text.split('\n');
  const logs: DailyLog[] = [];
  let currentLog: DailyLog | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Skip general header line
    if (cleanAndNormalize(trimmed) === 'contrata comidas') {
      continue;
    }

    const normalized = cleanAndNormalize(trimmed);
    const words = normalized.split(/\s+/);
    
    // Check if first word matches a day name
    const firstWord = words[0] || '';
    const isDay = DAYS_NORMALIZED.some(day => firstWord.startsWith(day) || day.startsWith(firstWord)) || 
                  ['jue', 'vie', 'sab', 'dom', 'lun', 'mar', 'mie'].includes(firstWord.substring(0, 3));
    
    // Find numeric day
    const dayNumberIndex = words.findIndex(w => /^\d+$/.test(w));
    
    // Find month
    const monthIndex = words.findIndex(w => 
      MONTHS_NORMALIZED.some(month => w.includes(month) || month.includes(w))
    );

    if (isDay && dayNumberIndex !== -1 && monthIndex !== -1) {
      // Save previously accumulated log if valid
      if (currentLog && currentLog.items.length > 0) {
        logs.push(currentLog);
      }

      const dayNum = parseInt(words[dayNumberIndex]);
      
      // Determine month name and 0-based month number
      const parsedMonthWord = words[monthIndex];
      let monthNum = 6; // Default to July (6)
      const foundMonthIdx = MONTHS_NORMALIZED.findIndex(month => parsedMonthWord.includes(month) || month.includes(parsedMonthWord));
      if (foundMonthIdx !== -1) {
        monthNum = foundMonthIdx;
      }

      // Format ISO date (e.g. 2026-07-02)
      const dateString = `${defaultYear}-${String(monthNum + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
      
      // Get canonical day of week in Spanish
      let displayDayOfWeek = 'Jueves';
      try {
        const d = new Date(dateString + 'T00:00:00');
        if (!isNaN(d.getTime())) {
          displayDayOfWeek = DAY_NAME_MAP[d.getDay()];
        }
      } catch (e) {
        // Fallback capitalization
        const originalFirstWord = trimmed.split(/\s+/)[0] || 'Jueves';
        displayDayOfWeek = originalFirstWord.charAt(0).toUpperCase() + originalFirstWord.slice(1);
      }

      currentLog = {
        id: generateId(),
        date: dateString,
        dayOfWeek: displayDayOfWeek,
        dayNumber: dayNum,
        monthName: MONTH_NAME_MAP[monthNum] || 'Julio',
        items: []
      };
      continue;
    }

    // Check if it's an item line (starts with hyphen or has a colon)
    if (trimmed.startsWith('-') || trimmed.includes(':')) {
      if (!currentLog) {
        // If there is no active day log, create a default using today
        const today = new Date();
        const dateString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        currentLog = {
          id: generateId(),
          date: dateString,
          dayOfWeek: DAY_NAME_MAP[today.getDay()],
          dayNumber: today.getDate(),
          monthName: MONTH_NAME_MAP[today.getMonth()],
          items: []
        };
      }

      // Clean prefix if any
      let content = trimmed;
      if (trimmed.startsWith('-')) {
        content = trimmed.substring(1).trim();
      }

      const colonIndex = content.indexOf(':');
      let category = 'Almuerzo';
      let rest = content;

      if (colonIndex !== -1) {
        category = content.substring(0, colonIndex).trim();
        // Capitalize category nicely
        category = category.charAt(0).toUpperCase() + category.slice(1).toLowerCase();
        rest = content.substring(colonIndex + 1).trim();
      }

      // Check for note/description in parentheses (e.g. "Valoyes")
      let notes = '';
      const openParen = rest.indexOf('(');
      const closeParen = rest.indexOf(')');
      if (openParen !== -1 && closeParen !== -1 && closeParen > openParen) {
        notes = rest.substring(openParen + 1, closeParen).trim();
        rest = rest.substring(0, openParen).trim();
      }

      // Parse amount (strip out dots and dollar signs)
      const cleanedAmount = rest.replace(/[^0-9]/g, '');
      const amount = parseInt(cleanedAmount) || 0;

      currentLog.items.push({
        id: generateId(),
        category,
        amount,
        notes
      });
    }
  }

  // Push final log
  if (currentLog && currentLog.items.length > 0) {
    logs.push(currentLog);
  }

  return logs;
}

export function exportLogsToNotes(logs: DailyLog[]): string {
  // Sort logs chronologically for exporting
  const sorted = [...logs].sort((a, b) => a.date.localeCompare(b.date));
  let result = 'Contrata Comidas\n\n';

  for (const log of sorted) {
    result += `${log.dayOfWeek} ${log.dayNumber} ${log.monthName}\n`;
    for (const item of log.items) {
      const noteStr = item.notes ? ` (${item.notes})` : '';
      const amountStr = item.amount.toString().replace(/\B(?=(\d{3})+(\d{3})*(?!\d))/g, ".");
      result += `- ${item.category}: ${amountStr}${noteStr}\n`;
    }
  }

  return result.trim();
}

export function formatCurrency(amount: number): string {
  const formatted = amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `$ ${formatted}`;
}

export function getSpanishDateMetadata(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00');
  const dayNum = d.getDate();
  const dayOfWeek = DAY_NAME_MAP[d.getDay()] || 'Lunes';
  const monthName = MONTH_NAME_MAP[d.getMonth()] || 'Julio';
  return {
    dayOfWeek,
    dayNumber: dayNum,
    monthName,
    year: d.getFullYear()
  };
}

export const DEFAULT_RAW_NOTES = `Contrata Comidas

Jueves 2 Julio
- Almuerzo: 12.000 (Valoyes)
- Cena: 9000
Viernes 3 Julio
- Cena: 9000
Sábado 4 Julio
- Almuerzo: 12.000
- Cena: 9000
Domingo 5 Julio
- Almuerzo: 12.000
- Cena: 9000
Lunes 6 Julio
- Almuerzo: 12.000
- Cena: 9000
Martes 7 Julio
- Almuerzo: 12.000
- Cena: 9000
Miércoles 8 Julio
- Almuerzo: 12.000
- Cena: 9000
Jueves 9 Julio
- Almuerzo: 12.000
- Cena: 9000
Viernes 10 Julio
- Cena: 9000
Sabado 11 Julio
- Almuerzo: 12.000
- Cena: 9000
Martes 14 Julio
- Almuerzo: 12.000
- Cena: 9000
Martes 15 Julio
- Cena: 9000`;
