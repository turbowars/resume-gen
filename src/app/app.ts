import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { DocxGenerator } from './services/docx-generator';
import { LlmVerifier } from './services/llm-verifier';
import { ResumeBuilder } from './services/resume-builder';
import { JDContext, TailoredResume, VerificationReport } from './types';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly builder = inject(ResumeBuilder);
  private readonly docx = inject(DocxGenerator);
  private readonly llm = inject(LlmVerifier);

  protected readonly targetTitle = signal('');
  protected readonly company = signal('');
  protected readonly jdText = signal('');
  protected readonly status = signal<string>('');
  protected readonly generating = signal(false);
  protected readonly resume = signal<TailoredResume | null>(null);

  protected readonly apiKeyConfigured = signal(this.llm.isConfigured());
  protected readonly model = signal(this.llm.getModel());
  protected readonly verifying = signal(false);
  protected readonly report = signal<VerificationReport | null>(null);
  protected readonly verifyError = signal<string>('');
  protected readonly settingsOpen = signal(false);

  protected readonly priorityRows = computed(() => {
    const r = this.resume();
    if (!r) return [];
    return r.keywords.priorities.map((p, i) => ({
      label: `JD priority ${i + 1}`,
      text: p,
      coveredBy: this.findCoveringBullet(r, p),
    }));
  });

  protected preview(): void {
    const jd = this.jdContext();
    if (!jd.targetTitle) {
      this.status.set('Add the target title from the JD.');
      return;
    }
    this.resume.set(this.builder.build(jd));
    this.status.set('');
  }

  protected async generate(): Promise<void> {
    const jd = this.jdContext();
    if (!jd.targetTitle) {
      this.status.set('Add the target title from the JD.');
      return;
    }
    this.generating.set(true);
    this.status.set('');
    try {
      const built = this.builder.build(jd);
      this.resume.set(built);
      await this.docx.download(built);
      this.status.set('Downloaded. Check parsed-resume preview in the ATS before submitting.');
    } catch (err) {
      console.error(err);
      this.status.set('Something went wrong generating the docx.');
    } finally {
      this.generating.set(false);
    }
  }

  protected loadSample(kind: 'ic' | 'em'): void {
    if (kind === 'ic') {
      this.targetTitle.set('Staff Product Engineer');
      this.company.set('Vercel');
      this.jdText.set(
        [
          'About the role',
          'We are hiring a Staff Product Engineer to own high-leverage consumer surfaces.',
          '',
          "What you'll do",
          '- Lead technical direction for consumer funnels; partner with Product and Design on end-to-end delivery.',
          '- Ship Next.js 14 migrations and Core Web Vitals improvements across 5 teams.',
          '- Drive AI-assisted developer workflows using Anthropic Claude, MCP, and RAG.',
          '',
          'Qualifications',
          '- 8+ years shipping production software in TypeScript and React.',
          '- Experience with GraphQL, Module Federation, and design systems.',
          '- Comfortable leading RFCs and mentoring staff engineers.',
        ].join('\n'),
      );
    } else {
      this.targetTitle.set('Frontend Engineering Manager');
      this.company.set('Linear');
      this.jdText.set(
        [
          'About the role',
          'Lead a frontend platform team shipping design systems and developer tooling.',
          '',
          "What you'll do",
          '- Manage and grow a team of 6 frontend engineers.',
          '- Partner with Product, Design, and Security on quarterly roadmap.',
          '- Drive hiring, leveling, and performance for the team.',
          '',
          'Qualifications',
          '- 3+ years managing engineers; 10+ years in frontend.',
          '- Experience with React, Next.js, Module Federation, design systems.',
          '- Comfortable with incident command and on-call culture.',
        ].join('\n'),
      );
    }
    this.preview();
  }

  protected clear(): void {
    this.targetTitle.set('');
    this.company.set('');
    this.jdText.set('');
    this.resume.set(null);
    this.report.set(null);
    this.status.set('');
    this.verifyError.set('');
  }

  protected saveModel(value: string): void {
    this.model.set(value);
    this.llm.setModel(value);
  }

  protected toggleSettings(): void {
    this.settingsOpen.update((v) => !v);
  }

  protected async verify(): Promise<void> {
    const r = this.resume();
    if (!r) {
      this.verifyError.set('Preview or generate a resume first.');
      return;
    }
    if (!this.apiKeyConfigured()) {
      this.verifyError.set(
        'ANTHROPIC_API_KEY missing from .env. Add it and restart the dev server.',
      );
      this.settingsOpen.set(true);
      return;
    }
    this.verifying.set(true);
    this.verifyError.set('');
    try {
      const report = await this.llm.verify(r);
      this.report.set(report);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Verification failed.';
      this.verifyError.set(msg);
      this.report.set(null);
    } finally {
      this.verifying.set(false);
    }
  }

  private jdContext(): JDContext {
    return {
      targetTitle: this.targetTitle().trim(),
      company: this.company().trim(),
      rawText: this.jdText(),
    };
  }

  private findCoveringBullet(resume: TailoredResume, priority: string): string {
    const keywords = priority
      .toLowerCase()
      .split(/[^a-z0-9+#]+/)
      .filter((w) => w.length > 3);
    for (const role of resume.roles) {
      for (const b of role.bullets) {
        const text = b.text.toLowerCase();
        const hits = keywords.filter((k) => text.includes(k)).length;
        if (hits >= 2) return `${role.company}: ${b.text.slice(0, 90)}...`;
      }
    }
    return 'No bullet directly maps; revisit manually.';
  }
}
