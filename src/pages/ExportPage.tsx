import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ProjectGate } from '../components/ProjectGate';
import { useProject } from '../hooks/useProject';
import { exportPdf, exportTxt } from '../lib/export';
import { buttonStyle, cardStyle } from '../lib/ui';
import { C } from '../styles/tokens';

export function ExportPage() {
  const { id } = useParams();
  const { project } = useProject(id);
  const [message, setMessage] = useState('');

  if (!project) return null;

  const totalWords = project.chapters.reduce((sum, ch) => {
    const body = ch.body || ch.content || '';
    const text = body.replace(/<[^>]+>/g, '').trim();
    return sum + (text ? text.split(/\s+/).length : 0);
  }, 0);

  function doExport(format: 'txt' | 'pdf') {
    if (!project) return;
    setMessage('');
    try {
      if (format === 'txt') exportTxt(project);
      if (format === 'pdf') exportPdf(project);
      setMessage(`${format.toUpperCase()} export started.`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Export failed.');
    }
  }

  return (
    <ProjectGate title="Export">
      <div style={{ display: 'grid', gap: 16 }}>

        {/* Stats */}
        <div style={{ ...cardStyle, padding: '20px 22px' }}>
          <h2 style={{ margin: '0 0 14px', fontFamily: 'Lora, serif', fontSize: 20 }}>Manuscript Overview</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <StatTile label="Chapters" value={project.chapters.length} />
            <StatTile label="Total words" value={totalWords.toLocaleString()} />
            <StatTile label="Word goal" value={project.wordCountGoal ? project.wordCountGoal.toLocaleString() : '—'} />
            <StatTile
              label="Progress"
              value={project.wordCountGoal
                ? `${Math.min(100, Math.round((totalWords / project.wordCountGoal) * 100))}%`
                : '—'}
            />
          </div>
        </div>

        {/* Export options */}
        <div style={{ ...cardStyle, padding: '20px 22px' }}>
          <h2 style={{ margin: '0 0 6px', fontFamily: 'Lora, serif', fontSize: 20 }}>Export Manuscript</h2>
          <p style={{ margin: '0 0 18px', color: C.inkMuted, fontSize: 14, lineHeight: 1.55 }}>
            Download your full manuscript including all chapters in sequence.
          </p>

          <div style={{ display: 'grid', gap: 12 }}>
            <ExportCard
              title="Plain Text (.txt)"
              description="Clean, portable text file. Works in any app. Best for sharing drafts."
              onExport={() => doExport('txt')}
            />
            <ExportCard
              title="PDF (print)"
              description="Opens a formatted print dialog. Save as PDF from your browser for a polished document."
              onExport={() => doExport('pdf')}
            />
          </div>
        </div>

        {message && <div style={{ color: C.coral, fontSize: 13, paddingLeft: 4 }}>{message}</div>}
      </div>
    </ProjectGate>
  );
}

function StatTile({ label, value }: { label: string; value: string | number }) {
  return (
    <div
      style={{
        padding: '12px 14px',
        borderRadius: 14,
        background: 'rgba(255,106,90,0.06)',
        border: `1px solid ${C.borderSoft}`,
      }}
    >
      <div style={{ color: C.inkMuted, fontSize: 11, marginBottom: 4 }}>{label}</div>
      <div style={{ fontWeight: 700, fontSize: 18 }}>{value}</div>
    </div>
  );
}

function ExportCard({ title, description, onExport }: { title: string; description: string; onExport: () => void }) {
  return (
    <div
      style={{
        padding: '16px 18px',
        borderRadius: 16,
        border: `1px solid ${C.borderSoft}`,
        background: 'rgba(255,255,255,0.9)',
        display: 'grid',
        gap: 10,
      }}
    >
      <div>
        <div style={{ fontWeight: 700, fontSize: 15 }}>{title}</div>
        <div style={{ color: C.inkMuted, fontSize: 13, marginTop: 4, lineHeight: 1.5 }}>{description}</div>
      </div>
      <button onClick={onExport} style={{ ...buttonStyle, padding: '12px 18px', fontSize: 14 }}>
        Download {title.split(' ')[0]}
      </button>
    </div>
  );
}
