import { Injectable } from '@angular/core';
import {
  AlignmentType,
  convertInchesToTwip,
  Document,
  HeadingLevel,
  LevelFormat,
  Packer,
  Paragraph,
  TabStopPosition,
  TabStopType,
  TextRun,
} from 'docx';
import { saveAs } from 'file-saver';

import { Profile, Role, SkillCategory, TailoredResume } from '../types';

const FONT = 'Calibri';
const BODY_SIZE = 22; // 11pt (half-points)
const HEADER_SIZE = 24; // 12pt
const NAME_SIZE = 28; // 14pt
const LINE_SPACING = 240; // 1.0 line
const PARA_AFTER = 120; // ~6pt

@Injectable({ providedIn: 'root' })
export class DocxGenerator {
  async download(resume: TailoredResume): Promise<void> {
    const doc = this.build(resume);
    const blob = await Packer.toBlob(doc);
    saveAs(blob, this.fileName(resume));
  }

  private build(resume: TailoredResume): Document {
    const { profile } = resume;
    const children: Paragraph[] = [
      this.nameLine(profile),
      this.contactLine2(profile),
      this.contactLine3(profile),
      this.headlineLine(resume.headline),
      this.sectionHeader('Professional Summary'),
      this.bodyParagraph(resume.summary),
      this.sectionHeader('Core Technical Skills'),
      ...this.skillParagraphs(resume.skills),
      this.sectionHeader('Professional Experience'),
      ...this.roleParagraphs(resume.roles),
      ...(profile.selectedProjects?.length
        ? [
            this.sectionHeader('Selected Projects'),
            ...this.projectParagraphs(profile.selectedProjects),
          ]
        : []),
      ...(profile.education.length
        ? [
            this.sectionHeader('Education & Certifications'),
            ...profile.education.map((e) => this.bodyParagraph(e)),
          ]
        : []),
    ];

    return new Document({
      creator: "Dheeraj's ATS Resume Generator",
      title: `${profile.name} ${resume.jd.targetTitle} ${resume.jd.company}`.trim(),
      styles: {
        default: {
          document: {
            run: { font: FONT, size: BODY_SIZE },
            paragraph: { spacing: { line: LINE_SPACING, after: PARA_AFTER } },
          },
        },
      },
      numbering: {
        config: [
          {
            reference: 'bullets',
            levels: [
              {
                level: 0,
                format: LevelFormat.BULLET,
                text: '\u2022',
                alignment: AlignmentType.LEFT,
                style: { paragraph: { indent: { left: convertInchesToTwip(0.2), hanging: convertInchesToTwip(0.18) } } },
              },
            ],
          },
        ],
      },
      sections: [
        {
          properties: {
            page: {
              margin: {
                top: convertInchesToTwip(0.7),
                bottom: convertInchesToTwip(0.7),
                left: convertInchesToTwip(0.7),
                right: convertInchesToTwip(0.7),
              },
            },
          },
          children,
        },
      ],
    });
  }

  private nameLine(profile: Profile): Paragraph {
    return new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: PARA_AFTER },
      children: [new TextRun({ text: profile.name, bold: true, size: NAME_SIZE, font: FONT })],
    });
  }

  private contactLine2(profile: Profile): Paragraph {
    const text = [profile.contact.location, profile.contact.phone, profile.contact.email]
      .filter(Boolean)
      .join('  |  ');
    return new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 0 },
      children: [new TextRun({ text, size: BODY_SIZE, font: FONT })],
    });
  }

  private contactLine3(profile: Profile): Paragraph {
    return new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: PARA_AFTER },
      children: [new TextRun({ text: profile.contact.links.join('  |  '), size: BODY_SIZE, font: FONT })],
    });
  }

  private headlineLine(headline: [string, string, string]): Paragraph {
    return new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: PARA_AFTER, after: PARA_AFTER },
      children: [
        new TextRun({ text: headline.join('  |  '), bold: true, size: BODY_SIZE, font: FONT }),
      ],
    });
  }

  private sectionHeader(text: string): Paragraph {
    return new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 200, after: 80 },
      children: [new TextRun({ text: text.toUpperCase(), bold: true, size: HEADER_SIZE, font: FONT })],
      border: {
        bottom: { color: '000000', space: 1, style: 'single', size: 6 },
      },
    });
  }

  private bodyParagraph(text: string): Paragraph {
    return new Paragraph({
      spacing: { after: PARA_AFTER },
      children: [new TextRun({ text, size: BODY_SIZE, font: FONT })],
    });
  }

  private skillParagraphs(skills: SkillCategory[]): Paragraph[] {
    return skills.map(
      (cat) =>
        new Paragraph({
          spacing: { after: 60 },
          children: [
            new TextRun({ text: `${cat.name}: `, bold: true, size: BODY_SIZE, font: FONT }),
            new TextRun({ text: cat.items.join(', '), size: BODY_SIZE, font: FONT }),
          ],
        }),
    );
  }

  private roleParagraphs(roles: Role[]): Paragraph[] {
    const out: Paragraph[] = [];
    for (const role of roles) {
      if (!role.bullets.length && !role.title) continue;
      out.push(
        new Paragraph({
          spacing: { before: 120, after: 0 },
          tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
          children: [
            new TextRun({ text: role.title, bold: true, size: BODY_SIZE, font: FONT }),
            new TextRun({ text: '\t', size: BODY_SIZE, font: FONT }),
            new TextRun({ text: role.dates, size: BODY_SIZE, font: FONT }),
          ],
        }),
      );
      out.push(
        new Paragraph({
          spacing: { after: 60 },
          tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
          children: [
            new TextRun({ text: role.company, italics: true, size: BODY_SIZE, font: FONT }),
            new TextRun({ text: '\t', size: BODY_SIZE, font: FONT }),
            new TextRun({ text: role.location, italics: true, size: BODY_SIZE, font: FONT }),
          ],
        }),
      );
      if (role.lead) {
        out.push(
          new Paragraph({
            spacing: { after: 80 },
            children: [new TextRun({ text: role.lead, size: BODY_SIZE, font: FONT })],
          }),
        );
      }
      for (const b of role.bullets) {
        out.push(
          new Paragraph({
            numbering: { reference: 'bullets', level: 0 },
            spacing: { after: 40 },
            children: [new TextRun({ text: b.text, size: BODY_SIZE, font: FONT })],
          }),
        );
      }
      if (role.stack) {
        out.push(
          new Paragraph({
            spacing: { before: 40, after: 80 },
            children: [
              new TextRun({ text: 'Stack: ', bold: true, italics: true, size: BODY_SIZE, font: FONT }),
              new TextRun({ text: role.stack, italics: true, size: BODY_SIZE, font: FONT }),
            ],
          }),
        );
      }
    }
    return out;
  }

  private projectParagraphs(projects: string[]): Paragraph[] {
    return projects.map(
      (p) =>
        new Paragraph({
          numbering: { reference: 'bullets', level: 0 },
          spacing: { after: 60 },
          children: [new TextRun({ text: p, size: BODY_SIZE, font: FONT })],
        }),
    );
  }

  private fileName(resume: TailoredResume): string {
    const title = (resume.jd.targetTitle || 'Resume').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '');
    const company = (resume.jd.company || 'Target').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '');
    return `Dheeraj_Sampath_${title}_${company}.docx`;
  }
}
