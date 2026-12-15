/**
 * Wire types shared by the mock backend and the app.
 * Shapes follow the assignment brief exactly; anything extra is optional
 * so a stricter backend could drop it without breaking the client.
 */

export type ScreenKey = 'home' | 'bookings' | 'prescriptions' | 'profile';

export type BackgroundKind = 'color' | 'gradient' | 'image';

export interface SectionBackground {
  kind: BackgroundKind;
  /**
   * color:    "#FFF8EE" or a theme token like "@surface"
   * gradient: "#FFE7C2,#FFF8EE" (top → bottom), optionally "135deg|#a,#b"
   * image:    https URL (falls back to theme background if it fails to load)
   */
  value: string;
}

export interface ThemePalette {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
}

export interface FestivalInfo {
  name: string;
  greeting: string;
  bannerImageUrl: string;
}

export interface ConfigTheme extends ThemePalette {
  festival: FestivalInfo;
  /** Optional dark palette — bonus: dark mode driven by config. */
  dark?: Partial<ThemePalette>;
}

export interface TabConfig {
  id: string;
  label: string;
  icon: string;
  screen: ScreenKey;
}

export interface SectionConfig {
  id: string;
  type: string;
  background: SectionBackground;
  title: string;
  items: unknown[];
  /** Optional per-language titles, e.g. { hi: "...", te: "..." }. */
  titleI18n?: Record<string, string>;
  /** service_grid only: 2 or 3 columns. */
  columns?: number;
}

export interface LayoutConfig {
  version: number;
  theme: ConfigTheme;
  tabs: TabConfig[];
  sections: SectionConfig[];
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  photoUrl: string;
  feeInr: number;
  languages: string[];
  /** Extra display fields (optional). */
  clinicName?: string;
  experienceYears?: number;
}

export interface Slot {
  id: string;
  doctorId: string;
  startsAt: string;
  endsAt: string;
  available: boolean;
}

export type BookingStatus = 'confirmed';

export interface Booking {
  id: string;
  doctorId: string;
  slotId: string;
  startsAt: string;
  status: BookingStatus;
  createdAt: string;
}

export type DoseTiming = 'morning' | 'afternoon' | 'night';

export interface Medicine {
  id: string;
  name: string;
  dose: string;
  days: number;
  timing: DoseTiming[];
  /** Optional instruction, e.g. "after food". */
  note?: string;
}

export interface Prescription {
  id: string;
  issuedAt: string;
  doctorName: string;
  clinicName: string;
  medicines: Medicine[];
  diagnosis?: string;
}
