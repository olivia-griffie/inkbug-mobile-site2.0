import { useEffect, useState } from 'react';
import { AppFrame } from '../components/AppFrame';
import { buttonStyle, cardStyle, inputStyle } from '../lib/ui';
import { C } from '../styles/tokens';

type Settings = {
  autoSave: boolean;
  fontFamily: 'serif' | 'sans';
  fontSize: number;
  lineHeight: number;
};

const SETTINGS_KEY = 'inkbug-settings';

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return { ...defaultSettings(), ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return defaultSettings();
}

function defaultSettings(): Settings {
  return { autoSave: true, fontFamily: 'serif', fontSize: 16, lineHeight: 1.8 };
}

function saveSettings(s: Settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  // propagate the autosave pref used by the editor
  localStorage.setItem('inkbug-autosave', String(s.autoSave));
}

export function SettingsPage() {
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(false);
  }, [settings]);

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  function handleSave() {
    saveSettings(settings);
    setSaved(true);
  }

  function handleReset() {
    const d = defaultSettings();
    setSettings(d);
    saveSettings(d);
    setSaved(true);
  }

  const sectionTitle = (label: string) => (
    <div
      style={{
        color: C.coral,
        fontSize: 12,
        fontWeight: 700,
        letterSpacing: '0.14em',
        textTransform: 'uppercase',
        marginBottom: 12,
      }}
    >
      {label}
    </div>
  );

  const toggle = (label: string, checked: boolean, onChange: (v: boolean) => void, description?: string) => (
    <label
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
        cursor: 'pointer',
        padding: '12px 0',
        borderBottom: `1px solid ${C.borderSoft}`,
      }}
    >
      <div>
        <div style={{ fontWeight: 600, fontSize: 14 }}>{label}</div>
        {description && <div style={{ color: C.inkMuted, fontSize: 12, marginTop: 2 }}>{description}</div>}
      </div>
      <div
        onClick={() => onChange(!checked)}
        style={{
          width: 44,
          height: 26,
          borderRadius: 999,
          background: checked ? C.coral : C.border,
          position: 'relative',
          transition: 'background 0.2s',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 3,
            left: checked ? 21 : 3,
            width: 20,
            height: 20,
            borderRadius: '50%',
            background: 'white',
            boxShadow: '0 1px 4px rgba(0,0,0,0.18)',
            transition: 'left 0.2s',
          }}
        />
      </div>
    </label>
  );

  const previewFont = settings.fontFamily === 'serif' ? 'Georgia, serif' : 'DM Sans, sans-serif';

  return (
    <AppFrame title="Settings" eyebrow="Preferences">
      <div style={{ display: 'grid', gap: 20 }}>

        {/* Editor settings */}
        <div style={{ ...cardStyle, padding: '22px 22px' }}>
          {sectionTitle('Writing Editor')}

          {toggle(
            'Auto-save',
            settings.autoSave,
            (v) => update('autoSave', v),
            'Automatically save chapters 3 seconds after you stop typing',
          )}

          <div style={{ padding: '14px 0', borderBottom: `1px solid ${C.borderSoft}` }}>
            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 10 }}>Editor Font</div>
            <div style={{ display: 'flex', gap: 10 }}>
              {(['serif', 'sans'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => update('fontFamily', f)}
                  style={{
                    flex: 1,
                    padding: '10px 12px',
                    borderRadius: 12,
                    border: `2px solid ${settings.fontFamily === f ? C.coral : C.border}`,
                    background: settings.fontFamily === f ? 'rgba(255,106,90,0.08)' : 'white',
                    cursor: 'pointer',
                    fontFamily: f === 'serif' ? 'Georgia, serif' : 'DM Sans, sans-serif',
                    fontWeight: settings.fontFamily === f ? 700 : 400,
                    color: C.ink,
                  }}
                >
                  {f === 'serif' ? 'Serif (Georgia)' : 'Sans-serif'}
                </button>
              ))}
            </div>
          </div>

          <div style={{ padding: '14px 0', borderBottom: `1px solid ${C.borderSoft}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>Font Size</div>
              <div style={{ color: C.coral, fontWeight: 700 }}>{settings.fontSize}px</div>
            </div>
            <input
              type="range"
              min={13}
              max={22}
              step={1}
              value={settings.fontSize}
              onChange={(e) => update('fontSize', Number(e.target.value))}
              style={{ width: '100%', accentColor: C.coral }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', color: C.inkMuted, fontSize: 11, marginTop: 4 }}>
              <span>13px</span><span>22px</span>
            </div>
          </div>

          <div style={{ padding: '14px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>Line Height</div>
              <div style={{ color: C.coral, fontWeight: 700 }}>{settings.lineHeight}×</div>
            </div>
            <input
              type="range"
              min={1.4}
              max={2.4}
              step={0.1}
              value={settings.lineHeight}
              onChange={(e) => update('lineHeight', Number(e.target.value))}
              style={{ width: '100%', accentColor: C.coral }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', color: C.inkMuted, fontSize: 11, marginTop: 4 }}>
              <span>Tight</span><span>Airy</span>
            </div>
          </div>
        </div>

        {/* Preview */}
        <div style={{ ...cardStyle, padding: 22 }}>
          {sectionTitle('Editor Preview')}
          <p
            style={{
              margin: 0,
              fontFamily: previewFont,
              fontSize: settings.fontSize,
              lineHeight: settings.lineHeight,
              color: C.ink,
            }}
          >
            The cursor blinked at her like a patient cat. She had been staring at the empty page for three
            hours — three hours that felt, in the particular way that creative paralysis does, like a whole
            century compressed into the span of a single afternoon.
          </p>
        </div>

        {/* Account preferences note */}
        <div style={{ ...cardStyle, padding: '18px 22px' }}>
          {sectionTitle('About')}
          <div style={{ color: C.inkMuted, fontSize: 13, lineHeight: 1.6 }}>
            Settings are saved locally to this browser. To manage your account, profile, or sign out, visit
            the <strong>Account</strong> tab.
          </div>
        </div>

        {/* Save */}
        <div style={{ display: 'grid', gap: 10 }}>
          <button onClick={handleSave} style={{ ...buttonStyle }}>
            {saved ? '✓ Saved' : 'Save Settings'}
          </button>
          <button
            onClick={handleReset}
            style={{
              ...inputStyle,
              background: 'white',
              border: `1px solid ${C.border}`,
              color: C.inkMuted,
              fontWeight: 600,
              fontSize: 14,
              cursor: 'pointer',
              textAlign: 'center',
            }}
          >
            Reset to Defaults
          </button>
        </div>
      </div>
    </AppFrame>
  );
}
