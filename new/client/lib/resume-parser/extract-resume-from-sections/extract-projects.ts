import type { Lines, ResumeProject, FeatureSet } from "../types";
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
  matchUrl,
} from "./lib/common-features";
import { getTextFromLine } from "../group-text-items-into-lines";

/**
 * Extract projects information from projects lines
 */

// Feature sets for project name extraction
const PROJECT_NAME_FEATURE_SETS: FeatureSet[] = [
  [has2OrMoreWords, 1],
  [startsWithCapital, 1],
  [isAtLeftMargin, 2],
  [(item) => !hasBulletPoint(item), 2],
  [(item) => item.height > 11, 1], // Project names often have larger font
  [(item) => isAllUpperCase(item), 1],
  [(item) => item.text.toLowerCase().includes("project"), 2],
  [(item) => item.text.toLowerCase().includes("app"), 1],
  [(item) => item.text.toLowerCase().includes("website"), 1],
  [(item) => item.text.toLowerCase().includes("system"), 1],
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
  [(item) => item.text.toLowerCase().includes("developed"), 2],
  [(item) => item.text.toLowerCase().includes("built"), 2],
  [(item) => item.text.toLowerCase().includes("created"), 2],
  [(item) => item.text.toLowerCase().includes("implemented"), 2],
  [(item) => item.text.toLowerCase().includes("designed"), 1],
  [(item) => !!matchUrl(item), 1], // Project descriptions often contain URLs
];

/**
 * Parse a single project entry from a group of lines
 */
const parseProjectEntry = (lines: Lines): ResumeProject => {
  const textItems = lines.flat();

  // Extract project name
  const projectScores = computeFeatureScores(textItems, PROJECT_NAME_FEATURE_SETS);
  const project = getTextWithHighestFeatureScore(projectScores, false);

  // Extract date
  const dateScores = computeFeatureScores(textItems, DATE_FEATURE_SETS);
  const date = getTextWithHighestFeatureScore(dateScores, false);

  // Extract descriptions (bullet points)
  const descriptionScores = computeFeatureScores(textItems, DESCRIPTION_FEATURE_SETS);
  const descriptions = getTextsWithPositiveScores(descriptionScores)
    .map(desc => desc.replace(/^[•·▪▫‣⁃◦‧⁌⁍\-\*]\s*/, '').trim()) // Remove bullet points
    .filter(desc => desc.length > 10); // Filter out very short descriptions

  return {
    project: project || "",
    date: date || "",
    descriptions: descriptions,
  };
};

/**
 * Group project lines into separate project entries
 */
const groupProjectLines = (lines: Lines): Lines[] => {
  const groups: Lines[] = [];
  let currentGroup: Lines = [];

  for (const line of lines) {
    const lineText = getTextFromLine(line);
    
    // Check if this line starts a new project entry
    // This is typically indicated by a project name at the left margin
    const textItems = line;
    const hasLeftAlignedText = textItems.some(item => 
      item.x < 100 && // At left margin
      item.text.trim().length > 3 && // Not too short
      !hasBulletPoint(item) && // Not a bullet point
      startsWithCapital(item) && // Starts with capital
      (item.text.toLowerCase().includes("project") ||
       item.text.toLowerCase().includes("app") ||
       item.text.toLowerCase().includes("website") ||
       item.text.toLowerCase().includes("system") ||
       has2OrMoreWords(item))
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
 * Extract all projects from project lines
 */
export const extractProjects = (projectLines: Lines): ResumeProject[] => {
  if (projectLines.length === 0) {
    return [];
  }

  // Group lines into separate project entries
  const projectGroups = groupProjectLines(projectLines);

  // Parse each group into a project entry
  const projects = projectGroups
    .map(group => parseProjectEntry(group))
    .filter(proj => proj.project); // Filter out empty entries

  return projects;
};

/**
 * Clean and format project data
 */
export const cleanProjectData = (projects: ResumeProject[]): ResumeProject[] => {
  return projects.map(proj => ({
    project: proj.project.trim(),
    date: proj.date.trim(),
    descriptions: proj.descriptions.map(desc => desc.trim()).filter(desc => desc.length > 0),
  }));
};