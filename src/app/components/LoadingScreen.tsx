import { motion } from 'motion/react';
import type { ThemeMode } from '../theme/appTheme';
import { getAppTheme } from '../theme/appTheme';
import type { Lang } from '../i18n/uiStrings';
import { loadingStrings } from '../i18n/uiStrings';

export function LoadingScreen({ theme, language }: { theme: ThemeMode; language: Lang }) {
  const u = getAppTheme(theme);
  const L = loadingStrings(language);
  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center z-50"
      style={{ background: u.loadingBg }}
    >
      {/* Animated rings */}
      <div className="relative flex items-center justify-center mb-8">
        <motion.div
          className="absolute rounded-full border-2"
          style={{ width: 120, height: 120, borderColor: '#F59E0B', opacity: 0.3 }}
          animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0.1, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <motion.div
          className="absolute rounded-full border-2"
          style={{ width: 90, height: 90, borderColor: '#3B82F6', opacity: 0.4 }}
          animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.15, 0.4] }}
          transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-center"
      >
        <h2 style={{ color: u.loadingTitle, fontSize: 24, fontWeight: 700, marginBottom: 8 }}>
          {L.title}
        </h2>
        <p style={{ color: u.loadingSub, fontSize: 16 }}>
          {L.subtitle}
        </p>
      </motion.div>

      {/* Progress dots */}
      <div className="flex gap-2 mt-8">
        {[0, 1, 2, 3].map((i) => (
          <motion.div
            key={i}
            className="rounded-full"
            style={{ width: 8, height: 8, background: '#F59E0B' }}
            animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
            transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
          />
        ))}
      </div>

      <motion.div
        className="mt-10 px-6 py-3 rounded-full text-sm"
        style={{
          background: u.loadingPillBg,
          border: `1px solid ${u.loadingPillBorder}`,
          color: u.loadingPillText,
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        ✓ {L.pill}
      </motion.div>
    </div>
  );
}
