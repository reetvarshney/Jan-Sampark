import { apiBase } from './base';

export interface TranscribeSuccess {
  success: true;
  text: string;
  language: string;
}

export interface TranscribeStatusResponse {
  whisper_available: boolean;
  message: string;
}

export async function fetchTranscribeStatus(): Promise<TranscribeStatusResponse> {
  const url = `${apiBase()}/api/transcribe/status`;
  const res = await fetch(url);
  if (!res.ok) {
    return { whisper_available: false, message: 'Status unavailable' };
  }
  return res.json() as Promise<TranscribeStatusResponse>;
}

export async function transcribeAudioBlob(
  blob: Blob,
  opts: { uiLanguage: 'en' | 'hi'; filename?: string }
): Promise<TranscribeSuccess> {
  const form = new FormData();
  form.append('file', blob, opts.filename ?? 'recording.webm');
  form.append('language_hint', opts.uiLanguage);

  const url = `${apiBase()}/api/transcribe`;
  const res = await fetch(url, { method: 'POST', body: form });

  const text = await res.text();
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    throw new Error(text.slice(0, 200) || `Server error (${res.status})`);
  }

  if (!res.ok) {
    const detail =
      typeof body === 'object' && body !== null && 'detail' in body
        ? String((body as { detail: unknown }).detail)
        : text.slice(0, 200);
    throw new Error(detail);
  }

  const o = body as { success?: boolean; text?: string; language?: string; error?: string };
  if (o.error) throw new Error(o.error);
  if (!o.success || typeof o.text !== 'string') {
    throw new Error('Unexpected transcription response');
  }
  return { success: true, text: o.text.trim(), language: o.language ?? 'unknown' };
}
