import { Injectable, NotFoundException } from "@nestjs/common";
import { createHash } from "crypto";
import PDFDocument from "pdfkit";
import type {
  AIReport,
  Assessment,
  Category,
  Organization,
  ScoreBreakdown,
} from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { getQuickWinActionsForCategoryCode } from "../reporting/quick-win-client-narratives";
import { sanitizeClientReportText } from "../reporting/sanitize-client-report-text";
import { formatPdfDateTimeInlineFr } from "./pdf-datetime.util";
import { buildVigiloPdfFilename } from "./pdf-filename.util";
import { PDF_DEMO_FOOTNOTE, PDF_SECTION } from "./pdf-section-titles";

const CONTENT_WIDTH = 495;
const RISK_LABEL_FR: Record<string, string> = {
  LOW: "Faible",
  MEDIUM: "Modéré",
  HIGH: "Élevé",
  CRITICAL: "Critique",
};

type WeaknessItem = {
  categoryId: string;
  code: string;
  title: string;
  score: number;
};

type PriorityItem = {
  rank: number;
  categoryId: string;
  code: string;
  title: string;
  score: number;
};

type QuickWinItem = {
  categoryId: string;
  code: string;
  title: string;
  score: number;
  message: string;
};

function riskLabel(level: string): string {
  return RISK_LABEL_FR[level] ?? level;
}

function asArray<T>(raw: unknown): T[] {
  return Array.isArray(raw) ? (raw as T[]) : [];
}

/** Allège le texte pour le PDF (pas de rendu Markdown). */
function plainText(s: string): string {
  return sanitizeClientReportText(
    s.replace(/\*\*/g, "").replace(/\r\n/g, "\n").trim(),
  );
}

@Injectable()
export class PdfReportService {
  constructor(private readonly prisma: PrismaService) {}

  private async getOrganizationIdOrThrow(userId: string): Promise<string> {
    const org = await this.prisma.organization.findUnique({
      where: { ownerId: userId },
      select: { id: true },
    });
    if (!org) {
      throw new NotFoundException(
        "Aucune organisation pour ce compte. Créez d’abord une organisation.",
      );
    }
    return org.id;
  }

  /**
   * Génère un PDF (buffer) à partir du score et du rapport IA déjà en base.
   * Enregistre une trace dans `GeneratedReport`.
   */
  async generatePdfBuffer(
    userId: string,
    assessmentId: string,
  ): Promise<{ buffer: Buffer; filename: string }> {
    const orgId = await this.getOrganizationIdOrThrow(userId);

    const assessment = await this.prisma.assessment.findFirst({
      where: { id: assessmentId, organizationId: orgId },
    });
    if (!assessment) {
      throw new NotFoundException("Évaluation introuvable.");
    }

    const [organization, breakdown, aiReport, categories] = await Promise.all([
      this.prisma.organization.findUniqueOrThrow({ where: { id: orgId } }),
      this.prisma.scoreBreakdown.findUnique({ where: { assessmentId } }),
      this.prisma.aIReport.findUnique({ where: { assessmentId } }),
      this.prisma.category.findMany({ orderBy: { order: "asc" } }),
    ]);

    if (!breakdown) {
      throw new NotFoundException(
        "Aucun score calculé pour cette évaluation. Calculez d’abord le score.",
      );
    }
    if (!aiReport) {
      throw new NotFoundException(
        "Aucun rapport IA. Générez d’abord le rapport IA (POST …/ai-report).",
      );
    }

    const generatedAt = new Date();
    const buffer = await this.buildPdf({
      organization,
      assessment,
      breakdown,
      aiReport,
      categories,
      generatedAt,
    });

    const filename = buildVigiloPdfFilename({
      organizationName: organization.name,
      assessmentTitle: assessment.title,
      generatedAt,
    });

    const checksum = createHash("sha256").update(buffer).digest("hex");
    await this.prisma.generatedReport.create({
      data: {
        assessmentId,
        storageKey: `generated-${Date.now()}`,
        mimeType: "application/pdf",
        checksum,
      },
    });

    return { buffer, filename };
  }

  private buildPdf(input: {
    organization: Organization;
    assessment: Assessment;
    breakdown: ScoreBreakdown;
    aiReport: AIReport;
    categories: Category[];
    generatedAt: Date;
  }): Promise<Buffer> {
    const {
      organization,
      assessment,
      breakdown,
      aiReport,
      categories,
      generatedAt,
    } = input;

    const categoryTitle = new Map(categories.map((c) => [c.id, c.title]));
    const categoryCodeById = new Map(categories.map((c) => [c.id, c.code]));

    const weaknesses = asArray<WeaknessItem>(breakdown.topWeaknesses);
    const priorities = asArray<PriorityItem>(breakdown.priorities);
    const quickWins = asArray<QuickWinItem>(breakdown.quickWins);
    const categoryScores = breakdown.categoryScores as Record<
      string,
      { score: number; maxScore?: number }
    >;

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({
        size: "A4",
        margins: { top: 50, bottom: 50, left: 50, right: 50 },
        info: {
          Title: `${PDF_SECTION.documentTitle} — ${organization.name}`,
          Author: "Vigilo",
        },
      });
      const chunks: Buffer[] = [];
      doc.on("data", (c: Buffer) => chunks.push(c));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      doc
        .fontSize(20)
        .font("Helvetica-Bold")
        .text(PDF_SECTION.documentTitle, { align: "center" });
      doc.moveDown(0.5);
      doc
        .fontSize(11)
        .font("Helvetica")
        .text(PDF_SECTION.documentSubtitle, { align: "center" });
      doc.moveDown(1.2);

      doc.fontSize(12).font("Helvetica-Bold").text(PDF_SECTION.context);
      doc.moveDown(0.3);
      doc.fontSize(10).font("Helvetica");
      doc.text(`Nom : ${organization.name}`, { width: CONTENT_WIDTH });
      doc.text(
        `Secteur : ${organization.sector?.trim() || "—"}`,
        { width: CONTENT_WIDTH },
      );
      doc.text(
        `Pays / région : ${organization.country?.trim() || "—"} / ${organization.province?.trim() || "—"}`,
        { width: CONTENT_WIDTH },
      );
      doc.text(
        `Évaluation : ${assessment.title?.trim() || "Sans titre"}`,
        { width: CONTENT_WIDTH },
      );
      doc.text(
        `Date du rapport : ${formatPdfDateTimeInlineFr(generatedAt)}`,
        {
          width: CONTENT_WIDTH,
        },
      );
      doc.moveDown(1);

      doc.fontSize(12).font("Helvetica-Bold").text(PDF_SECTION.scoreOverview);
      doc.moveDown(0.3);
      doc.fontSize(10).font("Helvetica");
      const gs = Math.round(breakdown.globalScore * 10) / 10;
      doc.text(`Score global : ${gs} / 100`, { width: CONTENT_WIDTH });
      doc.text(
        `Niveau de risque : ${riskLabel(breakdown.riskLevel)}`,
        { width: CONTENT_WIDTH },
      );
      doc.moveDown(1);

      doc.fontSize(12).font("Helvetica-Bold").text(PDF_SECTION.executiveSummary);
      doc.moveDown(0.3);
      doc.fontSize(10).font("Helvetica");
      doc.text(plainText(aiReport.executiveSummary), {
        width: CONTENT_WIDTH,
        align: "left",
      });
      doc.moveDown(1);

      doc.addPage();
      doc.fontSize(12).font("Helvetica-Bold").text(PDF_SECTION.scoresByTheme);
      doc.moveDown(0.4);
      doc.fontSize(10).font("Helvetica");
      const entries = Object.entries(categoryScores ?? {});
      if (entries.length === 0) {
        doc.text("—", { width: CONTENT_WIDTH });
      } else {
        for (const [cid, row] of entries) {
          const label = categoryTitle.get(cid) ?? "Thématique";
          const sc = Math.round(row.score * 10) / 10;
          doc.text(`• ${label} : ${sc} / 100`, { width: CONTENT_WIDTH });
          doc.moveDown(0.2);
        }
      }
      doc.moveDown(0.8);

      doc.fontSize(12).font("Helvetica-Bold").text(PDF_SECTION.mainGaps);
      doc.moveDown(0.3);
      doc.fontSize(10).font("Helvetica");
      if (weaknesses.length === 0) {
        doc.text("—", { width: CONTENT_WIDTH });
      } else {
        weaknesses.forEach((w, i) => {
          doc.text(
            `${i + 1}. ${w.title} — ${Math.round(w.score * 10) / 10}/100`,
            { width: CONTENT_WIDTH },
          );
          doc.moveDown(0.25);
        });
      }
      doc.moveDown(0.6);

      doc.fontSize(12).font("Helvetica-Bold").text(PDF_SECTION.quickWins);
      doc.moveDown(0.3);
      doc.fontSize(10).font("Helvetica");
      if (quickWins.length === 0) {
        doc.text("—", { width: CONTENT_WIDTH });
      } else {
        quickWins.forEach((q, i) => {
          const code = categoryCodeById.get(q.categoryId) ?? "";
          const actions = getQuickWinActionsForCategoryCode(code);
          doc.font("Helvetica-Bold").text(`${i + 1}. ${q.title}`, {
            width: CONTENT_WIDTH,
          });
          doc.font("Helvetica").text(
            `Score sur ce volet : ${Math.round(q.score * 10) / 10}/100 — pistes concrètes :`,
            { width: CONTENT_WIDTH },
          );
          doc.moveDown(0.15);
          actions.forEach((line) => {
            doc.text(`• ${line}`, { width: CONTENT_WIDTH, indent: 12 });
            doc.moveDown(0.12);
          });
          doc.moveDown(0.35);
        });
      }
      doc.moveDown(0.6);

      doc.fontSize(12).font("Helvetica-Bold").text(PDF_SECTION.priorities);
      doc.moveDown(0.3);
      doc.fontSize(10).font("Helvetica");
      if (priorities.length === 0) {
        doc.text("—", { width: CONTENT_WIDTH });
      } else {
        priorities.forEach((p) => {
          doc.text(
            `${p.rank}. ${p.title} — ${Math.round(p.score * 10) / 10}/100`,
            { width: CONTENT_WIDTH },
          );
          doc.moveDown(0.25);
        });
      }

      doc.addPage();
      doc.fontSize(12).font("Helvetica-Bold").text(PDF_SECTION.resultsReading);
      doc.moveDown(0.3);
      doc.fontSize(10).font("Helvetica");
      doc.text(plainText(aiReport.plainExplanation), {
        width: CONTENT_WIDTH,
      });
      doc.moveDown(1);

      doc.fontSize(12).font("Helvetica-Bold").text(PDF_SECTION.plan30);
      doc.moveDown(0.3);
      doc.fontSize(10).font("Helvetica");
      doc.text(plainText(aiReport.actionPlan30), { width: CONTENT_WIDTH });
      doc.moveDown(1);

      doc.fontSize(12).font("Helvetica-Bold").text(PDF_SECTION.plan90);
      doc.moveDown(0.3);
      doc.fontSize(10).font("Helvetica");
      doc.text(plainText(aiReport.actionPlan90), { width: CONTENT_WIDTH });
      doc.moveDown(1);

      const isDemo = aiReport.model === "mock";

      if (aiReport.warnings?.trim() && !isDemo) {
        doc.fontSize(12).font("Helvetica-Bold").text(PDF_SECTION.notes);
        doc.moveDown(0.3);
        doc.fontSize(10).font("Helvetica");
        doc.text(plainText(aiReport.warnings), { width: CONTENT_WIDTH });
        doc.moveDown(1);
      }

      doc.fontSize(10).font("Helvetica-Bold").text(PDF_SECTION.legal);
      doc.moveDown(0.3);
      doc.fontSize(9).font("Helvetica");
      doc.text(
        "Ce document est produit à partir des réponses au questionnaire et des règles de scoring Vigilo. " +
          "Il constitue une aide à la décision et ne remplace pas une analyse de sécurité approfondie, un audit professionnel ou les obligations réglementaires applicables à votre organisation.",
        { width: CONTENT_WIDTH, align: "left" },
      );
      doc.moveDown(0.5);
      doc
        .fontSize(8)
        .fillColor("#666666")
        .text(
          `Document établi le ${formatPdfDateTimeInlineFr(generatedAt)} — Vigilo`,
          { width: CONTENT_WIDTH },
        );
      if (isDemo) {
        doc.moveDown(0.35);
        doc
          .fontSize(7.5)
          .fillColor("#888888")
          .text(PDF_DEMO_FOOTNOTE, { width: CONTENT_WIDTH });
      }

      doc.end();
    });
  }
}
