import { CSSProperties } from 'react';
import { C } from '../styles/tokens';

export const shellStyle: CSSProperties = {
  padding: 0,
};

export const contentStyle: CSSProperties = {
  maxWidth: 520,
  margin: '0 auto',
};

export const cardStyle: CSSProperties = {
  background: 'white',
  border: '1px solid rgba(240,207,195,0.7)',
  borderRadius: 20,
  boxShadow: '0 2px 16px rgba(255,106,90,0.08)',
};

export const inputStyle: CSSProperties = {
  width: '100%',
  padding: '14px 16px',
  borderRadius: 14,
  border: `1.5px solid #f0cfc3`,
  outline: 'none',
  color: C.ink,
  background: '#fffdfa',
  fontSize: 16,
  minHeight: 48,
};

export const buttonStyle: CSSProperties = {
  width: '100%',
  border: 0,
  borderRadius: 14,
  padding: '15px 20px',
  background: `linear-gradient(135deg, ${C.coral} 0%, ${C.orange} 100%)`,
  color: 'white',
  fontWeight: 700,
  fontSize: 15,
  minHeight: 48,
  letterSpacing: '0.01em',
  boxShadow: '0 14px 30px rgba(255, 106, 90, 0.28)',
};

export const mutedTextStyle: CSSProperties = {
  color: C.inkMuted,
  lineHeight: 1.5,
};
