import type { TextItem } from "../../types";

/**
 * Common feature matching functions used across different resume sections
 */

/**
 * Check if text contains only letters, spaces, or periods
 */
export const matchOnlyLetterSpaceOrPeriod = (item: TextItem): boolean => {
  return /^[a-zA-Z\s\.]+$/.test(item.text.trim());
};

/**
 * Check if text matches email pattern
 */
export const matchEmail = (item: TextItem): RegExpMatchArray | null => {
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
  return item.text.match(emailRegex);
};

/**
 * Check if text matches phone number pattern
 */
export const matchPhone = (item: TextItem): RegExpMatchArray | null => {
  // Matches various phone formats: (123) 456-7890, 123-456-7890, 123.456.7890, +1 123 456 7890
  const phoneRegex = /(?:\+?1[-\s]?)?\(?([0-9]{3})\)?[-\s\.]?([0-9]{3})[-\s\.]?([0-9]{4})/;
  return item.text.match(phoneRegex);
};

/**
 * Check if text matches URL pattern
 */
export const matchUrl = (item: TextItem): RegExpMatchArray | null => {
  const urlRegex = /(https?:\/\/[^\s]+|www\.[^\s]+|[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,})/;
  return item.text.match(urlRegex);
};

/**
 * Check if text matches city and state pattern
 */
export const matchCityAndState = (item: TextItem): RegExpMatchArray | null => {
  // Matches patterns like "San Francisco, CA" or "New York, NY"
  const cityStateRegex = /([A-Za-z\s]+),\s*([A-Z]{2})\b/;
  return item.text.match(cityStateRegex);
};

/**
 * Check if text has 4 or more words (useful for summaries)
 */
export const has4OrMoreWords = (item: TextItem): boolean => {
  const words = item.text.trim().split(/\s+/);
  return words.length >= 4;
};

/**
 * Check if text has 2 or more words
 */
export const has2OrMoreWords = (item: TextItem): boolean => {
  const words = item.text.trim().split(/\s+/);
  return words.length >= 2;
};

/**
 * Check if text is a single word
 */
export const isSingleWord = (item: TextItem): boolean => {
  const words = item.text.trim().split(/\s+/);
  return words.length === 1;
};

/**
 * Check if text contains numbers
 */
export const hasNumbers = (item: TextItem): boolean => {
  return /\d/.test(item.text);
};

/**
 * Check if text is all uppercase
 */
export const isAllUpperCase = (item: TextItem): boolean => {
  const text = item.text.trim();
  return text === text.toUpperCase() && text !== text.toLowerCase();
};

/**
 * Check if text starts with a capital letter
 */
export const startsWithCapital = (item: TextItem): boolean => {
  const text = item.text.trim();
  return text.length > 0 && text[0] === text[0].toUpperCase();
};

/**
 * Check if text contains common date patterns
 */
export const matchDate = (item: TextItem): RegExpMatchArray | null => {
  // Matches various date formats: 2020-2023, Jan 2020, January 2020, 01/2020, etc.
  const dateRegex = /(\d{4}[-–]\d{4}|\d{4}[-–]Present|\w+\s+\d{4}|\d{1,2}\/\d{4}|\d{4})/;
  return item.text.match(dateRegex);
};

/**
 * Check if text contains bullet point indicators
 */
export const hasBulletPoint = (item: TextItem): boolean => {
  const bulletRegex = /^[•·▪▫‣⁃◦‧⁌⁍\-\*]\s/;
  return bulletRegex.test(item.text.trim());
};

/**
 * Check if text is likely a section header (short, capitalized)
 */
export const isSectionHeader = (item: TextItem): boolean => {
  const text = item.text.trim();
  const words = text.split(/\s+/);
  return words.length <= 3 && isAllUpperCase(item) && text.length > 2;
};

/**
 * Check if font size is larger (indicates headers/important text)
 */
export const hasLargerFont = (item: TextItem, averageFontSize: number): boolean => {
  return item.height > averageFontSize * 1.2;
};

/**
 * Check if text is positioned at the left margin (x coordinate is small)
 */
export const isAtLeftMargin = (item: TextItem): boolean => {
  return item.x < 100; // Adjust threshold as needed
};

/**
 * Check if text contains common skills keywords
 */
export const matchSkillKeywords = (item: TextItem): boolean => {
  const skillKeywords = [
    'javascript', 'python', 'java', 'react', 'node', 'sql', 'html', 'css',
    'typescript', 'angular', 'vue', 'php', 'c++', 'c#', 'ruby', 'go',
    'swift', 'kotlin', 'flutter', 'docker', 'kubernetes', 'aws', 'azure',
    'git', 'linux', 'mongodb', 'postgresql', 'mysql', 'redis', 'graphql'
  ];
  
  const text = item.text.toLowerCase();
  return skillKeywords.some(keyword => text.includes(keyword));
};