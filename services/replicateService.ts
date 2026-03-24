/**
 * replicateService.ts
 * Gọi Replicate API để tạo ảnh (image-to-image và text-to-image).
 *
 * Luồng hoạt động:
 *  1. POST /v1/predictions → nhận prediction id
 *  2. Poll GET /v1/predictions/:id cho đến khi succeeded / failed
 *  3. Trả về URL ảnh kết quả
 *
 * Model mặc định:
 *   img2img : black-forest-labs/flux-kontext-pro
 *   txt2img : black-forest-labs/flux-1.1-pro
 * Đổi model bất kỳ lúc nào bằng cách thay 2 hằng số bên dưới.
 */

import { GenerationSettings } from '../types';

// ─── Cấu hình model ──────────────────────────────────────────────────────────

const DEFAULT_IMG2IMG_MODEL = 'black-forest-labs/flux-kontext-pro';
const DEFAULT_TXT2IMG_MODEL = 'black-forest-labs/flux-1.1-pro';

// ─── Cấu hình polling ────────────────────────────────────────────────────────

const REPLICATE_API_BASE = 'https://api.replicate.com';
const POLL_INTERVAL_MS   = 3000;
const POLL_TIMEOUT_MS    = 300_000; // 5 phút

const SUCCESS_STATUSES = new Set(['succeeded']);
const FAILURE_STATUSES = new Set(['failed', 'canceled', 'cancelled']);

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

// ─── Lấy API key ─────────────────────────────────────────────────────────────

/**
 * Lấy Replicate API key.
 * Ưu tiên: settings.replicateApiKey → process.env.REPLICATE_API_KEY
 */
export const getReplicateApiKey = (settings?: GenerationSettings): string => {
  const fromSettings = settings?.replicateApiKey?.trim();
  const fromEnv =
    typeof process !== 'undefined'
      ? (process.env?.REPLICATE_API_KEY ?? '')
      : '';

  const key = fromSettings || fromEnv;
  if (!key) {
    throw new Error(
      'Thiếu Replicate API Key. Nhập key vào ô "Replicate API Key" trong phần cài đặt.'
    );
  }
  return key;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const fileToDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const mapAspectRatio = (ratio?: string): string => {
  const map: Record<string, string> = {
    '1:1': '1:1', '3:4': '3:4', '4:3': '4:3',
    '16:9': '16:9', '9:16': '9:16', 'auto': '1:1',
  };
  return map[ratio ?? 'auto'] ?? '1:1';
};

const extractOutput = (data: any): string => {
  const out = data?.output;
  if (typeof out === 'string' && out.startsWith('http')) return out;
  if (Array.isArray(out) && typeof out[0] === 'string') return out[0];
  throw new Error('Replicate: Prediction thành công nhưng không tìm thấy URL ảnh kết quả.');
};

// ─── Core: tạo & poll prediction ─────────────────────────────────────────────

export const runReplicatePrediction = async (
  modelSlug: string,
  input: Record<string, unknown>,
  apiKey: string,
): Promise<string> => {
  // Tạo prediction (Prefer: wait → Replicate chờ vài giây trước khi return)
  const createRes = await fetch(`${REPLICATE_API_BASE}/v1/predictions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Prefer': 'wait=30',
    },
    body: JSON.stringify({ model: modelSlug, input }),
  });

  if (!createRes.ok) {
    const text = await createRes.text().catch(() => '');
    throw new Error(`Replicate: Tạo prediction thất bại (${createRes.status}): ${text}`);
  }

  const prediction = await createRes.json();

  // Hoàn thành ngay (nhờ Prefer: wait)
  if (SUCCESS_STATUSES.has(prediction.status)) return extractOutput(prediction);
  if (FAILURE_STATUSES.has(prediction.status)) {
    throw new Error(`Replicate: Prediction thất bại — ${prediction.error ?? prediction.status}`);
  }

  const predId: string = prediction.id;
  if (!predId) throw new Error('Replicate: Không nhận được prediction id.');

  // Poll cho đến khi xong
  const deadline = Date.now() + POLL_TIMEOUT_MS;
  while (Date.now() < deadline) {
    await sleep(POLL_INTERVAL_MS);

    const pollRes = await fetch(`${REPLICATE_API_BASE}/v1/predictions/${predId}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });

    if (!pollRes.ok) {
      if (pollRes.status === 429) { await sleep(5000); continue; }
      const text = await pollRes.text().catch(() => '');
      throw new Error(`Replicate: Lỗi poll prediction (${pollRes.status}): ${text}`);
    }

    const data = await pollRes.json();
    if (SUCCESS_STATUSES.has(data.status)) return extractOutput(data);
    if (FAILURE_STATUSES.has(data.status)) {
      throw new Error(`Replicate: Prediction thất bại — ${data.error ?? data.status}`);
    }
    // starting / processing → tiếp tục
  }

  throw new Error('Replicate: Timeout sau 5 phút chờ xử lý.');
};

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Hàm chính, tương đương generateWithTramSangTao nhưng dùng Replicate.
 *
 *  - Có ảnh đầu vào  → image-to-image (flux-kontext-pro)
 *  - Chỉ có prompt   → text-to-image  (flux-1.1-pro)
 */
export const generateWithReplicate = async (
  inputImages: File[] | undefined,
  settings: GenerationSettings,
): Promise<string> => {
  const apiKey     = getReplicateApiKey(settings);
  const prompt     = (settings.userPrompt || 'Generate image').trim();
  const aspectRatio = mapAspectRatio(settings.aspectRatio);

  if (inputImages && inputImages.length > 0) {
    const inputImageDataUrl = await fileToDataUrl(inputImages[0]);
    return runReplicatePrediction(
      DEFAULT_IMG2IMG_MODEL,
      {
        prompt,
        input_image:    inputImageDataUrl,
        aspect_ratio:   aspectRatio,
        output_format:  'webp',
        output_quality: 90,
        safety_tolerance: 2,
      },
      apiKey,
    );
  }

  return runReplicatePrediction(
    DEFAULT_TXT2IMG_MODEL,
    {
      prompt,
      aspect_ratio:   aspectRatio,
      output_format:  'webp',
      output_quality: 90,
      safety_tolerance: 2,
    },
    apiKey,
  );
};

/** Kiểm tra API key hợp lệ bằng cách lấy thông tin tài khoản */
export const getReplicateAccountInfo = async (
  apiKey: string,
): Promise<{ username: string; type: string }> => {
  const res = await fetch(`${REPLICATE_API_BASE}/v1/account`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Replicate: Lấy thông tin tài khoản thất bại (${res.status}): ${text}`);
  }
  return res.json();
};
