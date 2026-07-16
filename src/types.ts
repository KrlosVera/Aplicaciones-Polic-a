/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type MealCategory = 'Almuerzo' | 'Cena' | 'Desayuno' | 'Mecato' | 'Otro';

export interface ExpenseItem {
  id: string;
  category: string; // e.g. 'Almuerzo', 'Cena'
  amount: number;
  notes: string; // e.g. 'Valoyes'
}

export interface DailyLog {
  id: string;
  date: string; // YYYY-MM-DD
  dayOfWeek: string; // e.g. 'Jueves'
  dayNumber: number; // e.g. 2
  monthName: string; // e.g. 'Julio'
  items: ExpenseItem[];
}

export interface MonthlyTotal {
  monthKey: string; // e.g. "2026-07"
  monthName: string; // e.g. "Julio"
  year: number;
  total: number;
  count: number;
}
