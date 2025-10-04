import type { Lines, ResumeProfile, FeatureSet } from "../types";
import {
  computeFeatureScores,
  getTextWithHighestFeatureScore,
} from "./lib/feature-scoring-system";
import {
  matchOnlyLetterSpaceOrPeriod,
  matchEmail,
  matchPhone,
  matchCityAndState,
  matchUrl,
  has4OrMoreWords,
  has2OrMoreWords,
  isSingleWord,
  hasNumbers,
  isAllUpperCase,
  startsWithCapital,
  isAtLeftMargin,
} from "./lib/common-features";

/**
 * Extract profile information from resume sections
 */

// Feature sets for name extraction
const NAME_FEATURE_SETS: FeatureSet[] = [
  [matchOnlyLetterSpaceOrPeriod, 2],
  [has2OrMoreWords, 1],
  [(item) => !isSingleWord(item), 1],
  [(item) => !hasNumbers(item), 1],
  [(item) => !isAllUpperCase(item), 1],
  [startsWithCapital, 1],
  [isAtLeftMargin, 1],
  [(item) => item.y > 700, 2], // Names are usually at the top
  [(item) => item.height > 12, 1], // Names often have larger font
];

// Feature sets for email extraction
const EMAIL_FEATURE_SETS: FeatureSet[] = [
  [matchEmail, 4, true],
  [(item) => item.text.includes("@"), 2],
];

// Feature sets for phone extraction
const PHONE_FEATURE_SETS: FeatureSet[] = [
  [matchPhone, 4, true],
  [(item) => /\d{3}[-\s\.]?\d{3}[-\s\.]?\d{4}/.test(item.text), 3],
  [(item) => item.text.includes("(") && item.text.includes(")"), 1],
];

// Feature sets for location extraction
const LOCATION_FEATURE_SETS: FeatureSet[] = [
  [matchCityAndState, 4, true],
  [(item) => /\b[A-Z]{2}\b/.test(item.text), 2], // State abbreviations
  [(item) => item.text.includes(","), 1],
  [has2OrMoreWords, 1],
];

// Feature sets for URL extraction
const URL_FEATURE_SETS: FeatureSet[] = [
  [matchUrl, 4, true],
  [(item) => item.text.includes("linkedin"), 2],
  [(item) => item.text.includes("github"), 2],
  [(item) => item.text.includes("portfolio"), 1],
  [(item) => item.text.includes("."), 1],
];

// Feature sets for summary extraction
const SUMMARY_FEATURE_SETS: FeatureSet[] = [
  [has4OrMoreWords, 2],
  [(item) => item.text.length > 50, 2],
  [(item) => item.text.includes("experience"), 1],
  [(item) => item.text.includes("skilled"), 1],
  [(item) => item.text.includes("professional"), 1],
  [(item) => !hasNumbers(item), 1],
  [(item) => item.text.includes("."), 1], // Sentences usually end with periods
];

/**
 * Extract profile information from profile lines
 */
export const extractProfile = (profileLines: Lines): ResumeProfile => {
  // Flatten all text items from profile lines
  const textItems = profileLines.flat();

  // Extract name
  const nameScores = computeFeatureScores(textItems, NAME_FEATURE_SETS);
  const name = getTextWithHighestFeatureScore(nameScores, false);

  // Extract email
  const emailScores = computeFeatureScores(textItems, EMAIL_FEATURE_SETS);
  const email = getTextWithHighestFeatureScore(emailScores, false);

  // Extract phone
  const phoneScores = computeFeatureScores(textItems, PHONE_FEATURE_SETS);
  const phone = getTextWithHighestFeatureScore(phoneScores, false);

  // Extract location
  const locationScores = computeFeatureScores(textItems, LOCATION_FEATURE_SETS);
  const location = getTextWithHighestFeatureScore(locationScores, false);

  // Extract URL
  const urlScores = computeFeatureScores(textItems, URL_FEATURE_SETS);
  const url = getTextWithHighestFeatureScore(urlScores, false);

  // Extract summary (look for longer text blocks)
  const summaryScores = computeFeatureScores(textItems, SUMMARY_FEATURE_SETS);
  const summary = getTextWithHighestFeatureScore(summaryScores, true);

  return {
    name: name || "",
    email: email || "",
    phone: phone || "",
    location: location || "",
    url: url || "",
    summary: summary || "",
  };
};

/**
 * Clean and format extracted profile data
 */
export const cleanProfileData = (profile: ResumeProfile): ResumeProfile => {
  return {
    name: profile.name.trim(),
    email: profile.email.trim().toLowerCase(),
    phone: profile.phone.trim(),
    location: profile.location.trim(),
    url: profile.url.trim(),
    summary: profile.summary.trim(),
  };
};