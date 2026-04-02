const TEST_FILE_PATTERN = /\.(?:test|spec|e2e)\.(?:ts|tsx|js|jsx|mts|mjs|cts|cjs)$/;
const TEST_DIRECTORY_PATTERN = /(?:^|[/\\])(?:__tests?__|tests?)[/\\]/;
const SOURCE_EXTENSION_PATTERN = /\.(?:ts|tsx|js|jsx|mts|mjs|cts|cjs)$/;

export const isTestFile = (filePath: string): boolean => {
  if (TEST_FILE_PATTERN.test(filePath)) return true;
  if (TEST_DIRECTORY_PATTERN.test(filePath) && SOURCE_EXTENSION_PATTERN.test(filePath)) return true;
  return false;
};
