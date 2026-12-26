import { PDFDocument, StandardFonts, rgb, PDFFont, PDFPage } from "pdf-lib";
import { ResumeData, CoverLetterData } from "@/types/resume";

const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;

function hexToRgb(hex: string) {
  const clean = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    return rgb(0.49, 0.23, 0.93);
  }
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return rgb(r, g, b);
}

// Strip non-WinAnsi characters safely for standard PDF fonts so pdf-lib never throws
function sanitizePdfText(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2022/g, "-")
    .replace(/[^\x20-\x7E\xA0-\xFF\n]/g, "");
}

function wrapText(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number
): string[] {
  const safe = sanitizePdfText(text);
  const paragraphs = safe.split("\n");
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (para.trim() === "") {
      lines.push("");
      continue;
    }
    const words = para.split(/\s+/);
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }

  return lines;
}

export async function generateResumePdfBytes(resume: ResumeData): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const margin = resume.design.pageMargin === "narrow" ? 36 : resume.design.pageMargin === "wide" ? 56 : 44;
  const contentWidth = A4_WIDTH - margin * 2;
  const accent = hexToRgb(resume.design.accentColor || "#7C3AED");
  const ink = rgb(0.06, 0.09, 0.16);
  const muted = rgb(0.39, 0.45, 0.55);
  const border = rgb(0.88, 0.91, 0.94);

  const baseSize = resume.design.fontSize === "compact" ? 9 : resume.design.fontSize === "comfortable" ? 10.5 : 9.8;
  const lineGap = resume.design.lineSpacing === "tight" ? 1.25 : resume.design.lineSpacing === "relaxed" ? 1.55 : 1.38;

  let page: PDFPage = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
  let y = A4_HEIGHT - margin;

  const ensureSpace = (needed: number) => {
    if (y - needed < margin) {
      page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
      y = A4_HEIGHT - margin;
    }
  };

  const drawTextLines = (
    text: string,
    opts: { font?: PDFFont; size?: number; color?: ReturnType<typeof rgb>; indent?: number; after?: number } = {}
  ) => {
    const f = opts.font ?? fontRegular;
    const sz = opts.size ?? baseSize;
    const col = opts.color ?? ink;
    const indent = opts.indent ?? 0;
    const lines = wrapText(text, f, sz, contentWidth - indent);
    const step = sz * lineGap;
    for (const line of lines) {
      ensureSpace(step);
      if (line) {
        page.drawText(line, { x: margin + indent, y, size: sz, font: f, color: col });
      }
      y -= step;
    }
    if (opts.after) y -= opts.after;
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(32);
    y -= 10;
    page.drawText(sanitizePdfText(title.toUpperCase()), {
      x: margin,
      y,
      size: 9.5,
      font: fontBold,
      color: accent,
    });
    y -= 5;
    page.drawLine({
      start: { x: margin, y },
      end: { x: A4_WIDTH - margin, y },
      thickness: 0.9,
      color: border,
    });
    y -= 13;
  };

  // Header
  const fullName = resume.personal.fullName || "Your Name";
  page.drawText(sanitizePdfText(fullName), {
    x: margin,
    y,
    size: 21,
    font: fontBold,
    color: ink,
  });
  y -= 20;

  if (resume.personal.professionalTitle) {
    page.drawText(sanitizePdfText(resume.personal.professionalTitle), {
      x: margin,
      y,
      size: 11.5,
      font: fontBold,
      color: accent,
    });
    y -= 15;
  }

  const contacts = [
    resume.personal.email,
    resume.personal.phone,
    [resume.personal.city, resume.personal.country].filter(Boolean).join(", "),
    resume.personal.linkedin,
    resume.personal.github,
    resume.personal.portfolio,
  ].filter(Boolean);

  if (contacts.length > 0) {
    drawTextLines(contacts.join("  |  "), { size: 8.6, color: muted, after: 4 });
  }

  page.drawLine({
    start: { x: margin, y },
    end: { x: A4_WIDTH - margin, y },
    thickness: 1.4,
    color: accent,
  });
  y -= 10;

  const hidden = new Set(resume.design.hiddenSections || []);

  for (const section of resume.design.sectionOrder) {
    if (hidden.has(section)) continue;

    if (section === "summary" && resume.summary.trim()) {
      drawSectionHeading("Professional Summary");
      drawTextLines(resume.summary, { color: ink, after: 4 });
    }

    if (section === "experience" && !resume.noExperience && resume.experience.length > 0) {
      drawSectionHeading("Work Experience");
      for (const exp of resume.experience) {
        ensureSpace(44);
        const heading = [exp.jobTitle, exp.companyName].filter(Boolean).join(" — ");
        page.drawText(sanitizePdfText(heading || "Role"), {
          x: margin,
          y,
          size: baseSize + 0.5,
          font: fontBold,
          color: ink,
        });
        const dates = [
          exp.startDate,
          exp.currentlyWorking ? "Present" : exp.endDate,
        ]
          .filter(Boolean)
          .join(" - ");
        if (dates) {
          const dw = fontRegular.widthOfTextAtSize(sanitizePdfText(dates), 8.5);
          page.drawText(sanitizePdfText(dates), {
            x: A4_WIDTH - margin - dw,
            y,
            size: 8.5,
            font: fontRegular,
            color: muted,
          });
        }
        y -= 13;
        const meta = [exp.employmentType, exp.location].filter(Boolean).join(" | ");
        if (meta) {
          drawTextLines(meta, { size: 8.5, color: muted });
        }
        if (exp.responsibilities) {
          for (const bullet of exp.responsibilities.split("\n").filter((l) => l.trim())) {
            drawTextLines(`- ${bullet.replace(/^[-•*]\s*/, "")}`, { indent: 6 });
          }
        }
        if (exp.achievements) {
          for (const bullet of exp.achievements.split("\n").filter((l) => l.trim())) {
            drawTextLines(`- ${bullet.replace(/^[-•*]\s*/, "")}`, { indent: 6 });
          }
        }
        y -= 5;
      }
    }

    if (section === "education" && resume.education.length > 0) {
      drawSectionHeading("Education");
      for (const edu of resume.education) {
        ensureSpace(36);
        const title = [edu.degree, edu.fieldOfStudy].filter(Boolean).join(" in ");
        page.drawText(sanitizePdfText(title || edu.institution || "Education"), {
          x: margin,
          y,
          size: baseSize + 0.5,
          font: fontBold,
          color: ink,
        });
        const dates = [edu.startDate, edu.currentlyStudying ? "Present" : edu.endDate]
          .filter(Boolean)
          .join(" - ");
        if (dates) {
          const dw = fontRegular.widthOfTextAtSize(sanitizePdfText(dates), 8.5);
          page.drawText(sanitizePdfText(dates), {
            x: A4_WIDTH - margin - dw,
            y,
            size: 8.5,
            font: fontRegular,
            color: muted,
          });
        }
        y -= 13;
        const inst = [edu.institution, edu.grade ? `GPA/Grade: ${edu.grade}` : ""]
          .filter(Boolean)
          .join("  |  ");
        if (inst) drawTextLines(inst, { size: 9, color: muted });
        if (edu.achievements) drawTextLines(edu.achievements, { indent: 6 });
        y -= 4;
      }
    }

    if (section === "skills") {
      const skillRows = [
        ["Technical Skills", resume.skills.technical.join(", ")],
        ["Professional Skills", resume.skills.professional.join(", ")],
        ["Tools & Software", resume.skills.tools.join(", ")],
        ["Soft Skills", resume.skills.soft.join(", ")],
        [
          "Languages",
          resume.skills.languages
            .filter((l) => l.name)
            .map((l) => `${l.name} (${l.proficiency})`)
            .join(", "),
        ],
      ].filter(([, val]) => val.trim().length > 0);

      if (skillRows.length > 0) {
        drawSectionHeading("Skills & Languages");
        for (const [label, value] of skillRows) {
          drawTextLines(`${label}: ${value}`, { after: 2 });
        }
      }
    }

    if (section === "projects" && resume.projects.length > 0) {
      drawSectionHeading("Projects");
      for (const proj of resume.projects) {
        ensureSpace(34);
        page.drawText(
          sanitizePdfText([proj.title, proj.role].filter(Boolean).join(" — ")),
          {
            x: margin,
            y,
            size: baseSize + 0.5,
            font: fontBold,
            color: ink,
          }
        );
        y -= 13;
        if (proj.link) drawTextLines(proj.link, { size: 8.5, color: accent });
        if (proj.description) drawTextLines(proj.description, { indent: 4 });
        if (proj.highlights) drawTextLines(proj.highlights, { indent: 4, color: muted });
        y -= 4;
      }
    }

    if (section === "certifications") {
      const certs = resume.additional.filter((a) => a.kind === "certification" || a.kind === "training");
      if (certs.length > 0) {
        drawSectionHeading("Certifications & Training");
        for (const item of certs) {
          drawTextLines(
            `${item.title}${item.subtitle ? ` — ${item.subtitle}` : ""}${item.date ? ` (${item.date})` : ""}`,
            { font: fontBold }
          );
          if (item.description) drawTextLines(item.description, { indent: 6, color: muted });
        }
      }
    }

    if (section === "additional") {
      const extras = resume.additional.filter((a) => a.kind !== "certification" && a.kind !== "training");
      if (extras.length > 0) {
        drawSectionHeading("Additional Information");
        for (const item of extras) {
          drawTextLines(
            `${item.title}${item.subtitle ? ` — ${item.subtitle}` : ""}${item.date ? ` (${item.date})` : ""}`,
            { font: fontBold }
          );
          if (item.description) drawTextLines(item.description, { indent: 6, color: muted });
        }
      }
    }
  }

  return pdfDoc.save();
}

export async function generateCoverLetterPdfBytes(letter: CoverLetterData): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const accent = hexToRgb(letter.accentColor || "#7C3AED");
  const ink = rgb(0.06, 0.09, 0.16);
  const muted = rgb(0.39, 0.45, 0.55);

  const margin = 52;
  const contentWidth = A4_WIDTH - margin * 2;
  let page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
  let y = A4_HEIGHT - margin;

  page.drawText(sanitizePdfText(letter.applicantName || "Applicant"), {
    x: margin,
    y,
    size: 20,
    font: fontBold,
    color: ink,
  });
  y -= 18;

  const meta = [letter.applicantEmail, letter.applicantPhone, letter.applicantLocation]
    .filter(Boolean)
    .join("  |  ");
  if (meta) {
    page.drawText(sanitizePdfText(meta), { x: margin, y, size: 9, font: fontRegular, color: muted });
    y -= 14;
  }

  page.drawLine({
    start: { x: margin, y },
    end: { x: A4_WIDTH - margin, y },
    thickness: 1.5,
    color: accent,
  });
  y -= 28;

  const targetLine = `Application for ${letter.targetPosition || "Position"} — ${letter.targetCompany || "Company"}`;
  page.drawText(sanitizePdfText(targetLine), {
    x: margin,
    y,
    size: 11,
    font: fontBold,
    color: accent,
  });
  y -= 24;

  const lines = wrapText(letter.content, fontRegular, 10.5, contentWidth);
  for (const line of lines) {
    if (y < margin + 20) {
      page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
      y = A4_HEIGHT - margin;
    }
    if (line) {
      page.drawText(line, { x: margin, y, size: 10.5, font: fontRegular, color: ink });
    }
    y -= 16;
  }

  return pdfDoc.save();
}
