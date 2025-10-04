import type { Lines, ResumeEducation, FeatureSet } from "../types";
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
 * Extract education information from education lines
 */

// Feature sets for school name extraction
const SCHOOL_FEATURE_SETS: FeatureSet[] = [
  [has2OrMoreWords, 1],
  [startsWithCapital, 1],
  [isAtLeftMargin, 2],
  [(item) => !hasNumbers(item), 1],
  [(item) => !hasBulletPoint(item), 2],
  [(item) => item.height > 11, 1], // School names often have larger font
  [(item) => item.text.toLowerCase().includes("university"), 3],
  [(item) => item.text.toLowerCase().includes("college"), 3],
  [(item) => item.text.toLowerCase().includes("institute"), 2],
  [(item) => item.text.toLowerCase().includes("school"), 2],
];

// Feature sets for degree extraction
const DEGREE_FEATURE_SETS: FeatureSet[] = [
  [has2OrMoreWords, 1],
  [startsWithCapital, 1],
  [(item) => !hasBulletPoint(item), 2],
  [(item) => item.text.toLowerCase().includes("bachelor"), 3],
  [(item) => item.text.toLowerCase().includes("master"), 3],
  [(item) => item.text.toLowerCase().includes("phd"), 3],
  [(item) => item.text.toLowerCase().includes("doctorate"), 3],
  [(item) => item.text.toLowerCase().includes("associate"), 2],
  [(item) => item.text.toLowerCase().includes("certificate"), 2],
  [(item) => item.text.toLowerCase().includes("diploma"), 2],
  [(item) => item.text.includes("B.S.") || item.text.includes("B.A."), 3],
  [(item) => item.text.includes("M.S.") || item.text.includes("M.A."), 3],
  [(item) => item.text.includes("Ph.D."), 3],
];

// Feature sets for date extraction
const DATE_FEATURE_SETS: FeatureSet[] = [
  [matchDate, 4, true],
  [(item) => hasNumbers(item), 1],
  [(item) => item.text.includes("-") || item.text.includes("–"), 2],
  [(item) => item.text.toLowerCase().includes("present"), 2],
  [(item) => item.text.toLowerCase().includes("expected"), 1],
];

// Feature sets for GPA extraction
const GPA_FEATURE_SETS: FeatureSet[] = [
  [(item) => item.text.match(/\b[0-4]\.[0-9]{1,2}\b/), 4, true], // GPA format like 3.85
  [(item) => item.text.toLowerCase().includes("gpa"), 3],
  [(item) => item.text.toLowerCase().includes("grade"), 1],
  [(item) => item.text.match(/\b[0-9]{1,2}\.[0-9]{1,2}\s*\/\s*[0-9]{1,2}\.[0-9]{1,2}\b/), 3, true], // GPA like 3.8/4.0
];

// Feature sets for description extraction
const DESCRIPTION_FEATURE_SETS: FeatureSet[] = [
  [hasBulletPoint, 3],
  [(item) => item.text.length > 20, 2],
  [(item) => item.text.includes("."), 1],
  [(item) => !matchDate(item), 1],
  [(item) => item.text.toLowerCase().includes("relevant coursework"), 2],
  [(item) => item.text.toLowerCase().includes("thesis"), 2],
  [(item) => item.text.toLowerCase().includes("honors"), 2],
  [(item) => item.text.toLowerCase().includes("dean"), 1],
];

/**
 * Parse a single education entry from a group of lines
 */
const parseEducationEntry = (lines: Lines): ResumeEducation => {
  const textItems = lines.flat();

  // Extract school name
  const schoolScores = computeFeatureScores(textItems, SCHOOL_FEATURE_SETS);
  const school = getTextWithHighestFeatureScore(schoolScores, false);

  // Extract degree
  const degreeScores = computeFeatureScores(textItems, DEGREE_FEATURE_SETS);
  const degree = getTextWithHighestFeatureScore(degreeScores, false);

  // Extract date
  const dateScores = computeFeatureScores(textItems, DATE_FEATURE_SETS);
  const date = getTextWithHighestFeatureScore(dateScores, false);

  // Extract GPA
  const gpaScores = computeFeatureScores(textItems, GPA_FEATURE_SETS);
  const gpa = getTextWithHighestFeatureScore(gpaScores, false);

  // Extract descriptions
  const descriptionScores = computeFeatureScores(textItems, DESCRIPTION_FEATURE_SETS);
  const descriptions = getTextsWithPositiveScores(descriptionScores)
    .map(desc => desc.replace(/^[•·▪▫‣⁃◦‧⁌⁍\-\*]\s*/, '').trim()) // Remove bullet points
    .filter(desc => desc.length > 10); // Filter out very short descriptions

  return {
    school: school || "",
    degree: degree || "",
    date: date || "",
    gpa: gpa || "",
    descriptions: descriptions,
  };
};

/**
 * Group education lines into separate education entries
 */
const groupEducationLines = (lines: Lines): Lines[] => {
  const groups: Lines[] = [];
  let currentGroup: Lines = [];

  for (const line of lines) {
    const lineText = getTextFromLine(line);
    
    // Check if this line starts a new education entry
    // This is typically indicated by a school name or degree at the left margin
    const textItems = line;
    const hasLeftAlignedText = textItems.some(item => 
      item.x < 100 && // At left margin
      item.text.trim().length > 3 && // Not too short
      !hasBulletPoint(item) && // Not a bullet point
      startsWithCapital(item) && // Starts with capital
      (item.text.toLowerCase().includes("university") ||
       item.text.toLowerCase().includes("college") ||
       item.text.toLowerCase().includes("bachelor") ||
       item.text.toLowerCase().includes("master") ||
       item.text.includes("B.S.") ||
       item.text.includes("B.A.") ||
       item.text.includes("M.S.") ||
       item.text.includes("M.A."))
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
 * Extract all educations from education lines
 */
export const extractEducation = (educationLines: Lines): ResumeEducation[] => {
  if (educationLines.length === 0) {
    return [];
  }

  // Group lines into separate education entries
  const educationGroups = groupEducationLines(educationLines);

  // Parse each group into an education entry
  const educations = educationGroups
    .map(group => parseEducationEntry(group))
    .filter(edu => edu.school || edu.degree); // Filter out empty entries

  return educations;
};

/**
 * Clean and format education data
 */
export const cleanEducationData = (educations: ResumeEducation[]): ResumeEducation[] => {
  return educations.map(edu => ({
    school: edu.school.trim(),
    degree: edu.degree.trim(),
    date: edu.date.trim(),
    gpa: edu.gpa.trim(),
    descriptions: edu.descriptions.map(desc => desc.trim()).filter(desc => desc.length > 0),
  }));
};