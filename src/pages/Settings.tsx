import React, { useState, useCallback, memo } from 'react';

/**
 * Settings Page - Demonstrates memoization patterns
 * 
 * Shows how to properly use React.memo and useCallback
 * to prevent unnecessary re-renders.
 */
function Settings() {
  const [settings, setSettings] = useState({
    theme: 'light',
    notifications: true,
    autoSave: true,
    language: 'en',
  });

  // PERFORMANCE: Memoize handlers to prevent child re-renders
  const handleThemeChange = useCallback((theme: string) => {
    setSettings(prev => ({ ...prev, theme }));
  }, []);

  const handleToggle = useCallback((key: 'notifications' | 'autoSave') => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleLanguageChange = useCallback((language: string) => {
    setSettings(prev => ({ ...prev, language }));
  }, []);

  return (
    <div className="page">
      <h2>⚙️ Settings</h2>
      <p>This page demonstrates memoization with React.memo and useCallback.</p>
      
      <div style={{ marginTop: '2rem' }}>
        <SettingSection title="Appearance">
          <ThemeSelector 
            value={settings.theme} 
            onChange={handleThemeChange} 
          />
        </SettingSection>

        <SettingSection title="Preferences">
          <ToggleSetting
            label="Enable notifications"
            checked={settings.notifications}
            onChange={() => handleToggle('notifications')}
          />
          <ToggleSetting
            label="Auto-save changes"
            checked={settings.autoSave}
            onChange={() => handleToggle('autoSave')}
          />
        </SettingSection>

        <SettingSection title="Language">
          <LanguageSelector 
            value={settings.language} 
            onChange={handleLanguageChange} 
          />
        </SettingSection>
      </div>

      <div style={{ 
        marginTop: '2rem', 
        padding: '1rem', 
        background: '#f8f9fa', 
        borderRadius: '8px' 
      }}>
        <h4 style={{ margin: '0 0 0.5rem' }}>Current Settings (Debug)</h4>
        <pre style={{ margin: 0, fontSize: '0.9rem' }}>
          {JSON.stringify(settings, null, 2)}
        </pre>
      </div>
    </div>
  );
}

// Memoized section wrapper
const SettingSection = memo(function SettingSection({ 
  title, 
  children 
}: { 
  title: string; 
  children: React.ReactNode 
}) {
  console.log(`SettingSection "${title}" rendered`);
  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <h3 style={{ 
        fontSize: '1rem', 
        color: '#495057', 
        marginBottom: '0.75rem',
        borderBottom: '1px solid #eee',
        paddingBottom: '0.5rem'
      }}>
        {title}
      </h3>
      {children}
    </div>
  );
});

// Memoized theme selector - only re-renders when value changes
const ThemeSelector = memo(function ThemeSelector({ 
  value, 
  onChange 
}: { 
  value: string; 
  onChange: (value: string) => void 
}) {
  console.log('ThemeSelector rendered');
  return (
    <div style={{ display: 'flex', gap: '0.5rem' }}>
      {['light', 'dark', 'system'].map((theme) => (
        <button
          key={theme}
          onClick={() => onChange(theme)}
          style={{
            padding: '0.5rem 1rem',
            border: '2px solid',
            borderColor: value === theme ? '#3498db' : '#ddd',
            background: value === theme ? '#e3f2fd' : '#fff',
            borderRadius: '4px',
            cursor: 'pointer',
            textTransform: 'capitalize'
          }}
        >
          {theme}
        </button>
      ))}
    </div>
  );
});

// Memoized toggle component
const ToggleSetting = memo(function ToggleSetting({ 
  label, 
  checked, 
  onChange 
}: { 
  label: string; 
  checked: boolean; 
  onChange: () => void 
}) {
  console.log(`ToggleSetting "${label}" rendered`);
  return (
    <label style={{ 
      display: 'flex', 
      alignItems: 'center', 
      marginBottom: '0.75rem',
      cursor: 'pointer'
    }}>
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        style={{ marginRight: '0.75rem', width: '18px', height: '18px' }}
      />
      {label}
    </label>
  );
});

// Memoized language selector
const LanguageSelector = memo(function LanguageSelector({ 
  value, 
  onChange 
}: { 
  value: string; 
  onChange: (value: string) => void 
}) {
  console.log('LanguageSelector rendered');
  const languages = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' },
    { code: 'ja', name: 'Japanese' },
  ];

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        padding: '0.5rem 1rem',
        border: '2px solid #ddd',
        borderRadius: '4px',
        fontSize: '1rem',
        minWidth: '200px'
      }}
    >
      {languages.map((lang) => (
        <option key={lang.code} value={lang.code}>
          {lang.name}
        </option>
      ))}
    </select>
  );
});

export default Settings;
