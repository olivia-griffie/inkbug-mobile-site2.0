import { PropsWithChildren, ReactNode } from 'react';
import { Link, NavLink, useLocation, useMatch } from 'react-router-dom';
import { C } from '../styles/tokens';
import { contentStyle, shellStyle } from '../lib/ui';

type NavItem = {
  to: string;
  label: string;
  icon: 'home' | 'community' | 'inbox' | 'account' | 'settings';
};

const navItems: NavItem[] = [
  { to: '/home', label: 'Home', icon: 'home' },
  { to: '/community', label: 'Community', icon: 'community' },
  { to: '/inbox', label: 'Inbox', icon: 'inbox' },
  { to: '/account', label: 'Account', icon: 'account' },
  { to: '/settings', label: 'Settings', icon: 'settings' },
];

function FooterIcon({ kind, active }: { kind: NavItem['icon']; active: boolean }) {
  const color = active ? C.coral : C.inkSoft;
  const common = {
    width: 22,
    height: 22,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  if (kind === 'home') {
    return (
      <svg {...common}>
        <path d="M5.25 10.3L12 4.75l6.75 5.55" />
        <path d="M7.15 9.75V19h9.7V9.75" />
        <path d="M10.1 19v-4.25h3.8V19" />
      </svg>
    );
  }

  if (kind === 'community') {
    return (
      <svg {...common}>
        <path d="M9 10.5a2.75 2.75 0 1 0 0-5.5 2.75 2.75 0 0 0 0 5.5Z" />
        <path d="M16.2 11.6a2.15 2.15 0 1 0 0-4.3 2.15 2.15 0 0 0 0 4.3Z" />
        <path d="M4.5 18.2c.75-2.15 2.7-3.35 5.45-3.35 2.5 0 4.4 1.06 5.2 2.97" />
        <path d="M14.35 17.55c.52-1.18 1.73-1.85 3.38-1.85 1.02 0 1.92.27 2.77.82" />
      </svg>
    );
  }

  if (kind === 'inbox') {
    return (
      <svg {...common}>
        <path d="M4.75 7.75h14.5v8.75H14.9l-1.8 2h-2.2l-1.8-2H4.75V7.75Z" />
        <path d="M8.5 11.15h7" />
        <path d="M8.5 14.1h4.2" />
      </svg>
    );
  }

  if (kind === 'account') {
    return (
      <svg {...common}>
        <path d="M12 12a3.15 3.15 0 1 0 0-6.3 3.15 3.15 0 0 0 0 6.3Z" />
        <path d="M6.3 18.45c.95-2.35 3.05-3.55 5.7-3.55 2.68 0 4.78 1.2 5.7 3.55" />
      </svg>
    );
  }

  // settings gear
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

export function AppFrame({
  title,
  eyebrow,
  actions,
  children,
}: PropsWithChildren<{
  title: string;
  eyebrow?: string;
  actions?: ReactNode;
}>) {
  const location = useLocation();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Sticky top header */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          height: 56,
          background: 'rgba(255,247,243,0.92)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(240,207,195,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
          gap: 12,
        }}
      >
        <h1
          style={{
            margin: 0,
            fontFamily: 'Lora, serif',
            fontSize: 18,
            fontWeight: 700,
            lineHeight: 1.2,
          }}
        >
          {title}
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {eyebrow ? (
            <span
              style={{
                background: C.coral,
                color: 'white',
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.06em',
                padding: '3px 10px',
                borderRadius: 999,
              }}
            >
              {eyebrow}
            </span>
          ) : null}
          {actions}
        </div>
      </header>

      {/* Scrollable content area */}
      <div
        style={{
          flex: 1,
          padding: '0 16px 120px',
          maxWidth: 520,
          width: '100%',
          margin: '0 auto',
          boxSizing: 'border-box',
        }}
      >
        {children}
      </div>

      {/* Fixed bottom tab bar */}
      <nav
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          height: `calc(56px + env(safe-area-inset-bottom))`,
          paddingBottom: 'env(safe-area-inset-bottom)',
          background: 'rgba(255,255,255,0.96)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderTop: '1px solid rgba(240,207,195,0.6)',
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          zIndex: 20,
        }}
      >
        {navItems.map((item) => {
          const active = location.pathname === item.to;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 3,
                color: active ? C.coral : C.inkSoft,
                textDecoration: 'none',
                paddingBottom: 2,
              }}
            >
              <FooterIcon kind={item.icon} active={active} />
              <span style={{ fontSize: 10, fontWeight: 700 }}>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}

function ActiveTab({ to, label, exact }: { to: string; label: string; exact?: boolean }) {
  const match = useMatch(exact ? to : `${to}/*`);
  const active = !!match;
  return (
    <Link
      to={to}
      style={{
        whiteSpace: 'nowrap',
        padding: '6px 14px',
        borderRadius: 999,
        border: 0,
        background: active ? C.coral : 'transparent',
        color: active ? 'white' : C.inkMuted,
        fontWeight: 700,
        fontSize: 13,
        textDecoration: 'none',
        flexShrink: 0,
      }}
    >
      {label}
    </Link>
  );
}

export function ProjectTabs({ projectId }: { projectId: string }) {
  const tabs = [
    ['', 'Overview'],
    ['/plot', 'Plot'],
    ['/characters', 'Characters'],
    ['/scenes', 'Scenes'],
    ['/locations', 'Locations'],
    ['/chapters', 'Chapters'],
    ['/prompts', 'Challenges'],
    ['/sharing', 'Sharing'],
    ['/export', 'Export'],
  ] as const;

  return (
    <div
      style={{
        position: 'sticky',
        top: 56,
        zIndex: 5,
        background: 'rgba(255,247,243,0.92)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        display: 'flex',
        gap: 4,
        overflowX: 'auto',
        scrollbarWidth: 'none',
        height: 48,
        alignItems: 'center',
        padding: '0 16px',
        margin: '0 -16px',
      }}
    >
      {tabs.map(([suffix, label]) => (
        <ActiveTab key={suffix} to={`/project/${projectId}${suffix}`} label={label} exact={suffix === ''} />
      ))}
    </div>
  );
}

export function StatChip({
  label,
  value,
  tone = 'coral',
}: {
  label: string;
  value: string | number;
  tone?: 'coral' | 'mint' | 'pink';
}) {
  const backgrounds: Record<string, string> = {
    coral: 'rgba(255, 106, 90, 0.12)',
    mint: 'rgba(79, 242, 201, 0.16)',
    pink: 'rgba(255, 126, 184, 0.14)',
  };

  return (
    <div
      style={{
        padding: '14px 18px',
        background: backgrounds[tone],
        borderRadius: 20,
        flex: 1,
        minWidth: 0,
      }}
    >
      <div style={{ color: C.inkMuted, fontSize: 12, marginBottom: 6 }}>{label}</div>
      <div style={{ fontWeight: 700, fontSize: 18 }}>{value}</div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div
      style={{
        textAlign: 'center',
        padding: '32px 20px',
        borderRadius: 20,
        border: `1px dashed ${C.border}`,
        background: 'rgba(255,255,255,0.6)',
      }}
    >
      <h3 style={{ margin: '0 0 8px', fontFamily: 'Lora, serif', color: C.ink }}>{title}</h3>
      <p style={{ margin: 0, color: C.inkMuted, lineHeight: 1.6, fontSize: 14 }}>{description}</p>
    </div>
  );
}

export function ListCard({
  title,
  subtitle,
  body,
  href,
}: {
  title: string;
  subtitle?: string;
  body?: string;
  href?: string;
}) {
  const cardBody = (
    <>
      <div style={{ fontWeight: 700, marginBottom: 6 }}>{title}</div>
      {subtitle ? (
        <div style={{ color: C.coral, fontSize: 13, marginBottom: 8 }}>{subtitle}</div>
      ) : null}
      {body ? <div style={{ color: C.inkMuted, lineHeight: 1.55 }}>{body}</div> : null}
    </>
  );

  if (href) {
    return (
      <Link
        to={href}
        style={{
          display: 'block',
          padding: 16,
          borderRadius: 18,
          border: `1px solid ${C.borderSoft}`,
          background: 'rgba(255,255,255,0.95)',
          marginBottom: 12,
          boxShadow: '0 2px 12px rgba(255,106,90,0.06)',
        }}
      >
        {cardBody}
      </Link>
    );
  }

  return (
    <div
      style={{
        display: 'block',
        padding: 16,
        borderRadius: 18,
        border: `1px solid ${C.borderSoft}`,
        background: 'rgba(255,255,255,0.95)',
        marginBottom: 12,
        boxShadow: '0 2px 12px rgba(255,106,90,0.06)',
      }}
    >
      {cardBody}
    </div>
  );
}
