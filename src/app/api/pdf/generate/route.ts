import { NextResponse } from "next/server";
import {
  generateResumePdfBytes,
  generateCoverLetterPdfBytes,
} from "@/lib/pdf-generator";
import { sanitizeFilename } from "@/lib/utils";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { AnalyticsModel } from "@/models";
import { ResumeData, CoverLetterData } from "@/types/resume";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const kind = body?.kind === "cover-letter" ? "cover-letter" : "resume";

    let bytes: Uint8Array;
    let filename: string;

    if (kind === "cover-letter") {
      const letter = body.data as CoverLetterData;
      if (!letter || typeof letter !== "object") {
        return NextResponse.json({ error: "Invalid cover letter payload." }, { status: 400 });
      }
      bytes = await generateCoverLetterPdfBytes(letter);
      filename = `${sanitizeFilename(letter.applicantName || "Applicant")}_CoverLetter.pdf`;
    } else {
      const resume = body.data as ResumeData;
      if (!resume || typeof resume !== "object") {
        return NextResponse.json({ error: "Invalid resume payload." }, { status: 400 });
      }
      bytes = await generateResumePdfBytes(resume);
      const suffix = resume.documentType === "detailed-cv" ? "CV" : "Resume";
      filename = `${sanitizeFilename(resume.personal?.fullName || "Simant_Builder")}_${suffix}.pdf`;
    }

    if (isDatabaseConfigured()) {
      connectDB()
        .then(() =>
          AnalyticsModel.create({
            event: "pdf_downloaded",
            path: kind === "cover-letter" ? "/cover-letter" : "/resume-builder/editor",
          })
        )
        .catch(() => {});
    }

    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("PDF generation error:", err);
    return NextResponse.json(
      { error: "Unable to generate PDF file. Try the Print / Save as PDF option." },
      { status: 500 }
    );
  }
}
