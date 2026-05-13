import type { NormalizedProject } from '../types/bookBuddy';

function stripHtml(html: string) {
  return html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
}

function buildPlainText(project: NormalizedProject): string {
  const lines: string[] = [];

  lines.push(project.title.toUpperCase());
  if (project.subtitle) lines.push(project.subtitle);
  if (project.authorName) lines.push(`by ${project.authorName}`);
  lines.push('');
  lines.push('─'.repeat(50));
  lines.push('');

  for (const [i, chapter] of project.chapters.entries()) {
    lines.push(`Chapter ${i + 1}: ${chapter.title || 'Untitled'}`);
    lines.push('');
    const body = chapter.body || chapter.content || '';
    lines.push(stripHtml(body));
    lines.push('');
    lines.push('* * *');
    lines.push('');
  }

  return lines.join('\n');
}

export function exportTxt(project: NormalizedProject) {
  const text = buildPlainText(project);
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${project.title || 'manuscript'}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function buildHtmlDocument(project: NormalizedProject): string {
  const chaptersHtml = project.chapters
    .map(
      (chapter, i) => `
    <div class="chapter">
      <h2>Chapter ${i + 1}: ${chapter.title || 'Untitled'}</h2>
      <div class="chapter-body">${chapter.body || chapter.content || ''}</div>
    </div>`,
    )
    .join('\n<div class="chapter-break">* * *</div>\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>${project.title}</title>
<style>
  @page { margin: 2.5cm; }
  body {
    font-family: Georgia, serif;
    font-size: 12pt;
    line-height: 1.8;
    color: #2f3545;
    max-width: 700px;
    margin: 0 auto;
    padding: 40px 20px;
  }
  .front-matter { text-align: center; margin-bottom: 60px; }
  .front-matter h1 { font-size: 28pt; margin-bottom: 8px; }
  .front-matter .subtitle { font-size: 14pt; color: #525a6d; margin-bottom: 6px; }
  .front-matter .author { font-size: 12pt; color: #7d8496; }
  .chapter { margin-bottom: 60px; page-break-inside: avoid; }
  .chapter h2 { font-size: 16pt; border-bottom: 1px solid #f0cfc3; padding-bottom: 10px; margin-bottom: 20px; }
  .chapter-break { text-align: center; color: #7d8496; margin: 40px 0; }
  blockquote { border-left: 3px solid #ff6a5a; margin: 16px 0; padding-left: 16px; color: #525a6d; font-style: italic; }
  @media print {
    .chapter { page-break-before: always; }
    .chapter:first-of-type { page-break-before: auto; }
  }
</style>
</head>
<body>
  <div class="front-matter">
    <h1>${project.title}</h1>
    ${project.subtitle ? `<div class="subtitle">${project.subtitle}</div>` : ''}
    ${project.authorName ? `<div class="author">by ${project.authorName}</div>` : ''}
  </div>
  ${chaptersHtml}
</body>
</html>`;
}

export function exportPdf(project: NormalizedProject) {
  const html = buildHtmlDocument(project);
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Allow pop-ups to export as PDF.');
    return;
  }
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
  }, 600);
}
