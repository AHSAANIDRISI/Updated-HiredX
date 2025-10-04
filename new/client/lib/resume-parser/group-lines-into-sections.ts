import type { Lines, ResumeSectionToLines, ResumeKey } from "./types";
import { getTextFromLine, isLineEmpty } from "./group-text-items-into-lines";

/**
 * Step 3. Group lines into sections
 *
 * This function groups lines into sections based on section titles.
 * It looks for common resume section headers and groups the following
 * lines under those sections.
 */

// Common section titles found in resumes
const SECTION_TITLES: { [key in ResumeKey]: string[] } = {
  profile: [],
  workExperiences: [
    "work experience",
    "work experiences", 
    "experience",
    "experiences",
    "employment",
    "employment history",
    "professional experience",
    "career history",
    "work history",
    "professional background",
  ],
  educations: [
    "education",
    "educations",
    "educational background",
    "academic background",
    "academic qualifications",
    "qualifications",
    "academic history",
  ],
  projects: [
    "project",
    "projects",
    "personal projects",
    "side projects",
    "relevant projects",
    "key projects",
    "notable projects",
  ],
  skills: [
    "skill",
    "skills",
    "technical skills",
    "core competencies",
    "competencies",
    "expertise",
    "proficiencies",
    "technologies",
    "programming languages",
    "tools",
    "software",
  ],
  custom: [
    "award",
    "awards",
    "honor",
    "honors",
    "achievement",
    "achievements",
    "certification",
    "certifications",
    "license",
    "licenses",
    "publication",
    "publications",
    "volunteer",
    "volunteering",
    "volunteer experience",
    "community service",
    "extracurricular",
    "extracurricular activities",
    "activities",
    "interests",
    "hobbies",
    "languages",
    "references",
  ],
};

/**
 * Checks if a line text matches any section title
 */
const matchSectionTitle = (lineText: string): ResumeKey | null => {
  const normalizedLineText = lineText.toLowerCase().trim();
  
  for (const [sectionKey, titles] of Object.entries(SECTION_TITLES) as [ResumeKey, string[]][]) {
    for (const title of titles) {
      if (normalizedLineText === title || normalizedLineText.includes(title)) {
        return sectionKey;
      }
    }
  }
  
  return null;
};

/**
 * Groups lines into resume sections based on section titles
 */
export const groupLinesIntoSections = (lines: Lines): ResumeSectionToLines => {
  const sections: ResumeSectionToLines = {
    profile: [],
    workExperiences: [],
    educations: [],
    projects: [],
    skills: [],
    custom: [],
  };

  let currentSection: ResumeKey = "profile";
  let profileEnded = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineText = getTextFromLine(line);

    // Skip empty lines
    if (isLineEmpty(line)) {
      continue;
    }

    // Check if this line is a section title
    const sectionMatch = matchSectionTitle(lineText);
    
    if (sectionMatch) {
      currentSection = sectionMatch;
      profileEnded = true;
      continue; // Don't include the section title itself
    }

    // If we haven't found any section titles yet, everything goes to profile
    if (!profileEnded) {
      currentSection = "profile";
    }

    // Add line to current section
    if (!sections[currentSection]) {
      sections[currentSection] = [];
    }
    sections[currentSection]!.push(line);
  }

  return sections;
};

/**
 * Get all text from a section by concatenating all lines
 */
export const getTextFromSection = (lines: Lines): string => {
  return lines.map(line => getTextFromLine(line)).join("\n");
};

/**
 * Check if a section is empty
 */
export const isSectionEmpty = (lines: Lines): boolean => {
  return lines.length === 0 || lines.every(line => isLineEmpty(line));
};