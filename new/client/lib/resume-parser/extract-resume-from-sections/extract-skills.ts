import type { Lines, ResumeSkills, FeatureSet } from "../types";
import {
  computeFeatureScores,
  getTextsWithPositiveScores,
} from "./lib/feature-scoring-system";
import {
  hasBulletPoint,
  isSingleWord,
  hasNumbers,
  matchSkillKeywords,
} from "./lib/common-features";
import { getTextFromLine } from "../group-text-items-into-lines";

/**
 * Extract skills information from skills lines
 */

// Feature sets for featured skills extraction (individual skills)
const FEATURED_SKILLS_FEATURE_SETS: FeatureSet[] = [
  [isSingleWord, 2],
  [matchSkillKeywords, 3],
  [(item) => !hasNumbers(item), 1],
  [(item) => !hasBulletPoint(item), 1],
  [(item) => item.text.length >= 2 && item.text.length <= 20, 1],
  [(item) => /^[a-zA-Z+#\.\-]+$/.test(item.text), 1], // Programming languages/technologies
];

// Feature sets for skill descriptions extraction
const SKILL_DESCRIPTIONS_FEATURE_SETS: FeatureSet[] = [
  [hasBulletPoint, 3],
  [(item) => item.text.length > 15, 2],
  [(item) => item.text.includes("."), 1],
  [(item) => item.text.toLowerCase().includes("experience"), 2],
  [(item) => item.text.toLowerCase().includes("proficient"), 2],
  [(item) => item.text.toLowerCase().includes("familiar"), 1],
  [(item) => item.text.toLowerCase().includes("knowledge"), 1],
];

/**
 * Extract skills from skills lines
 */
export const extractSkills = (skillsLines: Lines): ResumeSkills => {
  if (skillsLines.length === 0) {
    return {
      featuredSkills: [],
      descriptions: [],
    };
  }

  const textItems = skillsLines.flat();

  // Extract featured skills (individual skill names)
  const featuredSkillsScores = computeFeatureScores(textItems, FEATURED_SKILLS_FEATURE_SETS);
  const featuredSkills = getTextsWithPositiveScores(featuredSkillsScores)
    .filter(skill => skill.length >= 2 && skill.length <= 25) // Reasonable skill name length
    .slice(0, 20); // Limit to top 20 skills

  // Extract skill descriptions
  const descriptionsScores = computeFeatureScores(textItems, SKILL_DESCRIPTIONS_FEATURE_SETS);
  const descriptions = getTextsWithPositiveScores(descriptionsScores)
    .map(desc => desc.replace(/^[•·▪▫‣⁃◦‧⁌⁍\-\*]\s*/, '').trim()) // Remove bullet points
    .filter(desc => desc.length > 10); // Filter out very short descriptions

  // Also try to extract skills from comma-separated lists
  const commaSeparatedSkills = extractCommaSeparatedSkills(skillsLines);
  
  // Combine and deduplicate featured skills
  const allFeaturedSkills = [...new Set([...featuredSkills, ...commaSeparatedSkills])];

  return {
    featuredSkills: allFeaturedSkills,
    descriptions: descriptions,
  };
};

/**
 * Extract skills from comma-separated lists (common format in resumes)
 */
const extractCommaSeparatedSkills = (skillsLines: Lines): string[] => {
  const skills: string[] = [];
  
  for (const line of skillsLines) {
    const lineText = getTextFromLine(line);
    
    // Check if line contains comma-separated skills
    if (lineText.includes(",") && !hasBulletPoint(line[0])) {
      const potentialSkills = lineText
        .split(",")
        .map(skill => skill.trim())
        .filter(skill => 
          skill.length >= 2 && 
          skill.length <= 25 &&
          /^[a-zA-Z0-9+#\.\-\s]+$/.test(skill) // Valid skill characters
        );
      
      skills.push(...potentialSkills);
    }
  }
  
  return skills;
};

/**
 * Clean and format skills data
 */
export const cleanSkillsData = (skills: ResumeSkills): ResumeSkills => {
  return {
    featuredSkills: skills.featuredSkills
      .map(skill => skill.trim())
      .filter(skill => skill.length > 0)
      .slice(0, 30), // Limit to 30 skills max
    descriptions: skills.descriptions
      .map(desc => desc.trim())
      .filter(desc => desc.length > 0),
  };
};