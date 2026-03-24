/**
 * ════════════════════════════════════════════════════════════════════════
 *  SNIPPET NÀY DÀNH CHO FILE ControlPanel.tsx (hoặc component ControlPanel)
 *
 *  Tìm trong ControlPanel chỗ đang render ô nhập "API Key Trạm Sáng Tạo"
 *  và selector chọn model (nano / pro-image), rồi THAY TOÀN BỘ đoạn đó
 *  bằng JSX bên dưới.
 *
 *  Nếu ControlPanel nhận props { settings, onSettingsChange } thì
 *  dùng trực tiếp. Nếu tên props khác, điều chỉnh cho phù hợp.
 * ════════════════════════════════════════════════════════════════════════
 */

import React from 'react';
import { GenerationSettings, ModelType } from '../types';

// ─── Ví dụ props của ControlPanel ────────────────────────────────────────────
interface ControlPanelProps {
  settings: GenerationSettings;
  onSettingsChange: (s: Partial<GenerationSettings>) => void;
  // ... các props khác giữ nguyên
}

// ─── JSX cần thêm / thay thế trong ControlPanel ──────────────────────────────
// Tìm section đang render "modelType" buttons + "customApiKey" input
// và thay TOÀN BỘ section đó bằng đoạn này:

export const ApiAndModelSection: React.FC<Pick<ControlPanelProps, 'settings' | 'onSettingsChange'>> = ({
  settings,
  onSettingsChange,
}) => {
  const MODEL_OPTIONS: { value: ModelType; label: string; desc: string; color: string }[] = [
    { value: 'nano',       label: 'TST Nano',   desc: 'Nhanh',    color: 'sky'    },
    { value: 'pro-image',  label: 'TST Pro',    desc: 'Chất lượng', color: 'sky'  },
    { value: 'replicate',  label: 'Replicate',  desc: 'Flux',     color: 'purple' },
  ];

  const activeColor = settings.modelType === 'replicate' ? 'purple' : 'sky';

  return (
    <div className="space-y-4 p-4 bg-zinc-900/50 rounded-2xl border border-zinc-800">

      {/* ── Chọn Engine ─────────────────────────────────────── */}
      <div className="space-y-2">
        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
          <span>⚡</span> Engine AI
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {MODEL_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => onSettingsChange({ modelType: opt.value })}
              className={[
                'py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border flex flex-col items-center gap-0.5',
                settings.modelType === opt.value
                  ? opt.color === 'purple'
                    ? 'bg-purple-700/80 border-purple-500 text-white shadow-lg shadow-purple-900/30'
                    : 'bg-sky-700/80 border-sky-500 text-white shadow-lg shadow-sky-900/30'
                  : 'bg-zinc-800 border-zinc-700 text-gray-400 hover:bg-zinc-700',
              ].join(' ')}
            >
              <span>{opt.label}</span>
              <span className="text-[7px] opacity-60 font-bold normal-case">{opt.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── API Key Trạm Sáng Tạo (hiện khi dùng nano/pro-image) ── */}
      {(settings.modelType === 'nano' || settings.modelType === 'pro-image') && (
        <div className="space-y-2 pt-2 border-t border-zinc-800">
          <label className="text-[10px] font-black text-sky-400 uppercase tracking-widest flex items-center gap-1.5">
            <span>🔑</span> API Key Trạm Sáng Tạo
          </label>
          <input
            type="password"
            value={settings.customApiKey || ''}
            onChange={e => onSettingsChange({ customApiKey: e.target.value })}
            placeholder="tst_..."
            className="w-full bg-zinc-900 border border-sky-500/30 rounded-xl px-3 py-2.5 text-xs text-white focus:border-sky-500 outline-none placeholder:text-zinc-600 transition-colors"
          />
          <p className="text-[9px] text-zinc-500 leading-relaxed">
            Lấy key tại{' '}
            <a
              href="https://tramsangtao.com"
              target="_blank"
              rel="noreferrer"
              className="text-sky-400 underline hover:text-sky-300"
            >
              tramsangtao.com
            </a>
          </p>
        </div>
      )}

      {/* ── API Key Replicate (hiện khi dùng replicate) ──────── */}
      {settings.modelType === 'replicate' && (
        <div className="space-y-2 pt-2 border-t border-zinc-800">
          <label className="text-[10px] font-black text-purple-400 uppercase tracking-widest flex items-center gap-1.5">
            <span>🔑</span> Replicate API Key
          </label>
          <input
            type="password"
            value={settings.replicateApiKey || ''}
            onChange={e => onSettingsChange({ replicateApiKey: e.target.value })}
            placeholder="r8_xxxxxxxxxxxxxxxxxxxx"
            className="w-full bg-zinc-900 border border-purple-500/30 rounded-xl px-3 py-2.5 text-xs text-white focus:border-purple-500 outline-none placeholder:text-zinc-600 transition-colors"
          />
          <p className="text-[9px] text-zinc-500 leading-relaxed">
            Lấy key tại{' '}
            <a
              href="https://replicate.com/account/api-tokens"
              target="_blank"
              rel="noreferrer"
              className="text-purple-400 underline hover:text-purple-300"
            >
              replicate.com/account/api-tokens
            </a>
          </p>

          {/* Gợi ý model Replicate */}
          <div className="mt-2 p-3 bg-purple-950/30 border border-purple-500/20 rounded-xl space-y-1">
            <p className="text-[9px] font-black text-purple-300 uppercase tracking-widest">Model đang dùng</p>
            <p className="text-[9px] text-zinc-400">
              🖼 <span className="text-purple-300">img2img:</span> flux-kontext-pro
            </p>
            <p className="text-[9px] text-zinc-400">
              ✍️ <span className="text-purple-300">txt2img:</span> flux-1.1-pro
            </p>
            <p className="text-[9px] text-zinc-500 mt-1">
              Đổi model trong{' '}
              <code className="text-purple-400 bg-purple-900/30 px-1 rounded">
                replicateService.ts
              </code>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApiAndModelSection;
