import type { Lines, ResumeWorkExperience, FeatureSet } from "../types";
import {
  computeFeatureScores,
  getTextWithHighestFeatureScore,
  getTextsWithPositiveScores,
} from "./lib/feature-scoring-system";
import {
  matchDate,
  hasBulletPoint,
  has2OrMoreWords,
  hasNumbers,
  isAllUpperCase,
  startsWithCapital,
  isAtLeftMargin,
} from "./lib/common-features";
import { getTextFromLine } from "../group-text-items-into-lines";

/**
 * Extract work experience information from work experience lines
 */

// Feature sets for company name extraction
const COMPANY_FEATURE_SETS: FeatureSet[] = [
  [has2OrMoreWords, 1],
  [startsWithCapital, 1],
  [isAtLeftMargin, 2],
  [(item) => !hasNumbers(item), 1],
  [(item) => !hasBulletPoint(item), 2],
  [(item) => item.height > 11, 1], // Company names often have larger font
  [(item) => isAllUpperCase(item), 1],
];

// Feature sets for job title extraction
const JOB_TITLE_FEATURE_SETS: FeatureSet[] = [
  [has2OrMoreWords, 1],
  [startsWithCapital, 1],
  [(item) => !hasNumbers(item), 1],
  [(item) => !hasBulletPoint(item), 2],
  [(item) => item.text.toLowerCase().includes("engineer"), 2],
  [(item) => item.text.toLowerCase().includes("developer"), 2],
  [(item) => item.text.toLowerCase().includes("manager"), 2],
  [(item) => item.text.toLowerCase().includes("analyst"), 1],
  [(item) => item.text.toLowerCase().includes("specialist"), 1],
  [(item) => item.text.toLowerCase().includes("coordinator"), 1],
];

// Feature sets for date extraction
const DATE_FEATURE_SETS: FeatureSet[] = [
  [matchDate, 4, true],
  [(item) => hasNumbers(item), 1],
  [(item) => item.text.includes("-") || item.text.includes("–"), 2],
  [(item) => item.text.toLowerCase().includes("present"), 2],
];

// Feature sets for description extraction
const DESCRIPTION_FEATURE_SETS: FeatureSet[] = [
  [hasBulletPoint, 3],
  [(item) => item.text.length > 20, 2],
  [(item) => item.text.includes("."), 1],
  [(item) => !matchDate(item), 1],
];

/**
 * Parse a single work experience entry from a group of lines
 */
const parseWorkExperienceEntry = (lines: Lines): ResumeWorkExperience => {
  const textItems = lines.flat();

  // Extract company name
  const companyScores = computeFeatureScores(textItems, COMPANY_FEATURE_SETS);
  const company = getTextWithHighestFeatureScore(companyScores, false);

  // Extract job title
  const jobTitleScores = computeFeatureScores(textItems, JOB_TITLE_FEATURE_SETS);
  const jobTitle = getTextWithHighestFeatureScore(jobTitleScores, false);

  // Extract date
  const dateScores = computeFeatureScores(textItems, DATE_FEATURE_SETS);
  const date = getTextWithHighestFeatureScore(dateScores, false);

  // Extract descriptions (bullet points)
  const descriptionScores = computeFeatureScores(textItems, DESCRIPTION_FEATURE_SETS);
  const descriptions = getTextsWithPositiveScores(descriptionScores)
    .map(desc => desc.replace(/^[•·▪▫‣⁃◦‧⁌⁍\-\*]\s*/, '').trim()) // Remove bullet points
    .filter(desc => desc.length > 10); // Filter out very short descriptions

  return {
    company: company || "",
    jobTitle: jobTitle || "",
    date: date || "",
    descriptions: descriptions,
  };
};

/**
 * Group work experience lines into separate job entries
 */
const groupWorkExperienceLines = (lines: Lines): Lines[] => {
  const groups: Lines[] = [];
  let currentGroup: Lines = [];

  for (const line of lines) {
    const lineText = getTextFromLine(line);
    
    // Check if this line starts a new work experience entry
    // This is typically indicated by a company name or job title at the left margin
    const textItems = line;
    const hasLeftAlignedText = textItems.some(item => 
      item.x < 100 && // At left margin
      item.text.trim().length > 3 && // Not too short
      !hasBulletPoint(item) && // Not a bullet point
      startsWithCapital(item) // Starts with capital
    );

    if (hasLeftAlignedText && currentGroup.length > 0) {
      // Start a new group
      groups.push(currentGroup);
      currentGroup = [line];
    } else {
      currentGroup.push(line);
    }
  }

  // Add the last group
  if (currentGroup.length > 0) {
    groups.push(currentGroup);
  }

  return groups;
};

/**
 * Extract all work experiences from work experience lines
 */
export const extractWorkExperience = (workExperienceLines: Lines): ResumeWorkExperience[] => {
  if (workExperienceLines.length === 0) {
    return [];
  }

  // Group lines into separate work experience entries
  const workExperienceGroups = groupWorkExperienceLines(workExperienceLines);

  // Parse each group into a work experience entry
  const workExperiences = workExperienceGroups
    .map(group => parseWorkExperienceEntry(group))
    .filter(exp => exp.company || exp.jobTitle); // Filter out empty entries

  return workExperiences;
};

/**
 * Clean and format work experience data
 */
export const cleanWorkExperienceData = (workExperiences: ResumeWorkExperience[]): ResumeWorkExperience[] => {
  return workExperiences.map(exp => ({
    company: exp.company.trim(),
    jobTitle: exp.jobTitle.trim(),
    date: exp.date.trim(),
    descriptions: exp.descriptions.map(desc => desc.trim()).filter(desc => desc.length > 0),
  }));
};