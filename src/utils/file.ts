import { readdir, stat } from 'fs/promises';
import { join, resolve } from 'path';
import { FileError } from './error.js';

/**
 * 와일드카드가 포함된 경로를 실제 파일 경로로 변환
 * 예: "./images/*.jpg" → ["./images/file1.jpg", "./images/file2.jpg"]
 */
export async function expandWildcardPath(pattern: string): Promise<string[]> {
  // 와일드카드가 없으면 그대로 반환
  if (!pattern.includes('*')) {
    return [resolve(pattern)];
  }

  const [dirPath, fileNamePattern] = pattern.split(/\*+/);
  const dir = resolve(dirPath.replace(/\/$/, ''));
  const extension = fileNamePattern || '';

  try {
    const files = await readdir(dir);
    const matchedFiles = files
      .filter(file => {
        if (extension) {
          return file.endsWith(extension);
        }
        return true;
      })
      .map(file => join(dir, file));

    // 파일인지 확인
    const fileStats = await Promise.all(
      matchedFiles.map(async (file) => {
        try {
          const stats = await stat(file);
          return stats.isFile() ? file : null;
        } catch {
          return null;
        }
      })
    );

    return fileStats.filter((f): f is string => f !== null);
  } catch (error) {
    throw new FileError(`경로 확장 실패: ${pattern}`, pattern);
  }
}

/**
 * 파일 확장자 확인
 */
export function getFileExtension(path: string): string {
  const parts = path.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
}

/**
 * 경로 정규화
 */
export function normalizePath(path: string): string {
  return resolve(path);
}



