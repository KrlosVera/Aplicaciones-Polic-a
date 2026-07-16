/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DailyLog, MonthlyTotal } from '../types';
import { formatCurrency, MONTH_NAME_MAP } from '../utils';
import { DollarSign, Calendar, TrendingUp, Pizza, UtensilsCrossed, Moon, Activity, BarChart3, Printer } from 'lucide-react';

interface StatsDashboardProps {
  logs: DailyLog[];
  onOpenPrint?: () => void;
}

export default function StatsDashboard({ logs, onOpenPrint }: StatsDashboardProps) {
  // Calculate general statistics
  const totalSpend = logs.reduce((acc, log) => {
    return acc + log.items.reduce((sum, item) => sum + item.amount, 0);
  }, 0);

  const totalMeals = logs.reduce((acc, log) => acc + log.items.length, 0);
  const totalDays = logs.length;
  const dailyAverage = totalDays > 0 ? Math.round(totalSpend / totalDays) : 0;

  // Group by category for proportions
  const categoryTotals: Record<string, number> = {};
  logs.forEach(log => {
    log.items.forEach(item => {
      const cat = item.category || 'Otros';
      categoryTotals[cat] = (categoryTotals[cat] || 0) + item.amount;
    });
  });

  const almuerzoTotal = categoryTotals['Almuerzo'] || 0;
  const cenaTotal = categoryTotals['Cena'] || 0;
  const otrosTotal = Object.keys(categoryTotals).reduce((sum, key) => {
    if (key !== 'Almuerzo' && key !== 'Cena') {
      return sum + categoryTotals[key];
    }
    return sum;
  }, 0);

  // Group by month to calculate monthly totals
  const monthlyGroups: Record<string, { total: number; count: number; name: string; year: number }> = {};
  logs.forEach(log => {
    // Extract YYYY-MM from date
    const monthKey = log.date.substring(0, 7); // e.g., "2026-07"
    const [yearStr, monthStr] = monthKey.split('-');
    const yearNum = parseInt(yearStr) || 2026;
    const monthIndex = (parseInt(monthStr) || 7) - 1;
    const monthName = MONTH_NAME_MAP[monthIndex] || 'Julio';

    const daySum = log.items.reduce((sum, item) => sum + item.amount, 0);
    const dayCount = log.items.length;

    if (!monthlyGroups[monthKey]) {
      monthlyGroups[monthKey] = {
        total: 0,
        count: 0,
        name: monthName,
        year: yearNum
      };
    }
    monthlyGroups[monthKey].total += daySum;
    monthlyGroups[monthKey].count += dayCount;
  });

  // Convert monthly groups to sorted array
  const monthlyTotals: MonthlyTotal[] = Object.keys(monthlyGroups)
    .map(key => ({
      monthKey: key,
      monthName: monthlyGroups[key].name,
      year: monthlyGroups[key].year,
      total: monthlyGroups[key].total,
      count: monthlyGroups[key].count
    }))
    .sort((a, b) => b.monthKey.localeCompare(a.monthKey)); // Newest month first

  // Select the latest month's total for direct viewing
  const latestMonth = monthlyTotals[0];

  // Prepare simple daily chart data for the current active month (last 7 logs)
  const chartLogs = [...logs].sort((a, b) => a.date.localeCompare(b.date)).slice(-7);
  const maxDayTotal = chartLogs.length > 0 
    ? Math.max(...chartLogs.map(l => l.items.reduce((sum, i) => sum + i.amount, 0))) 
    : 1;

  return (
    <div className="space-y-4">
      {/* Primary Hero Metrics (Bento Style) */}
      <div className="grid grid-cols-2 gap-3">
        {/* Total Acumulado */}
        <div className="col-span-2 bg-gradient-to-br from-brand-700 to-brand-900 text-white p-5 rounded-2xl shadow-md relative overflow-hidden">
          <div className="absolute right-[-10px] bottom-[-10px] text-white opacity-10">
            <DollarSign className="w-40 h-40" />
          </div>
          
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-brand-100 uppercase tracking-wider">Total Acumulado General</p>
              <p id="total-accumulated" className="text-3xl font-extrabold mt-1 tracking-tight">
                {formatCurrency(totalSpend)}
              </p>
            </div>
            {onOpenPrint && (
              <button
                id="dashboard-pdf-btn"
                type="button"
                onClick={onOpenPrint}
                className="bg-white/20 hover:bg-white/30 text-white font-bold px-3 py-1.5 rounded-xl text-[10px] flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-95 border border-white/10"
              >
                <Printer className="w-3.5 h-3.5" />
                Exportar PDF
              </button>
            )}
          </div>

          <div className="flex gap-4 mt-3 pt-3 border-t border-brand-600 text-xs text-brand-100">
            <div>
              <span className="font-semibold block text-white">{totalDays}</span>
              Días Registrados
            </div>
            <div>
              <span className="font-semibold block text-white">{totalMeals}</span>
              Comidas Anotadas
            </div>
            <div>
              <span className="font-semibold block text-white">{formatCurrency(dailyAverage)}</span>
              Promedio Diario
            </div>
          </div>
        </div>

        {/* Gasto de este mes */}
        <div className="bg-white p-4 rounded-xl shadow-xs border border-slate-100 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-slate-400 mb-1">
              <Calendar className="w-4 h-4 text-brand-600" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Este Mes ({latestMonth?.monthName || 'Julio'})</span>
            </div>
            <p id="current-month-total" className="text-lg font-bold text-slate-800">
              {latestMonth ? formatCurrency(latestMonth.total) : '$ 0'}
            </p>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-medium">
            {latestMonth ? `${latestMonth.count} comidas registradas` : 'Sin registros'}
          </p>
        </div>

        {/* Promedio Diario */}
        <div className="bg-white p-4 rounded-xl shadow-xs border border-slate-100 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-slate-400 mb-1">
              <TrendingUp className="w-4 h-4 text-brand-600" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Promedio Diario</span>
            </div>
            <p id="daily-average" className="text-lg font-bold text-slate-800">
              {formatCurrency(dailyAverage)}
            </p>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-medium">
            Por día de gasto anotado
          </p>
        </div>
      </div>

      {/* Category distribution / Visual proportions */}
      <div className="bg-white p-4 rounded-xl shadow-xs border border-slate-100 space-y-3">
        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
          <Activity className="w-4 h-4 text-brand-600" />
          Proporción de Alimentos
        </h4>
        
        <div className="space-y-2">
          {/* Progress bar composite */}
          <div className="h-2.5 w-full bg-slate-100 rounded-full flex overflow-hidden">
            {totalSpend > 0 ? (
              <>
                <div 
                  style={{ width: `${(almuerzoTotal / totalSpend) * 100}%` }} 
                  className="bg-amber-500 h-full transition-all duration-500"
                  title={`Almuerzos: ${formatCurrency(almuerzoTotal)}`}
                />
                <div 
                  style={{ width: `${(cenaTotal / totalSpend) * 100}%` }} 
                  className="bg-indigo-500 h-full transition-all duration-500"
                  title={`Cenas: ${formatCurrency(cenaTotal)}`}
                />
                <div 
                  style={{ width: `${(otrosTotal / totalSpend) * 100}%` }} 
                  className="bg-rose-500 h-full transition-all duration-500"
                  title={`Otros: ${formatCurrency(otrosTotal)}`}
                />
              </>
            ) : (
              <div className="bg-slate-200 w-full h-full" />
            )}
          </div>

          {/* Legend with percentages */}
          <div className="grid grid-cols-3 gap-1 text-[10px] pt-1">
            <div className="flex items-center gap-1.5 font-medium text-slate-600">
              <span className="w-2.5 h-2.5 bg-amber-500 rounded-xs block" />
              <div className="truncate">
                <span className="font-bold block text-slate-800">Almuerzo</span>
                {totalSpend > 0 ? `${Math.round((almuerzoTotal / totalSpend) * 100)}%` : '0%'}
              </div>
            </div>
            <div className="flex items-center gap-1.5 font-medium text-slate-600">
              <span className="w-2.5 h-2.5 bg-indigo-500 rounded-xs block" />
              <div className="truncate">
                <span className="font-bold block text-slate-800">Cena</span>
                {totalSpend > 0 ? `${Math.round((cenaTotal / totalSpend) * 100)}%` : '0%'}
              </div>
            </div>
            <div className="flex items-center gap-1.5 font-medium text-slate-600">
              <span className="w-2.5 h-2.5 bg-rose-500 rounded-xs block" />
              <div className="truncate">
                <span className="font-bold block text-slate-800">Otros</span>
                {totalSpend > 0 ? `${Math.round((otrosTotal / totalSpend) * 100)}%` : '0%'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly totals table / "Lo que va de cada mes" */}
      <div id="monthly-breakdown-section" className="bg-white p-4 rounded-xl shadow-xs border border-slate-100">
        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-brand-600" />
          Lo que va de cada Mes
        </h4>
        <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto no-scrollbar">
          {monthlyTotals.length === 0 ? (
            <p className="text-xs text-slate-400 py-3 text-center">Aún no hay registros mensuales.</p>
          ) : (
            monthlyTotals.map((month) => (
              <div id={`month-row-${month.monthKey}`} key={month.monthKey} className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0">
                <div>
                  <span className="text-sm font-bold text-slate-800 block">{month.monthName} {month.year}</span>
                  <span className="text-[10px] text-slate-500 font-medium">{month.count} comidas</span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-brand-700 block">{formatCurrency(month.total)}</span>
                  <span className="text-[10px] text-slate-400 font-medium">Total</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Expense Trend Chart (Last 7 Logs) */}
      {chartLogs.length > 0 && (
        <div className="bg-white p-4 rounded-xl shadow-xs border border-slate-100">
          <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-brand-600" />
            Tendencia de Gastos (Últimos 7 días anotados)
          </h4>
          <div className="flex items-end justify-between h-24 pt-2 px-1">
            {chartLogs.map((log) => {
              const daySum = log.items.reduce((sum, item) => sum + item.amount, 0);
              const heightPercent = maxDayTotal > 0 ? (daySum / maxDayTotal) * 100 : 0;
              return (
                <div key={log.id} className="flex flex-col items-center flex-1 group">
                  {/* Bar */}
                  <div className="w-7 bg-slate-100 rounded-t-md h-16 flex items-end relative overflow-hidden">
                    <div 
                      style={{ height: `${heightPercent}%` }} 
                      className="bg-brand-500 hover:bg-brand-600 w-full rounded-t-md transition-all duration-500 relative"
                    >
                      {/* Tooltip on hover */}
                      <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 bg-slate-900 text-white text-[8px] px-1 py-0.5 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap">
                        {formatCurrency(daySum)}
                      </span>
                    </div>
                  </div>
                  {/* Label */}
                  <span className="text-[9px] font-bold text-slate-500 mt-1.5 truncate w-10 text-center">
                    {log.dayOfWeek.substring(0, 3)} {log.dayNumber}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
