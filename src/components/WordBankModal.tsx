import { useState } from 'react';
import { RotateCcw, Upload, X } from 'lucide-react';
import type { VocabEntry } from '../types/game';
import { parseCustomVocabulary } from '../data/vocabulary';

interface WordBankModalProps {
  activePool: VocabEntry[];
  usingCustomBank: boolean;
  onApplyCustomBank: (entries: VocabEntry[]) => void;
  onResetDefaultBank: () => void;
  onClose: () => void;
}

const SAMPLE_IMPORT = `COURAGE | ความกล้าหาญ | The strength to face fear or difficulty calmly. | ความเข้มแข็งในใจที่กล้าเผชิญหน้ากับความกลัวหรืออุปสรรค
GARDEN | สวน | A piece of ground where flowers, fruit, or vegetables are grown. | พื้นที่สำหรับปลูกดอกไม้ พืชผัก หรือต้นไม้ไว้พักผ่อน
FRIENDSHIP | มิตรภาพ | A close and trusting relationship between friends. | ความสัมพันธ์อันดีและความจริงใจระหว่างเพื่อน`;

export function WordBankModal({
  activePool,
  usingCustomBank,
  onApplyCustomBank,
  onResetDefaultBank,
  onClose,
}: WordBankModalProps) {
  const [tab, setTab] = useState<'list' | 'import'>('list');
  const [rawInput, setRawInput] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  function handleImportSubmit() {
    if (!rawInput.trim()) {
      setImportError('Please paste at least 10 vocabulary lines (or any custom list) first.');
      return;
    }
    const { entries, errors } = parseCustomVocabulary(rawInput);
    if (entries.length === 0) {
      setImportError(errors[0] ?? 'Could not parse any valid vocabulary entries.');
      return;
    }
    if (errors.length > 0 && entries.length < 2) {
      setImportError(errors[0]);
      return;
    }
    setImportError(null);
    onApplyCustomBank(entries);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050816]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="word-bank-title"
      onClick={onClose}
    >
      <div
        className="surface-card w-full max-w-2xl max-h-[85vh] rounded-3xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-indigo-200/12">
          <div>
            <h2
              id="word-bank-title"
              className="font-display text-xl font-bold text-white"
            >
              Vocabulary Word Bank
            </h2>
            <p className="text-xs text-indigo-200/65 mt-0.5 tabular-nums">
              {activePool.length} entries loaded ·{' '}
              {usingCustomBank ? 'Custom list' : 'Built-in English–Thai bank'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close word bank"
            className="p-2 rounded-xl text-indigo-200/70 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented tabs */}
        <div className="px-6 pt-4 flex items-center justify-between gap-3 flex-wrap">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0a0f24] border border-indigo-200/12">
            <button
              type="button"
              onClick={() => setTab('list')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                tab === 'list'
                  ? 'bg-violet-500/30 text-white'
                  : 'text-indigo-200/70 hover:text-white'
              }`}
            >
              Active List ({activePool.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('import')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                tab === 'import'
                  ? 'bg-violet-500/30 text-white'
                  : 'text-indigo-200/70 hover:text-white'
              }`}
            >
              Import Custom List
            </button>
          </div>

          {usingCustomBank && (
            <button
              type="button"
              onClick={() => {
                onResetDefaultBank();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 text-xs text-cyan-300 hover:text-cyan-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restore default bank
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {tab === 'list' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 divide-y divide-indigo-200/10 sm:divide-y-0">
              {activePool.map((entry) => (
                <div
                  key={entry.id}
                  className="py-2.5 border-b border-indigo-200/10 flex items-baseline justify-between gap-3"
                >
                  <span className="font-display font-semibold text-sm text-white truncate">
                    {entry.word}
                  </span>
                  <span className="font-thai text-sm text-cyan-300/90 truncate shrink-0">
                    {entry.thai}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-indigo-100/80 leading-relaxed">
                Paste your classroom English–Thai vocabulary list below — one
                word per line. All entries are preserved inside your browser.
              </p>
              <p className="text-xs text-indigo-200/65 font-mono">
                Format: WORD | Thai | English Definition (optional) | Thai Definition (optional)
              </p>

              <textarea
                value={rawInput}
                onChange={(e) => setRawInput(e.target.value)}
                rows={7}
                placeholder={SAMPLE_IMPORT}
                className="w-full rounded-xl bg-[#090d22] border border-indigo-200/20 px-4 py-3 text-sm text-white placeholder:text-indigo-200/35 focus:outline-none focus:ring-2 focus:ring-cyan-400/70 font-thai"
              />

              {importError && (
                <p className="text-xs text-rose-300">{importError}</p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setRawInput(SAMPLE_IMPORT)}
                  className="text-xs text-indigo-200/75 hover:text-cyan-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Insert sample format
                </button>
                <button
                  type="button"
                  onClick={handleImportSubmit}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 text-slate-950 font-display font-bold text-sm hover:brightness-110 transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Upload className="w-4 h-4" />
                  Use This Word List
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
