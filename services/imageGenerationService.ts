/**
 * imageGenerationService.ts
 *
 * Router trung tâm quyết định dùng service nào:
 *   modelType === 'replicate'  → replicateService
 *   modelType === 'nano' | 'pro-image' → tramSangTaoService
 *   còn lại → geminiService
 */

import { GenerationSettings, ProfileSettings } from '../types';
import {
  generateStyledImage as generateStyledImageGemini,
  generateBackgroundSwapImage as generateBackgroundSwapImageGemini,
  generatePaintingImage as generatePaintingImageGemini,
  generateFaceStraightenImage as generateFaceStraightenImageGemini,
  generateLifestyleImage as generateLifestyleImageGemini,
  generateMockupImage as generateMockupImageGemini,
  generateLightingEffectImage as generateLightingEffectImageGemini,
  generateRemoveBackgroundImage as generateRemoveBackgroundImageGemini,
  generateSymmetricEditImage as generateSymmetricEditImageGemini,
  generateBabyUltrasoundImage as generateBabyUltrasoundImageGemini,
  generateBabyFromUltrasoundImage as generateBabyFromUltrasoundImageGemini,
  generateArchitectureRenderImage as generateArchitectureRenderImageGemini,
  generateUpscaleExpandImage as generateUpscaleExpandImageGemini,
} from './geminiService';
import { generateWithTramSangTao } from './tramSangTaoService';
import { generateWithReplicate }   from './replicateService';

// ─── Routing helpers ──────────────────────────────────────────────────────────

const useTram = (s: GenerationSettings) =>
  s.modelType === 'nano' || s.modelType === 'pro-image';

const useReplicate = (s: GenerationSettings) =>
  s.modelType === 'replicate';

const buildPrompt = (settings: GenerationSettings, fallback: string) => ({
  ...settings,
  userPrompt: settings.userPrompt?.trim() || fallback,
});

/** Chọn đúng service dựa vào modelType */
const dispatch = (
  images: File[],
  settings: GenerationSettings,
  fallback: string,
): Promise<string> => {
  const s = buildPrompt(settings, fallback);
  if (useReplicate(settings)) return generateWithReplicate(images, s);
  if (useTram(settings))      return generateWithTramSangTao(images, s);
  // Trả về null — caller sẽ dùng Gemini trực tiếp
  return Promise.reject(new Error('USE_GEMINI'));
};

// ─── Profile (luôn qua Trạm hoặc Replicate) ──────────────────────────────────

export async function generateProfileImage(file: File, settings: ProfileSettings) {
  const {
    gender, subject, attire, hairstyle, hairColor, background,
    beautifyLevel, customPrompt, customBackgroundColor, customAttireImage,
  } = settings;

  const finalBackground =
    background === 'TÙY CHỈNH' && customBackgroundColor
      ? `Solid background with color: ${customBackgroundColor}`
      : `${background} background`;

  const attireDesc =
    attire === 'TÙY CHỈNH' && customAttireImage
      ? 'Use clothing from the provided attire reference image.'
      : attire;

  const prompt =
    `Professional AI profile photo. IDENTITY LOCK: preserve face 100%. ` +
    `Gender: ${gender === 'nam' ? 'Male' : 'Female'}. ` +
    `Age: ${subject === 'nguoi-lon' ? 'Adult' : subject === 'thanh-nien' ? 'Youth' : 'Child'}. ` +
    `Clothing: ${attireDesc}. Hairstyle: ${hairstyle}. Hair color: ${hairColor}. ` +
    `Background: ${finalBackground}. Skin beautification: level ${beautifyLevel}/100. ` +
    `Studio headshot, cinematic lighting. ${customPrompt || ''}`.trim();

  const inputImages: File[] = [file];
  if (customAttireImage) inputImages.push(customAttireImage);

  const genSettings: GenerationSettings = {
    ...(settings as any),
    modelType: (settings as any).modelType || 'pro-image',
    userPrompt: prompt,
    imageSize: '2K',
    aspectRatio: '1:1',
  };

  if (useReplicate(genSettings)) return generateWithReplicate(inputImages, genSettings);
  return generateWithTramSangTao(inputImages, genSettings);
}

// ─── Các hàm generate ────────────────────────────────────────────────────────

export async function generateStyledImage(file: File, settings: GenerationSettings) {
  if (useReplicate(settings))
    return generateWithReplicate([file], buildPrompt(settings, 'Chỉnh sửa ảnh theo mô tả người dùng'));
  if (useTram(settings))
    return generateWithTramSangTao([file], buildPrompt(settings, 'Chỉnh sửa ảnh theo mô tả người dùng'));
  return generateStyledImageGemini(file, settings);
}

export async function generateBackgroundSwapImage(file: File, settings: GenerationSettings) {
  const images = [file, ...(settings.referenceImage ? [settings.referenceImage] : [])];
  if (useReplicate(settings))
    return generateWithReplicate(images, buildPrompt(settings, 'Thay nền ảnh theo mô tả người dùng'));
  if (useTram(settings))
    return generateWithTramSangTao(images, buildPrompt(settings, 'Thay nền ảnh theo mô tả người dùng'));
  return generateBackgroundSwapImageGemini(file, settings);
}

export async function generatePaintingImage(file: File, settings: GenerationSettings) {
  const images = [file, ...(settings.referenceImage ? [settings.referenceImage] : [])];
  if (useReplicate(settings))
    return generateWithReplicate(images, buildPrompt(settings, 'Chuyển ảnh thành phong cách hội họa'));
  if (useTram(settings))
    return generateWithTramSangTao(images, buildPrompt(settings, 'Chuyển ảnh thành phong cách hội họa'));
  return generatePaintingImageGemini(file, settings);
}

export async function generateFaceStraightenImage(file: File, settings: GenerationSettings) {
  if (useReplicate(settings))
    return generateWithReplicate([file], buildPrompt(settings, 'Căn chỉnh khuôn mặt thẳng tự nhiên, giữ nguyên danh tính'));
  if (useTram(settings))
    return generateWithTramSangTao([file], buildPrompt(settings, 'Căn chỉnh khuôn mặt thẳng tự nhiên, giữ nguyên danh tính'));
  return generateFaceStraightenImageGemini(file, settings);
}

export async function generateLifestyleImage(file: File, settings: GenerationSettings) {
  if (useReplicate(settings))
    return generateWithReplicate([file], buildPrompt(settings, 'Tạo ảnh lifestyle theo chủ đề yêu cầu'));
  if (useTram(settings))
    return generateWithTramSangTao([file], buildPrompt(settings, 'Tạo ảnh lifestyle theo chủ đề yêu cầu'));
  return generateLifestyleImageGemini(file, settings);
}

export async function generateMockupImage(file: File, settings: GenerationSettings) {
  if (useReplicate(settings))
    return generateWithReplicate([file], buildPrompt(settings, 'Tạo mockup sản phẩm theo mô tả'));
  if (useTram(settings))
    return generateWithTramSangTao([file], buildPrompt(settings, 'Tạo mockup sản phẩm theo mô tả'));
  return generateMockupImageGemini(file, settings);
}

export async function generateLightingEffectImage(file: File, settings: GenerationSettings) {
  if (useReplicate(settings))
    return generateWithReplicate([file], buildPrompt(settings, 'Áp dụng hiệu ứng ánh sáng theo yêu cầu'));
  if (useTram(settings))
    return generateWithTramSangTao([file], buildPrompt(settings, 'Áp dụng hiệu ứng ánh sáng theo yêu cầu'));
  return generateLightingEffectImageGemini(file, settings);
}

export async function generateRemoveBackgroundImage(file: File, settings: GenerationSettings) {
  if (useReplicate(settings))
    return generateWithReplicate([file], buildPrompt(settings, 'Tách nền hoặc xóa vật thể theo yêu cầu'));
  if (useTram(settings))
    return generateWithTramSangTao([file], buildPrompt(settings, 'Tách nền hoặc xóa vật thể theo yêu cầu'));
  return generateRemoveBackgroundImageGemini(file, settings);
}

export async function generateSymmetricEditImage(file: File, settings: GenerationSettings) {
  if (useReplicate(settings))
    return generateWithReplicate([file], buildPrompt(settings, 'Chỉnh sửa cân đối cơ thể và tỉ lệ tự nhiên'));
  if (useTram(settings))
    return generateWithTramSangTao([file], buildPrompt(settings, 'Chỉnh sửa cân đối cơ thể và tỉ lệ tự nhiên'));
  return generateSymmetricEditImageGemini(file, settings);
}

export async function generateBabyUltrasoundImage(
  fatherFile: File, motherFile: File, settings: GenerationSettings,
) {
  if (useReplicate(settings))
    return generateWithReplicate([fatherFile, motherFile], buildPrompt(settings, 'Dự đoán khuôn mặt em bé từ ảnh cha mẹ'));
  if (useTram(settings))
    return generateWithTramSangTao([fatherFile, motherFile], buildPrompt(settings, 'Dự đoán khuôn mặt em bé từ ảnh cha mẹ'));
  return generateBabyUltrasoundImageGemini(fatherFile, motherFile, settings);
}

export async function generateBabyFromUltrasoundImage(
  ultrasoundFile: File, settings: GenerationSettings,
) {
  if (useReplicate(settings))
    return generateWithReplicate([ultrasoundFile], buildPrompt(settings, 'Làm rõ ảnh siêu âm và dự đoán khuôn mặt em bé'));
  if (useTram(settings))
    return generateWithTramSangTao([ultrasoundFile], buildPrompt(settings, 'Làm rõ ảnh siêu âm và dự đoán khuôn mặt em bé'));
  return generateBabyFromUltrasoundImageGemini(ultrasoundFile, settings);
}

export async function generateArchitectureRenderImage(file: File, settings: GenerationSettings) {
  if (useReplicate(settings))
    return generateWithReplicate([file], buildPrompt(settings, 'Render kiến trúc theo phong cách yêu cầu'));
  if (useTram(settings))
    return generateWithTramSangTao([file], buildPrompt(settings, 'Render kiến trúc theo phong cách yêu cầu'));
  return generateArchitectureRenderImageGemini(file, settings);
}

export async function generateUpscaleExpandImage(file: File, settings: GenerationSettings) {
  if (useReplicate(settings))
    return generateWithReplicate([file], buildPrompt(settings, 'Nâng cấp độ nét và mở rộng ảnh'));
  if (useTram(settings))
    return generateWithTramSangTao([file], buildPrompt(settings, 'Nâng cấp độ nét và mở rộng ảnh'));
  return generateUpscaleExpandImageGemini(file, settings);
}
