import type { CSSProperties } from 'react';
import { motion } from 'motion/react';
import { Download, Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../theme/appTheme';
import { getAppTheme } from '../theme/appTheme';
import type { Lang } from '../i18n/uiStrings';
import { chromeStrings, resultsStrings } from '../i18n/uiStrings';

const GAP = 12;

export function TopChromeBar({
  theme,
  language,
  setLanguage,
  onToggleTheme,
  showDownload,
}: {
  theme: ThemeMode;
  language: Lang;
  setLanguage: (l: Lang) => void;
  onToggleTheme: () => void;
  showDownload: boolean;
}) {
  const u = getAppTheme(theme);
  const c = chromeStrings(language);
  const rs = resultsStrings(language);
  const themeTitle = theme === 'dark' ? c.themeNextLight : c.themeNextDark;
  const themeLabel = theme === 'dark' ? c.themeLight : c.themeDark;

  const btnBase: CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    background: u.toggleBg,
    border: `1.5px solid ${u.toggleBorder}`,
    borderRadius: 10,
    padding: '8px 14px',
    color: u.toggleText,
    fontWeight: 700,
    fontSize: 13,
    cursor: 'pointer',
    fontFamily: 'inherit',
    boxShadow: theme === 'light' ? '0 1px 3px rgba(15,23,42,0.08)' : 'none',
    flexShrink: 0,
  };

  return (
    <div
      role="toolbar"
      aria-label={language === 'hi' ? 'सेटिंग्स' : 'Settings'}
      style={{
        position: 'fixed',
        top: 16,
        right: 16,
        zIndex: 200,
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        flexWrap: 'nowrap',
        gap: GAP,
        maxWidth: 'calc(100vw - 32px)',
        overflowX: 'auto',
        scrollbarWidth: 'thin',
      }}
    >
      {showDownload && (
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          style={{
            ...btnBase,
            border: `1px solid ${u.connectBtnBorder}`,
          }}
        >
          <Download size={16} />
          {rs.downloadReport}
        </motion.button>
      )}
      <button
        type="button"
        onClick={onToggleTheme}
        title={themeTitle}
        aria-label={themeTitle}
        style={btnBase}
      >
        {theme === 'dark' ? <Sun size={18} strokeWidth={2.2} /> : <Moon size={18} strokeWidth={2.2} />}
        <span>{themeLabel}</span>
      </button>
      <button
        type="button"
        title={c.langButtonTitle}
        aria-label={c.langButtonTitle}
        onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
        style={{
          ...btnBase,
          padding: '8px 16px',
          letterSpacing: 0.5,
        }}
      >
        {c.langButton}
      </button>
    </div>
  );
}

/** Reserve space under fixed chrome (top offset + button row + gap). */
export const TOP_CHROME_RESERVE_PX = 72;
