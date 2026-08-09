export type ThemeMode = 'dark' | 'light';

/** Shared tokens for form, results, loading, and chrome. */
export function getAppTheme(mode: ThemeMode) {
  const L = mode === 'light';
  return {
    pageBg: L ? '#F1F5F9' : '#0F172A',
    textPrimary: L ? '#0F172A' : '#F8FAFC',
    textSecondary: L ? '#475569' : '#94A3B8',
    textMuted: '#64748B',
    accent: '#F59E0B',
    accentLight: '#FBBF24',
    blue: '#3B82F6',
    green: '#10B981',
    iconMuted: L ? '#94A3B8' : '#64748B',
    voiceIconOn: L ? '#FFFFFF' : '#0F172A',

    inputBg: L ? '#FFFFFF' : '#334155',
    inputBorder: L ? '#CBD5E1' : '#475569',
    inputBorderFocus: '#F59E0B',
    inputText: L ? '#0F172A' : '#F8FAFC',
    focusRing: 'rgba(245,158,11,0.15)',

    cardBg: L ? '#FFFFFF' : '#1E293B',
    cardBorder: L ? 'rgba(245,158,11,0.28)' : 'rgba(245,158,11,0.2)',
    cardShadow: L
      ? '0 4px 24px rgba(15,23,42,0.08)'
      : '0 0 40px rgba(245,158,11,0.08), 0 20px 60px rgba(0,0,0,0.4)',

    dropdownBg: L ? '#FFFFFF' : '#1E293B',
    dropdownBorder: L ? '#E2E8F0' : '#334155',
    dropdownShadow: L ? '0 20px 40px rgba(15,23,42,0.12)' : '0 20px 40px rgba(0,0,0,0.5)',

    chipOffBg: L ? '#F1F5F9' : '#334155',
    chipOffBorder: L ? '#E2E8F0' : 'transparent',
    chipOffText: L ? '#64748B' : '#94A3B8',
    chipOnBg: L ? '#EFF6FF' : '#1E3A8A',
    chipOnBorder: '#F59E0B',

    pillTrack: L ? '#E2E8F0' : '#475569',
    progressTrack: L ? '#E2E8F0' : '#334155',

    searchInputBg: L ? '#F8FAFC' : '#334155',
    stateHoverBg: 'rgba(245,158,11,0.08)',
    stateSelectedBg: 'rgba(245,158,11,0.1)',

    incomeBoxBg: L ? '#FFFBEB' : 'rgba(245,158,11,0.1)',
    incomeBoxBorder: L ? '#FDE68A' : 'rgba(245,158,11,0.2)',

    specialRowBg: L ? '#F8FAFC' : '#334155',
    specialRowBorder: L ? '#CBD5E1' : '#475569',
    specialInnerOff: L ? '#E2E8F0' : '#475569',
    specialInnerOn: L ? '#DBEAFE' : '#1E3A8A',

    errorBg: L ? 'rgba(239,68,68,0.08)' : 'rgba(239,68,68,0.12)',
    errorBorder: L ? 'rgba(239,68,68,0.35)' : 'rgba(239,68,68,0.45)',
    errorText: L ? '#B91C1C' : '#FCA5A5',
    errorDismiss: L ? '#DC2626' : '#F87171',

    submitDisabled: L ? '#94A3B8' : '#475569',
    footerNote: L ? '#94A3B8' : '#475569',

    glassHeader: L ? 'rgba(255,255,255,0.92)' : 'rgba(30,41,59,0.85)',
    headerBorder: L ? 'rgba(245,158,11,0.22)' : 'rgba(245,158,11,0.15)',

    eligibilityGradient: L
      ? 'linear-gradient(135deg, #EFF6FF 0%, #FFFFFF 50%, #F8FAFC 100%)'
      : 'linear-gradient(135deg, #1E293B 0%, #1E3A8A 50%, #1E293B 100%)',
    eligibilityBorder: L ? 'rgba(245,158,11,0.35)' : 'rgba(245,158,11,0.3)',
    eligibilityShadow: L
      ? '0 8px 40px rgba(15,23,42,0.08)'
      : '0 0 50px rgba(245,158,11,0.1), 0 20px 60px rgba(0,0,0,0.4)',

    gridCellBg: L ? 'rgba(241,245,249,0.95)' : 'rgba(15,23,42,0.5)',

    schemeCardBg: L ? '#FFFFFF' : '#1E293B',
    schemeCardBorder: L ? '#E2E8F0' : '#334155',
    schemeCardShadow: L ? '0 4px 20px rgba(15,23,42,0.06)' : '0 4px 20px rgba(0,0,0,0.3)',
    schemeHoverShadow: L ? '0 20px 40px rgba(245,158,11,0.12)' : '0 20px 40px rgba(245,158,11,0.2)',

    ministryPillBg: L ? 'rgba(59,130,246,0.12)' : 'rgba(59,130,246,0.15)',
    benefitBoxBg: L ? 'rgba(245,158,11,0.06)' : 'rgba(245,158,11,0.08)',
    benefitBoxBorder: L ? 'rgba(245,158,11,0.22)' : 'rgba(245,158,11,0.15)',

    ngoCardBg: L ? '#FFFFFF' : '#1E293B',
    ngoCardBorder: L ? '#E2E8F0' : '#334155',
    ngoSpecialtyBg: L ? 'rgba(245,158,11,0.06)' : 'rgba(245,158,11,0.08)',

    buttonGhostBg: L ? 'rgba(245,158,11,0.08)' : 'rgba(245,158,11,0.1)',
    buttonGhostBorder: L ? 'rgba(245,158,11,0.3)' : 'rgba(245,158,11,0.2)',
    connectBtnBg: L ? 'rgba(245,158,11,0.08)' : 'rgba(245,158,11,0.1)',
    connectBtnBorder: L ? 'rgba(245,158,11,0.35)' : 'rgba(245,158,11,0.4)',
    connectHoverText: L ? '#0F172A' : '#0F172A',

    loadingBg: L ? '#F1F5F9' : '#0F172A',
    loadingTitle: L ? '#0F172A' : '#F8FAFC',
    loadingSub: L ? '#475569' : '#94A3B8',
    loadingPillBg: L ? 'rgba(245,158,11,0.08)' : 'rgba(245,158,11,0.1)',
    loadingPillBorder: L ? 'rgba(245,158,11,0.28)' : 'rgba(245,158,11,0.3)',
    loadingPillText: L ? '#B45309' : '#FCD34D',

    toggleBorder: L ? '#D97706' : '#F59E0B',
    toggleText: L ? '#B45309' : '#F59E0B',
    toggleBg: L ? 'rgba(255,255,255,0.85)' : 'transparent',
  };
}

export type AppTheme = ReturnType<typeof getAppTheme>;
