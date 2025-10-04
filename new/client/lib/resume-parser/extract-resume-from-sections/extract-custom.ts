import type { Lines, ResumeCustom, FeatureSet } from "../types";
import {
  computeFeatureScores,
  getTextsWithPositiveScores,
} from "./lib/feature-scoring-system";
import {
  hasBulletPoint,
  has2OrMoreWords,
  matchDate,
} from "./lib/common-features";

/**
 * Extract custom section information (awards, certifications, etc.)
 */

// Feature sets for custom section descriptions
const CUSTOM_DESCRIPTION_FEATURE_SETS: FeatureSet[] = [
  [hasBulletPoint, 3],
  [(item) => item.text.length > 15, 2],
  [(item) => item.text.includes("."), 1],
  [has2OrMoreWords, 1],
  [(item) => !matchDate(item), 1],
  [(item) => item.text.toLowerCase().includes("award"), 2],
  [(item) => item.text.toLowerCase().includes("certification"), 2],
  [(item) => item.text.toLowerCase().includes("license"), 2],
  [(item) => item.text.toLowerCase().includes("honor"), 2],
  [(item) => item.text.toLowerCase().includes("achievement"), 2],
  [(item) => item.text.toLowerCase().includes("volunteer"), 2],
  [(item) => item.text.toLowerCase().includes("publication"), 2],
  [(item) => item.text.toLowerCase().includes("language"), 1],
  [(item) => item.text.toLowerCase().includes("fluent"), 1],
  [(item) => item.text.toLowerCase().includes("proficient"), 1],
];

/**
 * Extract custom section information from custom lines
 */
export const extractCustom = (customLines: Lines): ResumeCustom => {
  if (customLines.length === 0) {
    return {
      descriptions: [],
    };
  }

  const textItems = customLines.flat();

  // Extract descriptions
  const descriptionScores = computeFeatureScores(textItems, CUSTOM_DESCRIPTION_FEATURE_SETS);
  const descriptions = getTextsWithPositiveScores(descriptionScores)
    .map(desc => desc.replace(/^[•·▪▫‣⁃◦‧⁌⁍\-\*]\s*/, '').trim()) // Remove bullet points
    .filter(desc => desc.length > 5); // Filter out very short descriptions

  return {
    descriptions: descriptions,
  };
};

/**
 * Clean and format custom section data
 */
export const cleanCustomData = (custom: ResumeCustom): ResumeCustom => {
  return {
    descriptions: custom.descriptions
      .map(desc => desc.trim())
      .filter(desc => desc.length > 0),
  };
};