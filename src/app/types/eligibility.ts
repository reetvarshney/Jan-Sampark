/** Mirrors backend response — keep in sync with server models. */

export interface SchemeResult {
  id: number;
  name: string;
  benefit: string;
  details: string;
  deadline: string;
  deadlineColor: string;
  category: string;
  description: string;
  ministry: string;
  /** When set, “Apply” opens this URL */
  applyUrl?: string | null;
}

export interface PortalResult {
  id: number;
  name: string;
  description: string;
  url: string;
  ministry: string;
  category: string;
}

export interface NgoResult {
  id: number;
  name: string;
  specialty: string;
  phone: string;
  website: string;
  location: string;
  description: string;
}

export interface IntentInfo {
  label: string;
  /** 0–1 if backend provides it */
  confidence?: number;
  /** Raw classifier labels / slots for debugging or UI */
  details?: Record<string, unknown>;
}

export interface AnalyzeResponse {
  intent: IntentInfo;
  schemes: SchemeResult[];
  portals?: PortalResult[];
  ngos: NgoResult[];
}
