import { motion } from 'motion/react';
import { ArrowLeft, Phone, Globe, ExternalLink } from 'lucide-react';
import { TOP_CHROME_RESERVE_PX } from './TopChromeBar';
import type { FormData } from '../types/profile';
import type { AnalyzeResponse } from '../types/eligibility';
import type { ThemeMode } from '../theme/appTheme';
import { getAppTheme } from '../theme/appTheme';
import {
  resultsStrings,
  occupationLabel,
  resultsIncomeLabel,
  bplDisplay,
  categoryOptions,
} from '../i18n/uiStrings';

interface ResultsPageProps {
  formData: FormData;
  analysis: AnalyzeResponse;
  onBack: () => void;
  language: 'en' | 'hi';
  theme: ThemeMode;
}

export function ResultsPage({ formData, analysis, onBack, language, theme }: ResultsPageProps) {
  const u = getAppTheme(theme);
  const rs = resultsStrings(language);
  const categoryLabel =
    (categoryOptions(language).find(c => c.value === formData.category)?.label ?? formData.category) || rs.na;
  const schemes = analysis.schemes;
  const ngos = analysis.ngos;
  const intentLabel = analysis.intent.label;
  return (
    <div style={{ background: u.pageBg, minHeight: '100vh', paddingBottom: 60, paddingTop: TOP_CHROME_RESERVE_PX }}>
      {/* Sticky Header — download lives in TopChromeBar */}
      <div
        style={{
          background: u.glassHeader,
          backdropFilter: 'blur(20px)',
          borderBottom: `1px solid ${u.headerBorder}`,
          position: 'sticky',
          top: TOP_CHROME_RESERVE_PX,
          zIndex: 100,
        }}
      >
        <div
          style={{
            maxWidth: 1024,
            margin: '0 auto',
            padding: '16px',
            display: 'grid',
            gridTemplateColumns: '1fr auto 1fr',
            alignItems: 'center',
            columnGap: 12,
          }}
        >
          <motion.button
            type="button"
            onClick={onBack}
            whileHover={{ x: -4 }}
            style={{
              justifySelf: 'start',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: u.buttonGhostBg,
              border: `1px solid ${u.buttonGhostBorder}`,
              color: u.accent,
              fontWeight: 600,
              padding: '8px 16px',
              borderRadius: 12,
              cursor: 'pointer',
              fontFamily: 'inherit',
              fontSize: 14,
            }}
          >
            <ArrowLeft size={18} />
            {rs.back}
          </motion.button>

          <span style={{ color: u.accent, fontWeight: 800, fontSize: 20, textAlign: 'center' }}>
            Jan Sampark
          </span>

          <div aria-hidden />
        </div>
      </div>

      <div style={{ maxWidth: 1024, margin: '0 auto', padding: '32px 16px' }}>

        {/* Eligibility Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          style={{
            marginBottom: 32,
            borderRadius: 24,
            overflow: 'hidden',
            background: u.eligibilityGradient,
            border: `1.5px solid ${u.eligibilityBorder}`,
            boxShadow: u.eligibilityShadow,
          }}
        >
          <div style={{ padding: 32 }}>
            <div style={{ minWidth: 240 }}>
              <h2 style={{ color: u.textPrimary, fontSize: 26, fontWeight: 800, marginBottom: 4 }}>
                {formData.fullName || rs.communityMember}
              </h2>
              <p style={{ color: u.textSecondary, marginBottom: 8, fontSize: 14 }}>{rs.reportSubtitle}</p>
              <p style={{ color: u.textSecondary, marginBottom: 20, fontSize: 13, lineHeight: 1.5 }}>
                {rs.detectedFocus}:{' '}
                <span style={{ color: u.accentLight, fontWeight: 700 }}>{intentLabel}</span>
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
                {[
                  { label: rs.age, value: `${formData.age} ${rs.years}` },
                  {
                    label: rs.location,
                    value: `${formData.city || rs.na}, ${formData.state}`,
                  },
                  {
                    label: rs.occupation,
                    value: formData.occupation ? occupationLabel(language, formData.occupation) : rs.na,
                  },
                  {
                    label: rs.income,
                    value: resultsIncomeLabel(language, formData.incomeLevel),
                  },
                  { label: rs.category, value: categoryLabel },
                  { label: rs.bplStatus, value: bplDisplay(language, formData.bplStatus) },
                ].map(item => (
                  <div
                    key={item.label}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 12,
                      background: u.gridCellBg,
                    }}
                  >
                    <div style={{ color: u.textMuted, fontSize: 11 }}>{item.label}</div>
                    <div style={{ color: u.textPrimary, fontSize: 13, fontWeight: 600, marginTop: 2 }}>{item.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div style={{ height: 4, background: 'linear-gradient(90deg, #1E3A8A, #3B82F6, #F59E0B)' }} />
        </motion.div>

        {/* Government Schemes */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          style={{ marginBottom: 32 }}
        >
          <div style={{ marginBottom: 20 }}>
            <h2 style={{ color: u.textPrimary, fontSize: 22, fontWeight: 700 }}>{rs.govtSchemes}</h2>
            <p style={{ color: u.textSecondary, fontSize: 14 }}>{rs.schemesMatched(schemes.length)}</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(420px, 1fr))', gap: 20 }}>
            {schemes.length === 0 ? (
              <p style={{ color: u.textSecondary, fontSize: 14, gridColumn: '1 / -1' }}>
                {rs.noSchemes}
              </p>
            ) : null}
            {schemes.map((scheme, index) => (
              <motion.div
                key={scheme.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                whileHover={{
                  y: -6,
                  boxShadow: u.schemeHoverShadow,
                }}
                style={{
                  borderRadius: 20,
                  overflow: 'hidden',
                  background: u.schemeCardBg,
                  border: `1.5px solid ${u.schemeCardBorder}`,
                  boxShadow: u.schemeCardShadow,
                  cursor: 'pointer',
                  transition: 'all 0.25s ease',
                }}
              >
                <div
                  style={{
                    padding: '16px 20px',
                    borderBottom: `1px solid ${u.schemeCardBorder}`,
                  }}
                >
                  <h3 style={{ color: u.textPrimary, fontSize: 15, fontWeight: 700, lineHeight: 1.3 }}>
                    {scheme.name}
                  </h3>
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '2px 8px',
                      borderRadius: 999,
                      marginTop: 4,
                      background: u.ministryPillBg,
                      color: u.blue,
                      fontSize: 11,
                      fontWeight: 600,
                    }}
                  >
                    {scheme.ministry}
                  </span>
                </div>

                <div style={{ padding: '16px 20px' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: 12,
                      borderRadius: 12,
                      marginBottom: 12,
                      background: u.benefitBoxBg,
                      border: `1px solid ${u.benefitBoxBorder}`,
                    }}
                  >
                    <span style={{ color: u.textMuted, fontSize: 13 }}>{rs.benefit}:</span>
                    <span style={{ color: u.accent, fontWeight: 700, fontSize: 16 }}>{scheme.benefit}</span>
                  </div>

                  <p style={{ color: u.textSecondary, fontSize: 13, lineHeight: 1.6, marginBottom: 16 }}>
                    {scheme.description}
                  </p>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ color: u.textMuted, fontSize: 12 }}>{rs.deadline}:</span>
                      <span
                        style={{
                          padding: '2px 8px',
                          borderRadius: 999,
                          background: `${scheme.deadlineColor}20`,
                          color: scheme.deadlineColor,
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        ● {scheme.deadline}
                      </span>
                    </div>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.05, boxShadow: '0 0 15px rgba(245,158,11,0.3)' }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        const href = scheme.applyUrl?.trim();
                        if (href) window.open(href, '_blank', 'noopener,noreferrer');
                      }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 6,
                        padding: '8px 16px',
                        borderRadius: 12,
                        background: 'transparent',
                        border: `1.5px solid ${u.accent}`,
                        color: u.accent,
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: scheme.applyUrl ? 'pointer' : 'default',
                        fontFamily: 'inherit',
                        opacity: scheme.applyUrl ? 1 : 0.5,
                      }}
                    >
                      {rs.applyNow}
                      <ExternalLink size={13} />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* NGO Support */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          style={{ marginBottom: 32 }}
        >
          <div style={{ marginBottom: 20 }}>
            <h2 style={{ color: u.textPrimary, fontSize: 22, fontWeight: 700 }}>{rs.ngoTitle}</h2>
            <p style={{ color: u.textSecondary, fontSize: 14 }}>{rs.ngoSubtitle}</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {ngos.length === 0 ? (
              <p style={{ color: u.textSecondary, fontSize: 14, gridColumn: '1 / -1' }}>
                {rs.noNgos}
              </p>
            ) : null}
            {ngos.map((ngo, index) => (
              <motion.div
                key={ngo.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                whileHover={{ y: -4, borderColor: u.connectBtnBorder }}
                style={{
                  borderRadius: 20,
                  padding: 20,
                  background: u.ngoCardBg,
                  border: `1.5px solid ${u.ngoCardBorder}`,
                  transition: 'all 0.25s ease',
                }}
              >
                <div style={{ marginBottom: 12 }}>
                  <h3 style={{ color: u.textPrimary, fontSize: 14, fontWeight: 700 }}>{ngo.name}</h3>
                  <p style={{ color: u.textMuted, fontSize: 12, marginTop: 2 }}>{ngo.location}</p>
                </div>

                <p style={{ color: u.textSecondary, fontSize: 12, marginBottom: 12, lineHeight: 1.5 }}>{ngo.description}</p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Phone size={12} color={u.accent} />
                    <span style={{ color: u.textSecondary, fontSize: 12 }}>{ngo.phone}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Globe size={12} color={u.accent} />
                    <span style={{ color: u.blue, fontSize: 12 }}>{ngo.website}</span>
                  </div>
                </div>

                <div
                  style={{
                    padding: '6px 8px',
                    borderRadius: 8,
                    marginBottom: 12,
                    background: u.ngoSpecialtyBg,
                  }}
                >
                  <span style={{ color: u.textSecondary, fontSize: 11 }}>
                    {rs.specialty}: {ngo.specialty}
                  </span>
                </div>

                <motion.button
                  whileHover={{ background: u.accent, color: u.connectHoverText }}
                  whileTap={{ scale: 0.97 }}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: 12,
                    background: u.connectBtnBg,
                    border: `1.5px solid ${u.connectBtnBorder}`,
                    color: u.accent,
                    fontWeight: 600,
                    fontSize: 13,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    transition: 'all 0.2s',
                  }}
                >
                  {rs.connectNow}
                </motion.button>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Footer */}
        <div style={{ textAlign: 'center', paddingBottom: 16 }}>
          <p style={{ color: u.footerNote, fontSize: 13 }}>
            {rs.footer}
          </p>
        </div>
      </div>
    </div>
  );
}
