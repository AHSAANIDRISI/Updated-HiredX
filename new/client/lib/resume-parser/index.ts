import { readPdf } from "./read-pdf";
import { groupTextItemsIntoLines } from "./group-text-items-into-lines";
import { groupLinesIntoSections } from "./group-lines-into-sections";
import { extractResumeFromSections } from "./extract-resume-from-sections";
import type { ParsedResumeData, Resume } from "./types";

/**
 * Main resume parser function that orchestrates the 4-step parsing process:
 * 1. Read PDF and extract text items
 * 2. Group text items into lines
 * 3. Group lines into sections
 * 4. Extract resume information from sections
 *
 * @param fileUrl - URL or File object of the PDF to parse
 * @returns Parsed resume data including the final resume object and intermediate data
 */
export const parseResumeFromPdf = async (fileUrl: string): Promise<ParsedResumeData> => {
  try {
    // Step 1: Read PDF and extract text items
    const textItems = await readPdf(fileUrl);
    
    if (textItems.length === 0) {
      throw new Error("No text found in PDF");
    }

    // Step 2: Group text items into lines
    const lines = groupTextItemsIntoLines(textItems);
    
    if (lines.length === 0) {
      throw new Error("No lines could be formed from text items");
    }

    // Step 3: Group lines into sections
    const sections = groupLinesIntoSections(lines);

    // Step 4: Extract resume information from sections
    const resume = extractResumeFromSections(sections);

    return {
      resume,
      textItems,
      lines,
      sections,
    };
  } catch (error) {
    console.error("Error parsing resume from PDF:", error);
    throw error;
  }
};

/**
 * Parse resume from a File object (for file uploads)
 */
export const parseResumeFromFile = async (file: File): Promise<ParsedResumeData> => {
  const fileUrl = URL.createObjectURL(file);
  try {
    const result = await parseResumeFromPdf(fileUrl);
    return result;
  } finally {
    // Clean up the object URL to prevent memory leaks
    URL.revokeObjectURL(fileUrl);
  }
};

/**
 * Validate if a file is a valid PDF
 */
export const isValidPdfFile = (file: File): boolean => {
  return file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
};

/**
 * Get file size in a human-readable format
 */
export const getFileSizeString = (file: File): string => {
  const sizeInMB = file.size / (1024 * 1024);
  if (sizeInMB < 1) {
    return `${Math.round(file.size / 1024)} KB`;
  }
  return `${sizeInMB.toFixed(1)} MB`;
};

/**
 * Check if file size is within acceptable limits (e.g., 10MB)
 */
export const isFileSizeAcceptable = (file: File, maxSizeMB: number = 10): boolean => {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  return file.size <= maxSizeBytes;
};

// Re-export types for convenience
export type { Resume, ParsedResumeData, ResumeProfile, ResumeWorkExperience, ResumeEducation, ResumeProject, ResumeSkills, ResumeCustom } from "./types";

// Re-export utility functions
export { getResumeSummary } from "./extract-resume-from-sections";
export { getTextFromLine, isLineEmpty } from "./group-text-items-into-lines";
export { getTextFromSection, isSectionEmpty } from "./group-lines-into-sections";