import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  User, MapPin, ChevronDown, Plus, Minus, ArrowRight,
  FileText, Search, Mic,
} from 'lucide-react';
import type { FormData } from '../types/profile';
import type { ThemeMode } from '../theme/appTheme';
import { getAppTheme } from '../theme/appTheme';
import { TOP_CHROME_RESERVE_PX } from './TopChromeBar';
import {
  formStrings,
  OCCUPATION_DEFS,
  INCOME_LEVELS,
  GENDER_KEYS,
  genderLabel,
  specialStatusList,
  categoryOptions,
  occupationLabel,
} from '../i18n/uiStrings';

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman & Nicobar Islands', 'Chandigarh', 'Dadra & Nagar Haveli & Daman & Diu',
  'Delhi', 'Jammu & Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
];

interface FormPageProps {
  onSubmit: (data: FormData) => void | Promise<void>;
  language: 'en' | 'hi';
  theme: ThemeMode;
  submitError: string | null;
  onDismissError: () => void;
}

export function FormPage({ onSubmit, language, theme, submitError, onDismissError }: FormPageProps) {
  const u = getAppTheme(theme);
  const f = formStrings(language);
  const incomeLevels = INCOME_LEVELS[language];
  const categories = categoryOptions(language);
  const specialRows = specialStatusList(language);
  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    gender: '',
    age: 25,
    state: 'Maharashtra',
    city: '',
    occupation: 'farmer',
    incomeLevel: 0,
    bplStatus: '',
    category: '',
    specialStatus: { minor: false, senior: false, divyang: false, widow: false },
    helpDescription: '',
  });

  const [stateSearch, setStateSearch] = useState('');
  const [stateOpen, setStateOpen] = useState(false);
  const [occupationOpen, setOccupationOpen] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const maxChars = 300;
  const stateRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const languageRef = useRef(language);
  const maxCharsRef = useRef(maxChars);

  languageRef.current = language;
  maxCharsRef.current = maxChars;

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        /* ignore */
      }
    };
  }, []);

  const toggleVoiceInput = useCallback(() => {
    if (typeof window !== 'undefined' && !window.isSecureContext) {
      window.alert(f.voiceInsecureContext);
      return;
    }

    const Win = window as typeof window & {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        continuous: boolean;
        onresult: ((e: Event) => void) | null;
        onerror: ((e: Event) => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        continuous: boolean;
        onresult: ((e: Event) => void) | null;
        onerror: ((e: Event) => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
    };
    const SR = Win.SpeechRecognition ?? Win.webkitSpeechRecognition;
    if (!SR) {
      window.alert(f.voiceUnsupported);
      return;
    }

    if (isVoiceActive && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        /* ignore */
      }
      recognitionRef.current = null;
      setIsVoiceActive(false);
      return;
    }

    const rec = new SR();
    rec.lang = languageRef.current === 'hi' ? 'hi-IN' : 'en-IN';
    rec.interimResults = false;
    rec.continuous = false;
    rec.onresult = (event: Event) => {
      const ev = event as unknown as { results: { [key: number]: { [key: number]: { transcript?: string } } } };
      const text = ev.results[0]?.[0]?.transcript?.trim();
      if (text) {
        const cap = maxCharsRef.current;
        setFormData(p => {
          const next = `${p.helpDescription}${p.helpDescription ? ' ' : ''}${text}`;
          return { ...p, helpDescription: next.slice(0, cap) };
        });
      }
    };
    rec.onerror = (event: Event) => {
      setIsVoiceActive(false);
      recognitionRef.current = null;
      const code =
        typeof event === 'object' &&
        event !== null &&
        'error' in event &&
        typeof (event as { error?: string }).error === 'string'
          ? (event as { error: string }).error
          : '';
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        window.alert(f.voiceMicDenied);
      } else if (code === 'network') {
        window.alert(f.voiceSpeechNetwork);
      } else if (code === 'no-speech' || code === 'audio-capture') {
        window.alert(f.voiceSpeechNoSpeech);
      } else if (code && code !== 'aborted') {
        window.alert(`${f.voiceMicError} (${code})`);
      }
    };
    rec.onend = () => {
      setIsVoiceActive(false);
      recognitionRef.current = null;
    };
    recognitionRef.current = rec;
    setIsVoiceActive(true);
    try {
      rec.start();
    } catch {
      setIsVoiceActive(false);
      recognitionRef.current = null;
    }
  }, [isVoiceActive, f]);

  const completedFields = [
    formData.fullName,
    formData.gender,
    formData.age > 0,
    formData.state,
    formData.city,
    formData.occupation,
    formData.incomeLevel >= 0,
    formData.bplStatus,
    formData.category,
    true, // special status optional
    formData.helpDescription,
  ].filter(Boolean).length;

  const progress = (completedFields / 11) * 100;

  const filteredStates = INDIAN_STATES.filter(s =>
    s.toLowerCase().includes(stateSearch.toLowerCase())
  );

  const inputStyle = (field: string): React.CSSProperties => ({
    background: u.inputBg,
    border: `1.5px solid ${focusedField === field ? u.inputBorderFocus : u.inputBorder}`,
    borderRadius: 12,
    color: u.inputText,
    outline: 'none',
    transition: 'border-color 0.2s',
    boxShadow: focusedField === field ? `0 0 0 3px ${u.focusRing}` : 'none',
    fontFamily: 'inherit',
  });

  return (
    <div
      style={{ background: u.pageBg, minHeight: '100vh', paddingTop: TOP_CHROME_RESERVE_PX }}
      className="pb-10 px-4"
    >
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <h1
            style={{
              background: 'linear-gradient(90deg, #F59E0B, #FBBF24)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontSize: 32,
              fontWeight: 800,
              letterSpacing: '-0.5px',
            }}
          >
            Jan Sampark
          </h1>
          <p style={{ color: u.textPrimary, fontSize: 20, fontWeight: 600, marginBottom: 6 }}>
            {f.tagline}
          </p>
          <p style={{ color: u.green, fontSize: 14, fontWeight: 700 }}>
            {f.heroPrompt}
          </p>
          <div className="mx-auto mt-3" style={{ width: 80, height: 3, background: 'linear-gradient(90deg, #F59E0B, #FBBF24)', borderRadius: 99 }} />
        </motion.div>

        {/* Progress */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between mb-2">
            <span style={{ color: u.textSecondary, fontSize: 13 }}>{f.stepLabel}</span>
            <span style={{ color: u.accent, fontSize: 13, fontWeight: 600 }}>
              {f.percentComplete(Math.round(progress))}
            </span>
          </div>
          <div style={{ background: u.progressTrack, borderRadius: 99, height: 6 }}>
            <motion.div
              style={{
                height: 6, borderRadius: 99,
                background: 'linear-gradient(90deg, #1E3A8A, #3B82F6, #F59E0B)',
              }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </motion.div>

        {/* Form Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          style={{
            background: u.cardBg,
            borderRadius: 24,
            border: `1.5px solid ${u.cardBorder}`,
            padding: 32,
            boxShadow: u.cardShadow,
          }}
        >
          {submitError && (
            <div
              role="alert"
              style={{
                marginBottom: 20,
                padding: '12px 16px',
                borderRadius: 12,
                background: u.errorBg,
                border: `1px solid ${u.errorBorder}`,
                color: u.errorText,
                fontSize: 14,
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <span style={{ lineHeight: 1.5 }}>{submitError}</span>
              <button
                type="button"
                onClick={onDismissError}
                style={{
                  flexShrink: 0,
                  background: 'transparent',
                  border: 'none',
                  color: u.errorDismiss,
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: 13,
                  fontFamily: 'inherit',
                }}
              >
                ×
              </button>
            </div>
          )}
          <div className="flex flex-col gap-6">

            {/* Full Name */}
            <div>
              <label style={{ color: u.textSecondary, fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
                {f.fullName}
              </label>
              <div className="relative mt-2">
                <User size={18} color={u.iconMuted} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  placeholder={f.fullNamePh}
                  value={formData.fullName}
                  onChange={e => setFormData(p => ({ ...p, fullName: e.target.value }))}
                  onFocus={() => setFocusedField('name')}
                  onBlur={() => setFocusedField(null)}
                  style={{ ...inputStyle('name'), paddingLeft: 42, paddingRight: 16, paddingTop: 12, paddingBottom: 12, width: '100%' }}
                />
              </div>
            </div>

            {/* Gender */}
            <div>
              <label style={{ color: u.textSecondary, fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
                {f.gender}
              </label>
              <div className="flex gap-3 mt-2">
                {GENDER_KEYS.map(g => (
                  <button
                    key={g}
                    onClick={() => setFormData(p => ({ ...p, gender: g }))}
                    style={{
                      flex: 1,
                      padding: '12px',
                      borderRadius: 12,
                      background: formData.gender === g ? u.chipOnBg : u.chipOffBg,
                      border: formData.gender === g ? `2px solid ${u.chipOnBorder}` : `2px solid ${u.chipOffBorder}`,
                      color: formData.gender === g ? u.accent : u.chipOffText,
                      fontWeight: 600,
                      fontSize: 15,
                      cursor: 'pointer',
                      boxShadow: formData.gender === g ? '0 0 15px rgba(245,158,11,0.2)' : 'none',
                      transform: formData.gender === g ? 'scale(1.02)' : 'scale(1)',
                      transition: 'all 0.2s',
                      fontFamily: 'inherit',
                    }}
                  >
                    {genderLabel(language, g)}
                  </button>
                ))}
              </div>
            </div>

            {/* Age */}
            <div>
              <label style={{ color: u.textSecondary, fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
                {f.age}
              </label>
              <div className="flex items-center gap-4 mt-2">
                <button
                  onClick={() => setFormData(p => ({ ...p, age: Math.max(1, p.age - 1) }))}
                  style={{
                    width: 44, height: 44, borderRadius: 12, background: u.chipOffBg,
                    border: `1.5px solid ${u.inputBorder}`, color: u.accent,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <Minus size={18} />
                </button>
                <div style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ fontSize: 36, fontWeight: 800, color: u.accent }}>{formData.age}</div>
                  <div style={{ color: u.textMuted, fontSize: 12 }}>{f.yearsOld}</div>
                </div>
                <button
                  onClick={() => setFormData(p => ({ ...p, age: Math.min(120, p.age + 1) }))}
                  style={{
                    width: 44, height: 44, borderRadius: 12, background: u.chipOffBg,
                    border: `1.5px solid ${u.inputBorder}`, color: u.accent,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <Plus size={18} />
                </button>
              </div>
              <input
                type="range" min={1} max={100} value={formData.age}
                onChange={e => setFormData(p => ({ ...p, age: Number(e.target.value) }))}
                style={{ width: '100%', marginTop: 12, accentColor: u.accent }}
              />
              <div className="flex justify-between mt-1">
                <span style={{ color: u.textMuted, fontSize: 11 }}>1</span>
                <span style={{ color: u.textMuted, fontSize: 11 }}>100</span>
              </div>
            </div>

            {/* State */}
            <div ref={stateRef}>
              <label style={{ color: u.textSecondary, fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
                {f.state}
              </label>
              <div className="relative mt-2">
                <button
                  onClick={() => setStateOpen(p => !p)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: u.chipOffBg,
                    border: `1.5px solid ${stateOpen ? u.inputBorderFocus : u.inputBorder}`,
                    borderRadius: 12,
                    padding: '12px 16px',
                    color: u.inputText,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    fontSize: 14,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <MapPin size={16} color={u.accent} />
                    <span>{formData.state || f.selectState}</span>
                  </div>
                  <ChevronDown size={18} color={u.accent} style={{ transform: stateOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: '0.2s' }} />
                </button>

                <AnimatePresence>
                  {stateOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scaleY: 0.9 }}
                      animate={{ opacity: 1, y: 0, scaleY: 1 }}
                      exit={{ opacity: 0, y: -10, scaleY: 0.9 }}
                      transition={{ duration: 0.15 }}
                      style={{
                        position: 'absolute',
                        zIndex: 50,
                        width: '100%',
                        marginTop: 8,
                        borderRadius: 12,
                        overflow: 'hidden',
                        background: u.dropdownBg,
                        border: `1.5px solid ${u.dropdownBorder}`,
                        boxShadow: u.dropdownShadow,
                        maxHeight: 300,
                      }}
                    >
                      <div style={{ padding: 8, borderBottom: `1px solid ${u.dropdownBorder}` }}>
                        <div style={{ position: 'relative' }}>
                          <Search size={14} color={u.iconMuted} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }} />
                          <input
                            placeholder={f.searchStatePh}
                            value={stateSearch}
                            onChange={e => setStateSearch(e.target.value)}
                            style={{
                              background: u.searchInputBg, borderRadius: 8,
                              border: `1px solid ${u.inputBorder}`,
                              color: u.inputText, paddingLeft: 32, paddingRight: 12,
                              paddingTop: 8, paddingBottom: 8, width: '100%',
                              outline: 'none', fontSize: 14, fontFamily: 'inherit',
                            }}
                          />
                        </div>
                      </div>
                      <div style={{ overflowY: 'auto', maxHeight: 230 }}>
                        {filteredStates.map(s => (
                          <button
                            key={s}
                            onClick={() => { setFormData(p => ({ ...p, state: s })); setStateOpen(false); setStateSearch(''); }}
                            style={{
                              width: '100%',
                              textAlign: 'left',
                              padding: '10px 16px',
                              cursor: 'pointer',
                              color: formData.state === s ? u.accent : u.inputText,
                              background: formData.state === s ? u.stateSelectedBg : 'transparent',
                              fontSize: 14,
                              border: 'none',
                              fontFamily: 'inherit',
                              transition: 'background 0.1s',
                            }}
                            onMouseEnter={e => (e.currentTarget.style.background = u.stateHoverBg)}
                            onMouseLeave={e => (e.currentTarget.style.background = formData.state === s ? u.stateSelectedBg : 'transparent')}
                          >
                            {formData.state === s && '✓ '}{s}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* City */}
            <div>
              <label style={{ color: u.textSecondary, fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
                {f.city}
              </label>
              <div className="relative mt-2">
                <MapPin size={18} color={u.iconMuted} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  placeholder={f.cityPh}
                  value={formData.city}
                  onChange={e => setFormData(p => ({ ...p, city: e.target.value }))}
                  onFocus={() => setFocusedField('city')}
                  onBlur={() => setFocusedField(null)}
                  style={{ ...inputStyle('city'), paddingLeft: 42, paddingRight: 16, paddingTop: 12, paddingBottom: 12, width: '100%' }}
                />
              </div>
            </div>

            {/* Occupation */}
            <div>
              <label style={{ color: u.textSecondary, fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
                {f.occupation}
              </label>
              <div className="relative mt-2">
                <button
                  onClick={() => setOccupationOpen(p => !p)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: u.chipOffBg,
                    border: `1.5px solid ${occupationOpen ? u.inputBorderFocus : u.inputBorder}`,
                    borderRadius: 12,
                    padding: '12px 16px',
                    color: u.inputText,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    fontSize: 14,
                  }}
                >
                  <span>
                    {formData.occupation ? occupationLabel(language, formData.occupation) : f.selectOccupation}
                  </span>
                  <ChevronDown size={18} color={u.accent} style={{ transform: occupationOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: '0.2s' }} />
                </button>

                <AnimatePresence>
                  {occupationOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scaleY: 0.9 }}
                      animate={{ opacity: 1, y: 0, scaleY: 1 }}
                      exit={{ opacity: 0, y: -10, scaleY: 0.9 }}
                      transition={{ duration: 0.15 }}
                      style={{
                        position: 'absolute',
                        zIndex: 40,
                        width: '100%',
                        marginTop: 8,
                        borderRadius: 12,
                        overflow: 'hidden',
                        background: u.dropdownBg,
                        border: `1.5px solid ${u.dropdownBorder}`,
                        boxShadow: u.dropdownShadow,
                      }}
                    >
                      {OCCUPATION_DEFS.map(occ => (
                        <button
                          key={occ.value}
                          onClick={() => { setFormData(p => ({ ...p, occupation: occ.value })); setOccupationOpen(false); }}
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            padding: '12px 16px',
                            cursor: 'pointer',
                            color: formData.occupation === occ.value ? u.accent : u.inputText,
                            background: formData.occupation === occ.value ? u.stateSelectedBg : 'transparent',
                            fontSize: 14,
                            fontWeight: formData.occupation === occ.value ? 600 : 400,
                            border: 'none',
                            fontFamily: 'inherit',
                          }}
                          onMouseEnter={e => (e.currentTarget.style.background = u.stateHoverBg)}
                          onMouseLeave={e => (e.currentTarget.style.background = formData.occupation === occ.value ? u.stateSelectedBg : 'transparent')}
                        >
                          {language === 'hi' ? occ.hi : occ.en}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Income Slider */}
            <div>
              <label style={{ color: u.textSecondary, fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
                {f.annualIncome}
              </label>
              <div
                style={{
                  marginTop: 12,
                  padding: 16,
                  borderRadius: 12,
                  textAlign: 'center',
                  background: u.incomeBoxBg,
                  border: `1px solid ${u.incomeBoxBorder}`,
                }}
              >
                <span style={{ color: u.accent, fontSize: 18, fontWeight: 700 }}>
                  {incomeLevels[formData.incomeLevel]}
                </span>
              </div>
              <input
                type="range" min={0} max={4} step={1} value={formData.incomeLevel}
                onChange={e => setFormData(p => ({ ...p, incomeLevel: Number(e.target.value) }))}
                style={{ width: '100%', marginTop: 12, accentColor: u.accent }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                {incomeLevels.map((_, i) => (
                  <div
                    key={i}
                    style={{
                      width: 8, height: 8, borderRadius: '50%',
                      background: i <= formData.incomeLevel ? u.accent : u.pillTrack,
                    }}
                  />
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                <span style={{ color: u.textMuted, fontSize: 11 }}>{f.incomeLow}</span>
                <span style={{ color: u.textMuted, fontSize: 11 }}>{f.incomeHigh}</span>
              </div>
            </div>

            {/* BPL Status */}
            <div>
              <label style={{ color: u.textSecondary, fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
                {f.bpl}
              </label>
              <div className="flex gap-3 mt-2">
                {[
                  { value: 'yes', label: f.bplYes },
                  { value: 'no', label: f.bplNo },
                ].map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setFormData(p => ({ ...p, bplStatus: opt.value }))}
                    style={{
                      flex: 1,
                      padding: '12px 8px',
                      borderRadius: 12,
                      background: formData.bplStatus === opt.value ? u.chipOnBg : u.chipOffBg,
                      border: formData.bplStatus === opt.value ? `2px solid ${u.chipOnBorder}` : `2px solid ${u.chipOffBorder}`,
                      color: formData.bplStatus === opt.value ? u.accent : u.chipOffText,
                      fontWeight: 600,
                      fontSize: 13,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      transition: 'all 0.2s',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Reservation Category */}
            <div>
              <label style={{ color: u.textSecondary, fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
                {f.reservation}
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginTop: 8 }}>
                {categories.map(cat => (
                  <button
                    key={cat.value}
                    onClick={() => setFormData(p => ({ ...p, category: cat.value }))}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      padding: '16px 8px',
                      borderRadius: 12,
                      background: formData.category === cat.value ? u.chipOnBg : u.chipOffBg,
                      border: formData.category === cat.value ? `2px solid ${u.chipOnBorder}` : `2px solid ${u.inputBorder}`,
                      boxShadow: formData.category === cat.value ? '0 0 20px rgba(245,158,11,0.25)' : 'none',
                      transform: formData.category === cat.value ? 'scale(1.03)' : 'scale(1)',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      fontFamily: 'inherit',
                    }}
                  >
                    <span style={{ color: formData.category === cat.value ? u.accent : u.textPrimary, fontWeight: 700, fontSize: 14, marginTop: 4 }}>
                      {cat.label}
                    </span>
                    <span style={{ color: u.textMuted, fontSize: 10, textAlign: 'center', marginTop: 4 }}>
                      {cat.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Special Status */}
            <div>
              <label style={{ color: u.textSecondary, fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
                {f.specialStatus}
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 8 }}>
                {specialRows.map(s => (
                  <button
                    key={s.key}
                    onClick={() => setFormData(p => ({
                      ...p,
                      specialStatus: { ...p.specialStatus, [s.key]: !p.specialStatus[s.key] },
                    }))}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: 12,
                      borderRadius: 12,
                      background: formData.specialStatus[s.key]
                        ? theme === 'light'
                          ? 'rgba(37,99,235,0.1)'
                          : 'rgba(30,58,138,0.5)'
                        : u.specialRowBg,
                      border: formData.specialStatus[s.key] ? `2px solid ${u.chipOnBorder}` : `2px solid ${u.specialRowBorder}`,
                      boxShadow: formData.specialStatus[s.key] ? '0 0 15px rgba(245,158,11,0.15)' : 'none',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      fontFamily: 'inherit',
                    }}
                  >
                    <div
                      style={{
                        width: 28, height: 28,
                        borderRadius: 8,
                        background: formData.specialStatus[s.key] ? u.specialInnerOn : u.specialInnerOff,
                        border: formData.specialStatus[s.key] ? `2px solid ${u.chipOnBorder}` : '2px solid transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {formData.specialStatus[s.key] && <span style={{ color: u.accent, fontSize: 14, fontWeight: 700 }}>✓</span>}
                    </div>
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ color: formData.specialStatus[s.key] ? u.textPrimary : u.textSecondary, fontSize: 13, fontWeight: 500 }}>
                        {s.label}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Help Description */}
            <div>
              <label style={{ color: u.textSecondary, fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>
                <FileText size={14} style={{ display: 'inline', marginRight: 4 }} />
                {f.helpTitle}
              </label>
              <div className="relative mt-2">
                <textarea
                  placeholder={f.helpPh}
                  value={formData.helpDescription}
                  onChange={e => setFormData(p => ({ ...p, helpDescription: e.target.value.slice(0, maxChars) }))}
                  onFocus={() => setFocusedField('help')}
                  onBlur={() => setFocusedField(null)}
                  rows={4}
                  style={{
                    ...inputStyle('help'),
                    padding: '12px 52px 12px 16px',
                    width: '100%',
                    resize: 'none',
                    lineHeight: '1.6',
                    fontSize: 14,
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: 12,
                    right: 12,
                  }}
                >
                  <button
                    type="button"
                    title={f.voiceBrowserTitle}
                    onClick={() => toggleVoiceInput()}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      background: isVoiceActive ? u.accent : u.buttonGhostBg,
                      border: `1.5px solid ${u.accent}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      boxShadow: isVoiceActive ? '0 0 15px rgba(245,158,11,0.4)' : 'none',
                    }}
                  >
                    <Mic size={16} color={isVoiceActive ? u.voiceIconOn : u.accent} />
                  </button>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, padding: '0 4px' }}>
                  <span style={{ color: u.textMuted, fontSize: 12 }}>{f.helpHint}</span>
                  <span style={{
                    fontSize: 12, fontWeight: 600,
                    color: formData.helpDescription.length > maxChars * 0.8 ? u.accent : u.textMuted,
                  }}>
                    {formData.helpDescription.length}/{maxChars}
                  </span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <motion.button
              type="button"
              onClick={async () => {
                setIsSubmitting(true);
                try {
                  await onSubmit(formData);
                } finally {
                  setIsSubmitting(false);
                }
              }}
              disabled={isSubmitting}
              whileHover={isSubmitting ? undefined : { scale: 1.03, boxShadow: '0 0 30px rgba(245,158,11,0.4)' }}
              whileTap={isSubmitting ? undefined : { scale: 0.98 }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
                background: isSubmitting ? u.submitDisabled : 'linear-gradient(135deg, #1E3A8A 0%, #2563EB 60%, #F59E0B 100%)',
                borderRadius: 16,
                padding: '16px 32px',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: 18,
                border: 'none',
                boxShadow: '0 8px 25px rgba(30,58,138,0.4)',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                marginTop: 8,
                fontFamily: 'inherit',
                opacity: isSubmitting ? 0.85 : 1,
              }}
            >
              {isSubmitting ? f.analyzing : f.findSchemes}
              <ArrowRight size={20} />
            </motion.button>
          </div>
        </motion.div>

        <p style={{ textAlign: 'center', marginTop: 24, color: u.footerNote, fontSize: 13 }}>
          {f.footerSecure}
        </p>
      </div>
    </div>
  );
}
