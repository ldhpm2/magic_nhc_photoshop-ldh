
export interface VoiceOption {
  id: string;
  name: string;
}

export interface ErrorDetails {
  title: string;
  message: string;
  suggestions: string[];
}

export interface HistoryItem {
  id:string;
  text: string;
  voice: string;
  speed: number;
}

export interface SrtEntry {
  id: number;
  startTime: number;
  endTime: number;
  text: string;
}

export enum WeatherOption {
  NONE = "Không",
  LIGHT_SUN = "Nắng nhẹ",
  HARSH_SUN = "Nắng gắt",
  SUNSET = "Hoàng hôn",
  NIGHT = "Ban đêm",
  FOG = "Sương mù"
}

// ─── Model types ─────────────────────────────────────────────────────────────
// 'nano'       → Trạm Sáng Tạo nano-banana
// 'pro-image'  → Trạm Sáng Tạo nano-banana-pro
// 'replicate'  → Replicate API (flux-kontext-pro / flux-1.1-pro)
export type ModelType = 'nano' | 'pro-image' | 'replicate';

export type ShotType = 'half-body' | 'close-up' | 'none';

export type PrintLayoutType = '4x6' | '3x4' | '2x3' | 'mixed';

export interface GenerationSettings {
    userPrompt: string;
    referenceImage: File | null;
    referenceImagePreview: string | null;
    lightingEffects: string[];
    weather: WeatherOption;
    blurAmount: number;
    minimalCustomization: boolean;
    originalImageCompatibility: boolean;
    preservePose: boolean;
    preserveComposition: boolean;
    preserveFocalLength: boolean;
    preserveAspectRatio: boolean;
    disableForeground: boolean;
    preserveSubjectPosition: boolean;
    keepOriginalOutfit: boolean;
    subjectMatchSceneColor: boolean;
    sceneMatchSubjectColor: boolean;
    enableUpscale: boolean;
    restorationCustomPrompt: string;
    modelType: ModelType;
    imageSize: '1K' | '2K' | '4K';
    aspectRatio: 'auto' | '1:1' | '3:4' | '4:3' | '16:9' | '9:16';
    isPortraitFocus?: boolean;
    shotType: ShotType;
    straightenIntensity?: number;
    lifestyleTheme?: string;
    mockupTheme?: string;
    lightTheme?: string;
    lightIntensity?: number;
    creativeEffect?: string;
    effectIntensity?: number;
    symmetryIntensity?: number;
    balanceMode?: 'facial' | 'body' | 'full';
    babyGender?: 'nam' | 'nu' | 'ngau-nhien';
    babyStyle?: 'realistic' | 'ultrasound';
    babyPredictMode?: 'parents' | 'ultrasound';
    ultrasoundTask?: 'predict-face' | 'clarify';
    babyFacialDetailIntensity?: number;
    babyStrictFeatures?: boolean;
    archStyle?: string;
    archType?: 'interior' | 'exterior';
    upscaleIntensity?: number;
    expandDirection?: 'all' | 'horizontal' | 'vertical' | 'left' | 'right' | 'top' | 'bottom' | 'none';
    removeBackgroundMode?: 'remove-bg' | 'remove-object' | 'clean-bg';
    cleanBgIntensity?: number;
    cleanBgRemoveDetails?: boolean;
    cleanBgEvenColor?: boolean;
    cleanBgReduceNoise?: boolean;
    cleanBgSharpen?: boolean;
    cleanBgCustomPrompt?: string;
    preserveFace?: boolean;
    // Painting Features
    paintingStyle?: string;
    paintingQualityEnhance?: boolean;
    // Restoration Features
    restoHairDetail?: boolean;
    restoClothingDetail?: boolean;
    restoAsianBlackHair?: boolean;
    restoUpscaleVr2?: boolean;
    restoRealEsrgan?: boolean;
    restoAdvancedNhc?: boolean;
    restoSuperPortrait?: boolean;
    restoQualityEnhance?: boolean;
    restoEnableAdvanced?: boolean;
    // ─── API Keys ────────────────────────────────────────────────────
    /** API Key Trạm Sáng Tạo (dùng cho model nano / pro-image) */
    customApiKey?: string;
    /** API Key Replicate (dùng cho model replicate) */
    replicateApiKey?: string;
}

export interface ProfileSettings {
    gender: 'nam' | 'nu';
    subject: 'nguoi-lon' | 'thanh-nien' | 'tre-em';
    attire: string;
    hairstyle: string;
    hairColor: string;
    background: string;
    aspectRatio: string;
    customBackgroundColor: string | null;
    beautifyLevel: number;
    customPrompt: string;
    customAttireImage: File | null;
    customAttirePreview: string | null;
    enableUpscale: boolean;
}

export interface StoredImage {
    id: string;
    url: string;
    timestamp: number;
}

export type ViewMode = 'home' | 'concept' | 'restoration' | 'voice' | 'profile' | 'clothing' | 'painting' | 'background-swap' | 'face-straighten' | 'lifestyle' | 'mockup' | 'lighting-effects' | 'remove-background' | 'symmetric-edit' | 'baby-ultrasound' | 'architecture-render' | 'upscale-expand';

export interface ProcessedImage {
  id: string;
  originalPreviewUrl: string;
  file?: File;
  generatedImageUrl?: string;
  status: 'idle' | 'generating' | 'completed' | 'error';
  error?: string;
  isSelected: boolean;
}
