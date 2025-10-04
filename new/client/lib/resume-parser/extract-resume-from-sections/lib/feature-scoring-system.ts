import type { TextItem, TextItems, FeatureSet, TextScore, TextScores } from "../../types";

/**
 * Feature scoring system for resume parsing
 *
 * This system assigns scores to text items based on how well they match
 * certain features (patterns, positions, formatting, etc.). The text items
 * with the highest scores are most likely to contain the desired information.
 */

/**
 * Compute feature scores for all text items based on feature sets
 */
export const computeFeatureScores = (
  textItems: TextItems,
  featureSets: FeatureSet[]
): TextScores => {
  const textScores: TextScores = textItems.map((item) => ({
    text: item.text,
    score: 0,
    match: false,
  }));

  for (const featureSet of featureSets) {
    const [matcher, score, returnMatchingTextOnly] = featureSet;
    
    for (let i = 0; i < textItems.length; i++) {
      const textItem = textItems[i];
      const result = matcher(textItem);
      
      if (result) {
        textScores[i].score += score;
        textScores[i].match = true;
        
        // If returnMatchingTextOnly is true and result is a RegExpMatchArray,
        // replace the text with the matched portion
        if (returnMatchingTextOnly && Array.isArray(result) && result[0]) {
          textScores[i].text = result[0];
        }
      }
    }
  }

  return textScores;
};

/**
 * Get text with the highest feature score
 * If multiple texts have the same highest score, concatenate them
 */
export const getTextWithHighestFeatureScore = (
  textScores: TextScores,
  concatenateTexts = true
): string => {
  if (textScores.length === 0) return "";

  const maxScore = Math.max(...textScores.map((item) => item.score));
  
  if (maxScore <= 0) return "";

  const textsWithMaxScore = textScores
    .filter((item) => item.score === maxScore)
    .map((item) => item.text);

  if (concatenateTexts) {
    return textsWithMaxScore.join(" ").trim();
  } else {
    return textsWithMaxScore[0] || "";
  }
};

/**
 * Get all texts that have a positive score, sorted by score (highest first)
 */
export const getTextsWithPositiveScores = (textScores: TextScores): string[] => {
  return textScores
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.text);
};

/**
 * Filter text scores to only include items with positive scores
 */
export const filterPositiveScores = (textScores: TextScores): TextScores => {
  return textScores.filter((item) => item.score > 0);
};

/**
 * Get the top N text items by score
 */
export const getTopNTexts = (textScores: TextScores, n: number): string[] => {
  return textScores
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((item) => item.text);
};