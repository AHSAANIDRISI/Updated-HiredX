import type { TextItem, TextItems, Line, Lines } from "./types";

/**
 * Step 2. Group text items into lines
 *
 * Most text items in a line have the same y coordinate. However, some text items
 * in a line might have small differences in y coordinate, e.g. super script or
 * subscript. To account for this, we group text items into lines if they are
 * within a small distance of each other.
 */
export const groupTextItemsIntoLines = (textItems: TextItems): Lines => {
  const lines: Lines = [];
  const textItemsWithoutEOLFlag = textItems.filter((item) => !item.hasEOL);

  for (const textItem of textItemsWithoutEOLFlag) {
    const lineFound = lines.find((line) => {
      const lineY = line[0].y;
      const distance = Math.abs(lineY - textItem.y);
      return distance <= 1; // 1 is a small distance threshold
    });

    if (lineFound) {
      lineFound.push(textItem);
    } else {
      lines.push([textItem]);
    }
  }

  // Sort lines from top to bottom, i.e. from largest to smallest y coordinate
  lines.sort((a, b) => b[0].y - a[0].y);

  // Sort text items in each line from left to right, i.e. from smallest to largest x coordinate
  for (const line of lines) {
    line.sort((a, b) => a.x - b.x);
  }

  // Merge lines that are close to each other
  const mergedLines: Lines = [];
  for (const line of lines) {
    const lineY = line[0].y;
    const lastMergedLine = mergedLines[mergedLines.length - 1];

    if (lastMergedLine) {
      const lastMergedLineY = lastMergedLine[0].y;
      const distance = Math.abs(lastMergedLineY - lineY);
      
      // If lines are very close (within 3 units), merge them
      if (distance <= 3) {
        // Merge the lines and sort by x coordinate
        lastMergedLine.push(...line);
        lastMergedLine.sort((a, b) => a.x - b.x);
        continue;
      }
    }

    mergedLines.push(line);
  }

  return mergedLines;
};

/**
 * Get text from a line by concatenating all text items in the line
 */
export const getTextFromLine = (line: Line): string => {
  return line.map((item) => item.text).join("");
};

/**
 * Check if a line contains only whitespace or is empty
 */
export const isLineEmpty = (line: Line): boolean => {
  const text = getTextFromLine(line);
  return text.trim() === "";
};