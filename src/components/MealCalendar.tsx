/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DailyLog } from '../types';
import { formatCurrency, MONTH_NAME_MAP, DAY_NAME_MAP } from '../utils';
import { ChevronLeft, ChevronRight, Calendar, Info, HelpCircle } from 'lucide-react';

interface MealCalendarProps {
  logs: DailyLog[];
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (date: string) => void;
}

export default function MealCalendar({ logs, selectedDate, onSelectDate }: MealCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-based

  // Get total days in current month
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Get day of the week for the 1st of the month (0 = Sunday, 1 = Monday, etc.)
  // We want to align the calendar grid. Let's make it start on Monday.
  // 0: Mon, 1: Tue, 2: Wed, 3: Thu, 4: Fri, 5: Sat, 6: Sun
  let firstDayIndex = new Date(year, month, 1).getDay();
  // Adjust so Monday is 0 and Sunday is 6
  firstDayIndex = firstDayIndex === 0 ? 6 : firstDayIndex - 1;

  // Navigate months
  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Convert day number to YYYY-MM-DD string
  const formatDateString = (dayNum: number) => {
    const y = year;
    const m = String(month + 1).padStart(2, '0');
    const d = String(dayNum).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  // Build calendar days array
  const calendarDays = [];
  
  // Empty spaces for previous month's padding
  for (let i = 0; i < firstDayIndex; i++) {
    calendarDays.push(null);
  }

  // Days of the month
  for (let d = 1; d <= daysInMonth; d++) {
    calendarDays.push(d);
  }

  // Find daily log by date string
  const getLogForDate = (dateStr: string) => {
    return logs.find(log => log.date === dateStr);
  };

  const weekdays = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];

  return (
    <div className="bg-white p-4 rounded-2xl shadow-xs border border-slate-100 space-y-3">
      {/* Calendar Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-brand-600" />
          <h3 className="text-sm font-bold text-slate-800">
            {MONTH_NAME_MAP[month]} {year}
          </h3>
        </div>
        
        <div className="flex items-center gap-1">
          <button
            id="prev-month-btn"
            type="button"
            onClick={prevMonth}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            id="next-month-btn"
            type="button"
            onClick={nextMonth}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Weekday indicators */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {weekdays.map((day, idx) => (
          <span key={idx} className="text-[10px] font-bold text-slate-400 uppercase tracking-wider py-1">
            {day}
          </span>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1.5">
        {calendarDays.map((dayNum, index) => {
          if (dayNum === null) {
            return <div key={`empty-${index}`} className="aspect-square" />;
          }

          const dateStr = formatDateString(dayNum);
          const isSelected = selectedDate === dateStr;
          const log = getLogForDate(dateStr);
          const hasFood = log && log.items.length > 0;

          // Compute daily total if any
          const dayTotal = hasFood 
            ? log.items.reduce((sum, item) => sum + item.amount, 0)
            : 0;

          // Categorize meal icons present
          const hasAlmuerzo = log?.items.some(i => i.category.toLowerCase().includes('almuerzo'));
          const hasCena = log?.items.some(i => i.category.toLowerCase().includes('cena'));
          const hasOther = log?.items.some(i => !i.category.toLowerCase().includes('almuerzo') && !i.category.toLowerCase().includes('cena'));

          return (
            <button
              id={`cal-day-${dateStr}`}
              key={`day-${dayNum}`}
              type="button"
              onClick={() => onSelectDate(dateStr)}
              className={`aspect-square rounded-xl flex flex-col items-center justify-between p-1 border transition-all relative cursor-pointer ${
                isSelected
                  ? 'bg-brand-600 border-brand-600 text-white font-extrabold shadow-md ring-2 ring-brand-100 scale-105 z-10'
                  : hasFood
                    ? 'bg-emerald-50/75 border-emerald-200 text-slate-800 hover:bg-emerald-100'
                    : 'bg-slate-50/50 border-slate-100 text-slate-500 hover:bg-slate-100'
              }`}
            >
              {/* Day Number */}
              <span className="text-[11px] font-bold self-start leading-none">
                {dayNum}
              </span>

              {/* Status Indicator / Cost amount */}
              {hasFood ? (
                <div className="w-full flex flex-col items-center justify-center shrink-0">
                  <span className={`text-[7px] font-bold leading-none scale-90 ${isSelected ? 'text-brand-100' : 'text-emerald-700'}`}>
                    {dayTotal >= 1000 ? `${Math.round(dayTotal / 1000)}k` : dayTotal}
                  </span>
                  
                  {/* Category dots */}
                  <div className="flex gap-0.5 mt-0.5 justify-center">
                    {hasAlmuerzo && (
                      <span className={`w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-amber-500'}`} title="Almuerzo" />
                    )}
                    {hasCena && (
                      <span className={`w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-indigo-500'}`} title="Cena" />
                    )}
                    {hasOther && (
                      <span className={`w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-rose-500'}`} title="Otro" />
                    )}
                  </div>
                </div>
              ) : (
                <span className="text-[7px] text-slate-300 font-medium scale-90 leading-none">
                  -
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Calendar Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-50 text-[10px] text-slate-500 font-medium">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Con comida</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-slate-300" />
            <span>Día vacío</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <span className="scale-90">Alm.</span>
          </div>
          <div className="flex items-center gap-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
            <span className="scale-90">Cena</span>
          </div>
          <div className="flex items-center gap-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            <span className="scale-90">Otro</span>
          </div>
        </div>
      </div>
    </div>
  );
}
