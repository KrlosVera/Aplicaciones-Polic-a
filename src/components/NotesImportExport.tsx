/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Clipboard, Check, RefreshCw, Upload, Download, AlertCircle } from 'lucide-react';
import { DailyLog } from '../types';
import { parseNotesToLogs, exportLogsToNotes, DEFAULT_RAW_NOTES } from '../utils';

interface NotesImportExportProps {
  logs: DailyLog[];
  onImportLogs: (importedLogs: DailyLog[], overwrite: boolean) => void;
}

export default function NotesImportExport({ logs, onImportLogs }: NotesImportExportProps) {
  const [activeTab, setActiveTab] = useState<'import' | 'export'>('import');
  const [inputText, setInputText] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [overwriteMode, setOverwriteMode] = useState<boolean>(true);

  const handleImport = () => {
    setError('');
    setSuccess('');
    if (!inputText.trim()) {
      setError('Por favor pega tus notas de comida en el cuadro de texto.');
      return;
    }

    try {
      const parsed = parseNotesToLogs(inputText);
      if (parsed.length === 0) {
        setError('No se pudieron encontrar registros de días válidos con formato: "Día de la semana Número Mes" seguido de líneas de comidas.');
        return;
      }

      // Count meals parsed
      const totalParsedMeals = parsed.reduce((sum, log) => sum + log.items.length, 0);
      onImportLogs(parsed, overwriteMode);
      setSuccess(`¡Éxito! Se cargaron ${parsed.length} días con ${totalParsedMeals} comidas.`);
      setInputText('');
    } catch (e) {
      setError('Error al procesar el texto. Verifica que siga el formato estándar.');
    }
  };

  const handleExport = () => {
    const exportedText = exportLogsToNotes(logs);
    navigator.clipboard.writeText(exportedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadExampleNotes = () => {
    setInputText(DEFAULT_RAW_NOTES);
    setError('');
    setSuccess('');
  };

  return (
    <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-100 space-y-4">
      {/* Tab Switcher */}
      <div className="flex border-b border-slate-100 pb-1">
        <button
          id="tab-import-notes"
          type="button"
          onClick={() => { setActiveTab('import'); setError(''); setSuccess(''); }}
          className={`flex-1 text-center py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all ${
            activeTab === 'import'
              ? 'border-brand-600 text-brand-700'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <span className="flex items-center justify-center gap-1.5">
            <Upload className="w-3.5 h-3.5" />
            Pegar Notas
          </span>
        </button>
        <button
          id="tab-export-notes"
          type="button"
          onClick={() => { setActiveTab('export'); setError(''); setSuccess(''); }}
          className={`flex-1 text-center py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all ${
            activeTab === 'export'
              ? 'border-brand-600 text-brand-700'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <span className="flex items-center justify-center gap-1.5">
            <Download className="w-3.5 h-3.5" />
            Copiar a Bloc
          </span>
        </button>
      </div>

      {activeTab === 'import' ? (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <p className="text-xs text-slate-500 font-medium leading-relaxed">
              Pega las notas de tu celular directamente. El sistema las leerá automáticamente.
            </p>
            <button
              id="load-example-notes-btn"
              type="button"
              onClick={loadExampleNotes}
              className="text-[10px] font-bold text-brand-600 hover:text-brand-700 underline bg-brand-50 px-2 py-1 rounded-sm cursor-pointer"
            >
              Cargar Ejemplo
            </button>
          </div>

          <textarea
            id="notes-import-textarea"
            rows={5}
            className="w-full text-xs font-mono p-3 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-500"
            placeholder={`Jueves 2 Julio\n- Almuerzo: 12.000 (Valoyes)\n- Cena: 9000\n\nViernes 3 Julio\n- Cena: 9000`}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />

          {/* Overwrite or Merge selector */}
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
            <span>Modo:</span>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                id="mode-overwrite-radio"
                type="radio"
                name="import-mode"
                checked={overwriteMode}
                onChange={() => setOverwriteMode(true)}
                className="text-brand-600 focus:ring-brand-500"
              />
              Sobrescribir todo
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                id="mode-merge-radio"
                type="radio"
                name="import-mode"
                checked={!overwriteMode}
                onChange={() => setOverwriteMode(false)}
                className="text-brand-600 focus:ring-brand-500"
              />
              Combinar / Añadir
            </label>
          </div>

          {/* Feedback States */}
          {error && (
            <div className="flex items-start gap-1.5 bg-rose-50 text-rose-700 text-xs p-2.5 rounded-lg border border-rose-100">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-start gap-1.5 bg-brand-50 text-brand-700 text-xs p-2.5 rounded-lg border border-brand-100">
              <Check className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          <button
            id="process-notes-btn"
            type="button"
            onClick={handleImport}
            className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs"
          >
            <RefreshCw className="w-3.5 h-3.5 stroke-[2.5]" />
            Procesar y Cargar Notas
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-slate-500 font-medium leading-relaxed">
            Genera un bloque de texto formateado con todos tus gastos actuales para copiarlo de vuelta a tus notas de WhatsApp o block de notas.
          </p>

          <div className="relative bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs font-mono max-h-48 overflow-y-auto leading-relaxed select-all">
            <pre className="whitespace-pre-wrap">{exportLogsToNotes(logs)}</pre>
          </div>

          <button
            id="copy-to-clipboard-btn"
            type="button"
            onClick={handleExport}
            className={`w-full font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors ${
              copied
                ? 'bg-slate-800 text-white'
                : 'bg-brand-600 hover:bg-brand-700 text-white'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                ¡Copiado al Portapapeles!
              </>
            ) : (
              <>
                <Clipboard className="w-3.5 h-3.5" />
                Copiar Todos los Gastos
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
