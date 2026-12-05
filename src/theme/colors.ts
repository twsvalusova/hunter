import type { ThemeMode } from '../types/exam';

export interface AppPalette {
  mode: ThemeMode;
  // Grey-first iOS surfaces
  background: string;
  surface: string;
  surfaceSecondary: string;
  surfaceElevated: string;
  border: string;
  separator: string;
  // Text hierarchy
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  // Primary grey control tones
  greyPrimary: string;
  greyMuted: string;
  greyPill: string;
  // Secondary dark green accent
  greenPrimary: string;
  greenLight: string;
  greenSoft: string;
  greenText: string;
  // Status colours
  statusRed: string;
  statusRedSoft: string;
  statusGreen: string;
  statusGreenSoft: string;
  statusAmber: string;
  // Navigation chrome
  tabBackground: string;
  tabBorder: string;
  tabInactive: string;
}

export const LIGHT_PALETTE: AppPalette = {
  mode: 'light',
  background: '#F2F2F7',
  surface: '#FFFFFF',
  surfaceSecondary: '#E5E5EA',
  surfaceElevated: '#FFFFFF',
  border: '#D1D1D6',
  separator: '#C6C6C8',
  textPrimary: '#1C1C1E',
  textSecondary: '#48484A',
  textTertiary: '#8E8E93',
  greyPrimary: '#636366',
  greyMuted: '#AEAEB2',
  greyPill: '#E5E5EA',
  greenPrimary: '#1B4D3E',
  greenLight: '#286653',
  greenSoft: '#E3EFEA',
  greenText: '#FFFFFF',
  statusRed: '#FF3B30',
  statusRedSoft: '#FDECEC',
  statusGreen: '#248A3D',
  statusGreenSoft: '#E7F6EB',
  statusAmber: '#B25000',
  tabBackground: '#F9F9FB',
  tabBorder: '#D1D1D6',
  tabInactive: '#8E8E93',
};

export const DARK_PALETTE: AppPalette = {
  mode: 'dark',
  background: '#141517',
  surface: '#1E2022',
  surfaceSecondary: '#2A2D30',
  surfaceElevated: '#26292C',
  border: '#34383C',
  separator: '#2E3236',
  textPrimary: '#F2F2F7',
  textSecondary: '#C7C7CC',
  textTertiary: '#8E8E93',
  greyPrimary: '#98989F',
  greyMuted: '#636366',
  greyPill: '#2C2E32',
  greenPrimary: '#246B55',
  greenLight: '#338A6E',
  greenSoft: '#19352C',
  greenText: '#FFFFFF',
  statusRed: '#FF453A',
  statusRedSoft: '#3B1D1D',
  statusGreen: '#30D158',
  statusGreenSoft: '#173422',
  statusAmber: '#FF9F0A',
  tabBackground: '#1A1C1E',
  tabBorder: '#2C2F33',
  tabInactive: '#8E8E93',
};
