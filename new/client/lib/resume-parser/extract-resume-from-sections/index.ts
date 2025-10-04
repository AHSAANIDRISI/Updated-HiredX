import type { ResumeSectionToLines, Resume } from "../types";
import { extractProfile, cleanProfileData } from "./extract-profile";
import { extractWorkExperience, cleanWorkExperienceData } from "./extract-work-experience";
import { extractEducation, cleanEducationData } from "./extract-education";
import { extractProjects, cleanProjectData } from "./extract-projects";
import { extractSkills, cleanSkillsData } from "./extract-skills";
import { extractCustom, cleanCustomData } from "./extract-custom";

/**
 * Step 4: Extract resume information from sections
 *
 * This is the main function that coordinates the extraction of all resume sections
 * using the feature scoring system and section-specific extraction functions.
 */
export const extractResumeFromSections = (sections: ResumeSectionToLines): Resume => {
  // Extract profile information
  const rawProfile = extractProfile(sections.profile || []);
  const profile = cleanProfileData(rawProfile);

  // Extract work experiences
  const rawWorkExperiences = extractWorkExperience(sections.workExperiences || []);
  const workExperiences = cleanWorkExperienceData(rawWorkExperiences);

  // Extract education
  const rawEducations = extractEducation(sections.educations || []);
  const educations = cleanEducationData(rawEducations);

  // Extract projects
  const rawProjects = extractProjects(sections.projects || []);
  const projects = cleanProjectData(rawProjects);

  // Extract skills
  const rawSkills = extractSkills(sections.skills || []);
  const skills = cleanSkillsData(rawSkills);

  // Extract custom sections (awards, certifications, etc.)
  const rawCustom = extractCustom(sections.custom || []);
  const custom = cleanCustomData(rawCustom);

  return {
    profile,
    workExperiences,
    educations,
    projects,
    skills,
    custom,
  };
};

/**
 * Get a summary of extracted resume data for debugging/analysis
 */
export const getResumeSummary = (resume: Resume) => {
  return {
    profile: {
      hasName: !!resume.profile.name,
      hasEmail: !!resume.profile.email,
      hasPhone: !!resume.profile.phone,
      hasLocation: !!resume.profile.location,
      hasUrl: !!resume.profile.url,
      hasSummary: !!resume.profile.summary,
    },
    workExperiences: {
      count: resume.workExperiences.length,
      hasDescriptions: resume.workExperiences.some(exp => exp.descriptions.length > 0),
    },
    educations: {
      count: resume.educations.length,
      hasDescriptions: resume.educations.some(edu => edu.descriptions.length > 0),
    },
    projects: {
      count: resume.projects.length,
      hasDescriptions: resume.projects.some(proj => proj.descriptions.length > 0),
    },
    skills: {
      featuredSkillsCount: resume.skills.featuredSkills.length,
      descriptionsCount: resume.skills.descriptions.length,
    },
    custom: {
      descriptionsCount: resume.custom.descriptions.length,
    },
  };
};