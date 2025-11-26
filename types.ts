export enum AspectRatioKey {
  RATIO_16_9 = '16:9',
  RATIO_1_1 = '1:1',
  RATIO_9_16 = '9:16',
  RATIO_2_3 = '2:3',
  CUSTOM = 'Custom',
}

export interface Dimension {
  width: number;
  height: number;
  label: string;
}

export interface OutpaintState {
  file: File | null;
  imagePreviewUrl: string | null;
  originalDimensions: { width: number; height: number } | null;
  selectedRatio: AspectRatioKey;
  customDimensions: { width: number; height: number };
  prompt: string;
  favorBlue: boolean;
  isGenerating: boolean;
  resultUrl: string | null;
  error: string | null;
}

export interface ProcessingOptions {
  file: File;
  targetWidth: number;
  targetHeight: number;
  prompt: string;
  favorBlue: boolean;
}
