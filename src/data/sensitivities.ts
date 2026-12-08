export const COMMON_SENSITIVITIES = [
  'Beef',
  'Chicken',
  'Corn',
  'Dairy',
  'Duck',
  'Egg',
  'Fish',
  'Lamb',
  'Pork',
  'Soy',
  'Turkey',
  'Wheat',
] as const;

export type CommonSensitivity = (typeof COMMON_SENSITIVITIES)[number];
