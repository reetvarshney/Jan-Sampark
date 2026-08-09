import { useState, useEffect } from 'react';
import { FormPage } from './components/FormPage';
import { ResultsPage } from './components/ResultsPage';
import { LoadingScreen } from './components/LoadingScreen';
import { FloatingChatbot } from './components/FloatingChatbot';
import { TopChromeBar } from './components/TopChromeBar';
import { analyzeEligibility } from './api/analyze';
import type { FormData } from './types/profile';
import type { AnalyzeResponse } from './types/eligibility';
import type { ThemeMode } from './theme/appTheme';
import { chromeStrings } from './i18n/uiStrings';

export type { FormData } from './types/profile';

type AppState = 'form' | 'loading' | 'results';

const THEME_KEY = 'jan-sampark-theme';
const LANG_KEY = 'jan-sampark-lang';

function readStoredLang(): 'en' | 'hi' {
  try {
    const v = localStorage.getItem(LANG_KEY);
    if (v === 'en' || v === 'hi') return v;
  } catch {
    /* ignore */
  }
  return 'en';
}

function readStoredTheme(): ThemeMode {
  try {
    const v = localStorage.getItem(THEME_KEY);
    if (v === 'light' || v === 'dark') return v;
  } catch {
    /* ignore */
  }
  return 'dark';
}

export default function App() {
  const [appState, setAppState] = useState<AppState>('form');
  const [formData, setFormData] = useState<FormData | null>(null);
  const [analysis, setAnalysis] = useState<AnalyzeResponse | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [language, setLanguage] = useState<'en' | 'hi'>(() => readStoredLang());
  const [theme, setTheme] = useState<ThemeMode>(() => readStoredTheme());

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, language);
    } catch {
      /* ignore */
    }
    document.documentElement.lang = language === 'hi' ? 'hi' : 'en';
  }, [language]);

  const handleFormSubmit = async (data: FormData) => {
    setSubmitError(null);
    setFormData(data);
    setAppState('loading');
    try {
      const res = await analyzeEligibility({ profile: data, language });
      setAnalysis(res);
      try {
        localStorage.setItem('jan-sampark-last-profile', JSON.stringify(data));
        localStorage.setItem('userFormData', JSON.stringify(data));
      } catch {
        /* ignore */
      }
      setAppState('results');
    } catch (e) {
      const msg =
        e instanceof Error ? e.message : chromeStrings(language).errorGeneric;
      setSubmitError(msg);
      setAppState('form');
    }
  };

  const handleBack = () => {
    setAppState('form');
    setFormData(null);
    setAnalysis(null);
    setSubmitError(null);
  };

  return (
    <div style={{ fontFamily: "'Sora', 'Noto Sans Devanagari', sans-serif" }}>
      <TopChromeBar
        theme={theme}
        language={language}
        setLanguage={setLanguage}
        onToggleTheme={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))}
        showDownload={appState === 'results'}
      />
      {appState === 'form' && (
        <FormPage
          onSubmit={handleFormSubmit}
          language={language}
          theme={theme}
          submitError={submitError}
          onDismissError={() => setSubmitError(null)}
        />
      )}
      {appState === 'loading' && <LoadingScreen theme={theme} language={language} />}
      {appState === 'results' && formData && analysis && (
        <ResultsPage
          formData={formData}
          analysis={analysis}
          onBack={handleBack}
          language={language}
          theme={theme}
        />
      )}
      <FloatingChatbot language={language} />
    </div>
  );
}
