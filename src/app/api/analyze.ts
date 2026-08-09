import type { FormData } from '../types/profile';
import type { AnalyzeResponse } from '../types/eligibility';
import { apiBase } from './base';

export interface AnalyzeRequestBody {
  profile: FormData;
  language: 'en' | 'hi';
}

export async function analyzeEligibility(body: AnalyzeRequestBody): Promise<AnalyzeResponse> {
  const url = `${apiBase()}/api/analyze`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      profile: body.profile,
      language: body.language,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    let msg = `Server error (${res.status})`;
    try {
      const j = JSON.parse(text) as { detail?: string };
      if (j.detail) msg = j.detail;
    } catch {
      if (text) msg = text.slice(0, 200);
    }
    throw new Error(msg);
  }

  return res.json() as Promise<AnalyzeResponse>;
}
