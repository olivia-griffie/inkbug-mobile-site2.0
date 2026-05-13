import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ProjectGate } from '../components/ProjectGate';
import { useProject } from '../hooks/useProject';
import { publishChapterWorkflow, saveNormalizedProject, syncProjectVisibility, unpublishChapterWorkflow } from '../lib/community';
import { cardStyle } from '../lib/ui';
import { useAuth } from '../state/AuthContext';
import { C } from '../styles/tokens';

export function SharingPage() {
  const { id } = useParams();
  const { session } = useAuth();
  const { project, reload } = useProject(id);

  const [visibilityBusy, setVisibilityBusy] = useState(false);
  const [chapterBusy, setChapterBusy] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  if (!project) return null;

  const publishedIds = new Set(project.publishedChapterIds);
  const publishedCount = publishedIds.size;

  async function handleVisibilityToggle() {
    if (!project || !session) return;
    setVisibilityBusy(true);
    setMessage('');
    try {
      const next = !project.isPublic;
      await syncProjectVisibility(project, session, next);
      await reload();
      setMessage(next ? 'Project is now public.' : 'Project is now private.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not update visibility.');
    } finally {
      setVisibilityBusy(false);
    }
  }

  async function handleChapterToggle(chapterId: string) {
    if (!project || !session) return;
    setChapterBusy(chapterId);
    setMessage('');
    try {
      const isPublished = publishedIds.has(chapterId);
      if (isPublished) {
        await unpublishChapterWorkflow(project, chapterId, session);
      } else {
        await publishChapterWorkflow(project, chapterId, session);
      }
      await reload();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not update chapter.');
    } finally {
      setChapterBusy(null);
    }
  }

  async function handlePublishAll() {
    if (!project || !session) return;
    setMessage('');
    try {
      let currentProject = project;
      for (const chapter of project.chapters) {
        if (!publishedIds.has(chapter.id)) {
          setChapterBusy(chapter.id);
          const result = await publishChapterWorkflow(currentProject, chapter.id, session);
          currentProject = result;
        }
      }
      await reload();
      setMessage('All chapters published.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Publish failed.');
    } finally {
      setChapterBusy(null);
    }
  }

  async function handleUnpublishAll() {
    if (!project || !session) return;
    setMessage('');
    try {
      let currentProject = project;
      for (const chapter of project.chapters) {
        if (publishedIds.has(chapter.id)) {
          setChapterBusy(chapter.id);
          const result = await unpublishChapterWorkflow(currentProject, chapter.id, session);
          currentProject = result;
        }
      }
      // Ensure project is saved even if no chapters were published
      await saveNormalizedProject({ ...currentProject, publishedChapterIds: [] }, session.user.id);
      await reload();
      setMessage('All chapters unpublished.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not unpublish.');
    } finally {
      setChapterBusy(null);
    }
  }

  const rowBtnStyle = (active: boolean) => ({
    border: `1px solid ${active ? C.coral : C.border}`,
    borderRadius: 999,
    background: active ? C.coral : 'white',
    color: active ? 'white' : C.inkSoft,
    padding: '7px 14px',
    fontWeight: 700,
    fontSize: 12,
    cursor: 'pointer',
    whiteSpace: 'nowrap' as const,
  });

  return (
    <ProjectGate title="Sharing">
      <div style={{ display: 'grid', gap: 16 }}>

        {/* Visibility card */}
        <div style={{ ...cardStyle, padding: '20px 22px' }}>
          <h2 style={{ margin: '0 0 6px', fontFamily: 'Lora, serif', fontSize: 20 }}>
            Project Visibility
          </h2>
          <p style={{ margin: '0 0 18px', color: C.inkMuted, lineHeight: 1.55, fontSize: 14 }}>
            When set to Public, readers can discover your project in the community feed.
            Only chapters you explicitly publish will be readable.
          </p>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 18px',
              borderRadius: 16,
              background: project.isPublic ? 'rgba(255,106,90,0.08)' : 'rgba(125,132,150,0.07)',
              border: `1px solid ${project.isPublic ? C.border : C.borderSoft}`,
            }}
          >
            <div>
              <div style={{ fontWeight: 700 }}>{project.isPublic ? '🌐 Public' : '🔒 Private'}</div>
              <div style={{ color: C.inkMuted, fontSize: 12, marginTop: 2 }}>
                {project.isPublic
                  ? `${publishedCount} chapter${publishedCount !== 1 ? 's' : ''} published`
                  : 'Only you can see this project'}
              </div>
            </div>
            <button
              onClick={() => void handleVisibilityToggle()}
              disabled={visibilityBusy}
              style={{
                border: 0,
                borderRadius: 10,
                padding: '10px 16px',
                background: project.isPublic
                  ? `linear-gradient(135deg, ${C.inkSoft} 0%, ${C.ink} 100%)`
                  : `linear-gradient(135deg, ${C.coral} 0%, ${C.orange} 100%)`,
                color: 'white',
                fontWeight: 700,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              {visibilityBusy
                ? 'Updating…'
                : project.isPublic ? 'Make Private' : 'Make Public'}
            </button>
          </div>
        </div>

        {/* Chapters card */}
        <div style={{ ...cardStyle, padding: '20px 22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
            <h2 style={{ margin: 0, fontFamily: 'Lora, serif', fontSize: 20 }}>Chapters</h2>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => void handlePublishAll()}
                disabled={!!chapterBusy}
                style={rowBtnStyle(false)}
              >
                Publish all
              </button>
              <button
                onClick={() => void handleUnpublishAll()}
                disabled={!!chapterBusy}
                style={rowBtnStyle(false)}
              >
                Unpublish all
              </button>
            </div>
          </div>

          {project.chapters.length === 0 && (
            <p style={{ color: C.inkMuted, fontSize: 14 }}>No chapters yet. Add chapters from the Chapters tab.</p>
          )}

          <div style={{ display: 'grid', gap: 10 }}>
            {project.chapters.map((chapter, i) => {
              const pub = publishedIds.has(chapter.id);
              const isBusy = chapterBusy === chapter.id;
              const wordCount = chapter.body
                ? chapter.body.replace(/<[^>]+>/g, '').trim().split(/\s+/).filter(Boolean).length
                : 0;

              return (
                <div
                  key={chapter.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '14px 16px',
                    borderRadius: 16,
                    border: `1px solid ${pub ? C.border : C.borderSoft}`,
                    background: pub ? 'rgba(255,106,90,0.05)' : 'rgba(255,255,255,0.9)',
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {chapter.title || `Chapter ${i + 1}`}
                    </div>
                    <div style={{ color: C.inkMuted, fontSize: 12, marginTop: 2 }}>
                      {wordCount.toLocaleString()} words · {pub ? 'Published' : 'Draft'}
                    </div>
                  </div>
                  <button
                    onClick={() => void handleChapterToggle(chapter.id)}
                    disabled={isBusy}
                    style={rowBtnStyle(pub)}
                  >
                    {isBusy ? '…' : pub ? 'Unpublish' : 'Publish'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Stats */}
        {project.isPublic && (
          <div
            style={{
              ...cardStyle,
              padding: '16px 22px',
              display: 'flex',
              gap: 12,
            }}
          >
            <StatPill label="Chapters published" value={publishedCount} />
            <StatPill label="Total chapters" value={project.chapters.length} />
          </div>
        )}

        {message && <div style={{ color: C.coral, fontSize: 13, paddingLeft: 4 }}>{message}</div>}
      </div>
    </ProjectGate>
  );
}

function StatPill({ label, value }: { label: string; value: number }) {
  return (
    <div style={{ flex: 1, textAlign: 'center', padding: '10px 8px' }}>
      <div style={{ fontWeight: 700, fontSize: 22, fontFamily: 'Lora, serif' }}>{value}</div>
      <div style={{ color: C.inkMuted, fontSize: 12, marginTop: 4 }}>{label}</div>
    </div>
  );
}
