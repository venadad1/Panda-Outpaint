import { AspectRatioKey, Dimension } from './types';

export const RATIO_OPTIONS: Record<AspectRatioKey, Dimension> = {
  [AspectRatioKey.RATIO_16_9]: { width: 1600, height: 900, label: '16:9 Landscape' },
  [AspectRatioKey.RATIO_1_1]: { width: 1200, height: 1200, label: '1:1 Square' },
  [AspectRatioKey.RATIO_9_16]: { width: 900, height: 1600, label: '9:16 Portrait' },
  [AspectRatioKey.RATIO_2_3]: { width: 1200, height: 1800, label: '2:3 Vertical' },
  [AspectRatioKey.CUSTOM]: { width: 1024, height: 1024, label: 'Custom' },
};

export const EXAMPLE_PROMPTS = [
  "Extend the seaside with gentle waves, cloudy sky and distant mountains — cool tones, blue and cyan dominant.",
  "Extend the forest scene naturally, adding more trees and a misty blue fog.",
  "Create a futuristic city background with neon blue lights and glass structures.",
  "Simply continue the texture and pattern of the original image to fill the space."
];

export const BLUE_BIAS_SUFFIX = " Ensure a color palette dominated by cool tones, azure, cyan, navy, and misty blue light. Blend seamlessly.";
