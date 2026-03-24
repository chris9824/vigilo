/**
 * Enums alignés sur `packages/database/prisma/schema.prisma`.
 * Le client Prisma génère les mêmes valeurs ; ce module évite d’importer
 * `@prisma/client` côté frontend.
 */

export enum RiskLevel {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL",
}

export enum AssessmentStatus {
  DRAFT = "DRAFT",
  IN_PROGRESS = "IN_PROGRESS",
  COMPLETED = "COMPLETED",
}

export enum QuestionType {
  BOOLEAN = "BOOLEAN",
  SINGLE_CHOICE = "SINGLE_CHOICE",
  MULTI_CHOICE = "MULTI_CHOICE",
  SCALE = "SCALE",
}

export enum OrganizationSize {
  MICRO = "MICRO",
  SMALL = "SMALL",
  MEDIUM = "MEDIUM",
  LARGE = "LARGE",
  ENTERPRISE = "ENTERPRISE",
}
