import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ProjectGate } from '../components/ProjectGate';
import { useProject } from '../hooks/useProject';
import { publishChapterWorkflow, saveNormalizedProject, unpublishChapterWorkflow } from '../lib/community';
import { findChapter } from '../lib/projectData';
import { parseRichTextValue } from '../lib/richText';
import { cardStyle } from '../lib/ui';
import { useAuth } from '../state/AuthContext';
import { C } from '../styles/tokens';
import type { NormalizedProject } from '../types/bookBuddy';

// ─── word counter ─────────────────────────────────────────────────────────────
function countWords(text: string) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

// ─── Reference drawer ─────────────────────────────────────────────────────────
type DrawerTab = 'plot' | 'characters' | 'scenes' | 'locations';

function RefDrawer({ project, open, onClose }: { project: NormalizedProject; open: boolean; onClose: () => void }) {
  const [tab, setTab] = useState<DrawerTab>('plot');

  const tabs: { id: DrawerTab; label: string }[] = [
    { id: 'plot', label: 'Plot' },
    { id: 'characters', label: 'Characters' },
    { id: 'scenes', label: 'Scenes' },
    { id: 'locations', label: 'Locations' },
  ];

  return (
    <>
      {open && (
        <div
          onClick={onClose}
          style={{ position: 'fixed', inset: 0, background: 'rgba(47,53,69,0.28)', zIndex: 40 }}
        />
      )}
      <div
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: '80%',
          maxWidth: 340,
          background: C.cream,
          zIndex: 50,
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.26s ease',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-8px 0 40px rgba(47,53,69,0.16)',
        }}
      >
        <div
          style={{
            padding: '20px 18px 12px',
            borderBottom: `1px solid ${C.border}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ fontFamily: 'Lora, serif', fontWeight: 700, fontSize: 16 }}>Reference</span>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', fontSize: 22, color: C.inkMuted, cursor: 'pointer', lineHeight: 1 }}
          >
            ×
          </button>
        </div>

        <div style={{ display: 'flex', gap: 6, padding: '10px 14px 0', overflowX: 'auto' }}>
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                whiteSpace: 'nowrap',
                padding: '7px 14px',
                borderRadius: 999,
                border: `1px solid ${tab === t.id ? C.coral : C.border}`,
                background: tab === t.id ? C.coral : 'white',
                color: tab === t.id ? 'white' : C.inkSoft,
                fontWeight: 700,
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px' }}>
          {tab === 'plot' && (
            <div style={{ display: 'grid', gap: 10 }}>
              {project.plotWorkbook?.premise && <RefCard label="Premise" body={project.plotWorkbook.premise} />}
              {project.plotWorkbook?.stakes && <RefCard label="Stakes" body={project.plotWorkbook.stakes} />}
              {project.plotSections.length === 0 && !project.plotWorkbook?.premise && (
                <p style={{ color: C.inkMuted, fontSize: 13 }}>No plot sections yet.</p>
              )}
              {project.plotSections.map((s) => (
                <RefCard key={s.id} label={s.title || s.label || s.name || 'Section'} body={s.summary || s.description || s.notes || ''} />
              ))}
            </div>
          )}
          {tab === 'characters' && (
            <div style={{ display: 'grid', gap: 10 }}>
              {project.characters.length === 0 && <p style={{ color: C.inkMuted, fontSize: 13 }}>No characters yet.</p>}
              {project.characters.map((ch) => (
                <RefCard
                  key={ch.id}
                  label={ch.name}
                  sublabel={ch.typeTags?.join(', ') || ch.role || ''}
                  body={ch.background || ch.backstory || ch.description || ch.appearance || ''}
                />
              ))}
            </div>
          )}
          {tab === 'scenes' && (
            <div style={{ display: 'grid', gap: 10 }}>
              {project.scenes.length === 0 && <p style={{ color: C.inkMuted, fontSize: 13 }}>No scenes yet.</p>}
              {project.scenes.map((sc) => (
                <RefCard key={sc.id} label={sc.title} body={sc.summary || ''} />
              ))}
            </div>
          )}
          {tab === 'locations' && (
            <div style={{ display: 'grid', gap: 10 }}>
              {project.locations.length === 0 && <p style={{ color: C.inkMuted, fontSize: 13 }}>No locations yet.</p>}
              {project.locations.map((loc) => (
                <RefCard key={loc.id} label={loc.name} body={loc.description || ''} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function RefCard({ label, sublabel, body }: { label: string; sublabel?: string; body: string }) {
  return (
    <div style={{ padding: '12px 14px', borderRadius: 14, border: `1px solid ${C.borderSoft}`, background: 'white' }}>
      <div style={{ fontWeight: 700, fontSize: 13, marginBottom: sublabel ? 2 : 4 }}>{label}</div>
      {sublabel && <div style={{ color: C.coral, fontSize: 11, marginBottom: 4 }}>{sublabel}</div>}
      {body && <div style={{ color: C.inkMuted, fontSize: 12, lineHeight: 1.55 }}>{body}</div>}
    </div>
  );
}

// ─── Toolbar ──────────────────────────────────────────────────────────────────
type FormatCmd = 'bold' | 'italic' | 'underline' | 'h2' | 'h3' | 'quote' | 'ul' | 'ol';

function Toolbar({ onFormat, onOpenRef }: { onFormat: (cmd: FormatCmd) => void; onOpenRef: () => void }) {
  const btn = (label: string, cmd: FormatCmd, title: string) => (
    <button
      key={cmd}
      onMouseDown={(e) => { e.preventDefault(); onFormat(cmd); }}
      title={title}
      style={{
        background: 'none',
        border: 'none',
        padding: '6px 9px',
        borderRadius: 8,
        cursor: 'pointer',
        color: C.ink,
        fontWeight: (cmd === 'bold') ? 800 : 400,
        fontStyle: cmd === 'italic' ? 'italic' : 'normal',
        fontSize: 13,
        lineHeight: 1,
      }}
    >
      {label}
    </button>
  );

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        padding: '8px 10px',
        background: '#faf5f3',
        borderBottom: `1px solid ${C.border}`,
        borderRadius: '14px 14px 0 0',
        overflowX: 'auto',
        flexWrap: 'nowrap',
      }}
    >
      {btn('B', 'bold', 'Bold')}
      {btn('I', 'italic', 'Italic')}
      {btn('U', 'underline', 'Underline')}
      <div style={{ width: 1, height: 18, background: C.border, margin: '0 4px', flexShrink: 0 }} />
      {btn('H2', 'h2', 'Heading 2')}
      {btn('H3', 'h3', 'Heading 3')}
      <div style={{ width: 1, height: 18, background: C.border, margin: '0 4px', flexShrink: 0 }} />
      {btn('" "', 'quote', 'Blockquote')}
      {btn('• List', 'ul', 'Bulleted list')}
      {btn('1. List', 'ol', 'Numbered list')}
      <div style={{ flex: 1 }} />
      <button
        onMouseDown={(e) => { e.preventDefault(); onOpenRef(); }}
        title="Reference drawer"
        style={{
          background: C.coral,
          border: 'none',
          borderRadius: 8,
          padding: '6px 10px',
          color: 'white',
          fontWeight: 700,
          fontSize: 12,
          cursor: 'pointer',
          whiteSpace: 'nowrap',
          flexShrink: 0,
        }}
      >
        Ref ›
      </button>
    </div>
  );
}

// ─── Main editor page ─────────────────────────────────────────────────────────
export function ChapterEditorPage() {
  const { id, cid } = useParams();
  const { session } = useAuth();
  const { project, reload } = useProject(id);
  const chapter = project && cid ? findChapter(project, cid) : null;

  const editorRef = useRef<HTMLDivElement>(null);
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [title, setTitle] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [autoSaveEnabled] = useState(() => {
    try { return localStorage.getItem('inkbug-autosave') !== 'false'; } catch { return true; }
  });

  useEffect(() => {
    if (!chapter || !editorRef.current) return;
    // Extract clean inner HTML from the Electron data-editor-root wrapper so the
    // contentEditable div never has a nested wrapper as its direct child.
    const raw = chapter.body || chapter.content || '';
    const parsed = parseRichTextValue(raw);
    editorRef.current.innerHTML = parsed.html || '';
    setTitle(chapter.title ?? '');
    setWordCount(countWords(editorRef.current.innerText));
    setDirty(false);
  }, [chapter?.id]);

  const getBody = () => editorRef.current?.innerHTML ?? '';
  const getText = () => editorRef.current?.innerText ?? '';

  const performSave = useCallback(async (showMessage = true) => {
    if (!project || !chapter || !session?.user.id) return;
    setSaving(true);
    try {
      const body = getBody();
      const updatedChapter = { ...chapter, title, body, content: body };
      await saveNormalizedProject(
        {
          ...project,
          lastEditedChapterId: chapter.id,
          chapters: project.chapters.map((c) => (c.id === chapter.id ? updatedChapter : c)),
        },
        session.user.id,
      );
      await reload();
      setDirty(false);
      if (showMessage) setMessage('Chapter saved.');
    } catch (err) {
      if (showMessage) setMessage(err instanceof Error ? err.message : 'Could not save.');
    } finally {
      setSaving(false);
    }
  }, [project, chapter, session, title, reload]);

  const handleInput = useCallback(() => {
    setWordCount(countWords(getText()));
    setDirty(true);
    setMessage('');
    if (autoSaveEnabled) {
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
      autoSaveTimer.current = setTimeout(() => void performSave(false), 3000);
    }
  }, [autoSaveEnabled, performSave]);

  const applyFormat = useCallback((cmd: FormatCmd) => {
    editorRef.current?.focus();
    if (cmd === 'h2' || cmd === 'h3') {
      document.execCommand('formatBlock', false, cmd);
    } else if (cmd === 'quote') {
      document.execCommand('formatBlock', false, 'blockquote');
    } else if (cmd === 'ul') {
      document.execCommand('insertUnorderedList');
    } else if (cmd === 'ol') {
      document.execCommand('insertOrderedList');
    } else {
      document.execCommand(cmd);
    }
    setDirty(true);
  }, []);

  const isPublished = chapter ? project?.publishedChapterIds.includes(chapter.id) : false;

  async function handlePublishToggle() {
    if (!project || !chapter || !session) return;
    setBusy(true);
    setMessage('');
    try {
      if (isPublished) {
        await unpublishChapterWorkflow(project, chapter.id, session);
        setMessage(`"${chapter.title || 'Chapter'}" unpublished.`);
      } else {
        await publishChapterWorkflow(project, chapter.id, session);
        setMessage(`"${chapter.title || 'Chapter'}" published.`);
      }
      await reload();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not update publish state.');
    } finally {
      setBusy(false);
    }
  }

  const fieldStyle = {
    width: '100%',
    border: `1px solid ${C.border}`,
    borderRadius: 10,
    padding: '12px 14px',
    background: C.soft,
    color: C.ink,
    boxSizing: 'border-box' as const,
    outline: 'none',
  };

  return (
    <ProjectGate title={title || chapter?.title || 'Chapter'}>
      {project && <RefDrawer project={project} open={drawerOpen} onClose={() => setDrawerOpen(false)} />}

      {!chapter ? (
        <div style={{ ...cardStyle, padding: 20 }}>Chapter not found.</div>
      ) : (
        <div style={{ display: 'grid', gap: 14 }}>
          {/* Header */}
          <div style={{ ...cardStyle, padding: '16px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div style={{ color: isPublished ? C.coral : C.inkMuted, fontWeight: 700, fontSize: 13 }}>
                {isPublished ? '● Published' : '○ Draft'}
              </div>
              <button
                type="button"
                onClick={() => void handlePublishToggle()}
                disabled={busy}
                style={{
                  border: `1px solid ${C.border}`,
                  borderRadius: 999,
                  background: 'white',
                  color: C.ink,
                  padding: '8px 14px',
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                {busy
                  ? isPublished ? 'Unpublishing…' : 'Publishing…'
                  : isPublished ? 'Unpublish' : 'Publish Chapter'}
              </button>
            </div>

            <input
              value={title}
              onChange={(e) => { setTitle(e.target.value); setDirty(true); }}
              placeholder="Chapter title"
              style={{ ...fieldStyle, fontFamily: 'Lora, serif', fontSize: 20, fontWeight: 700 }}
            />
          </div>

          {/* Editor */}
          <div style={{ ...cardStyle, overflow: 'hidden' }}>
            <Toolbar onFormat={applyFormat} onOpenRef={() => setDrawerOpen(true)} />

            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              onInput={handleInput}
              style={{
                minHeight: 380,
                padding: '18px 20px',
                outline: 'none',
                fontSize: 16,
                lineHeight: 1.8,
                color: C.ink,
                fontFamily: 'Georgia, serif',
                overflowY: 'auto',
              }}
              data-placeholder="Write your chapter here…"
            />

            <div
              style={{
                padding: '10px 20px 14px',
                borderTop: `1px solid ${C.borderSoft}`,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <span style={{ color: C.inkMuted, fontSize: 12, flex: 1 }}>
                {wordCount.toLocaleString()} words
                {autoSaveEnabled && dirty ? ' · unsaved' : ''}
                {autoSaveEnabled && !dirty && saving ? ' · saving…' : ''}
              </span>
              <button
                type="button"
                onClick={() => void performSave(true)}
                disabled={saving || !dirty}
                style={{
                  border: 0,
                  borderRadius: 10,
                  padding: '10px 18px',
                  background: dirty ? C.ink : C.borderSoft,
                  color: dirty ? 'white' : C.inkMuted,
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: dirty ? 'pointer' : 'default',
                  transition: 'background 0.18s',
                }}
              >
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>

          {message ? <div style={{ color: C.coral, fontSize: 13, paddingLeft: 4 }}>{message}</div> : null}
        </div>
      )}

      <style>{`
        [contenteditable][data-placeholder]:empty:before {
          content: attr(data-placeholder);
          color: ${C.inkMuted};
          pointer-events: none;
        }
        [contenteditable] h2 { font-size: 1.4em; margin: 0.6em 0 0.3em; font-family: Lora, serif; }
        [contenteditable] h3 { font-size: 1.15em; margin: 0.5em 0 0.25em; font-family: Lora, serif; }
        [contenteditable] blockquote {
          border-left: 3px solid ${C.coral};
          margin: 0.5em 0;
          padding-left: 14px;
          color: ${C.inkSoft};
          font-style: italic;
        }
        [contenteditable] ul, [contenteditable] ol { padding-left: 22px; }
      `}</style>
    </ProjectGate>
  );
}
