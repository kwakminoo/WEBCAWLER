import { createWorker, Worker } from 'tesseract.js';
import { BaseCrawler } from '../base/BaseCrawler.js';
import { ImageSource, ColumnSource } from '../../config/schema.js';
import { logger } from '../../utils/logger.js';
import { CrawlerError, FileError } from '../../utils/error.js';
import { expandWildcardPath, normalizePath } from '../../utils/file.js';
import { readFile } from 'fs/promises';
import { existsSync } from 'fs';

export class ImageCrawler extends BaseCrawler {
  private worker: Worker | null = null;

  private currentLanguage: string = '';

  async initialize(language: string = 'eng') {
    if (!this.worker) {
      logger.info(`Tesseract.js 초기화 중... (언어: ${language})`);
      this.worker = await createWorker(language);
      this.currentLanguage = language;
      logger.debug('Tesseract.js 초기화 완료');
    } else if (this.currentLanguage !== language) {
      // 이미 다른 언어로 초기화된 경우 재초기화
      await this.worker.terminate();
      this.worker = await createWorker(language);
      this.currentLanguage = language;
      logger.debug(`Tesseract.js 언어 변경: ${language}`);
    }
  }

  async cleanup() {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
      logger.debug('Tesseract.js 종료');
    }
  }

  protected async extract(source: ColumnSource): Promise<unknown[]> {
    if (source.type !== 'image') {
      throw new CrawlerError('ImageCrawler는 image 소스만 처리할 수 있습니다', 'INVALID_SOURCE');
    }

    const imageSource = source as ImageSource;
    const normalizedPath = normalizePath(imageSource.path);

    // 와일드카드 경로 확장
    const imagePaths = await expandWildcardPath(normalizedPath);

    if (imagePaths.length === 0) {
      throw new FileError(`이미지 파일을 찾을 수 없습니다: ${imageSource.path}`, imageSource.path);
    }

    logger.info(`${imagePaths.length}개 이미지 파일 발견`);

    // OCR 언어 설정
    await this.initialize(imageSource.language || 'eng');

    if (!this.worker) {
      throw new CrawlerError('Tesseract worker가 초기화되지 않았습니다', 'WORKER_NOT_INITIALIZED');
    }

    const results: string[] = [];

    for (const imagePath of imagePaths) {
      try {
        if (!existsSync(imagePath)) {
          logger.warn(`파일을 찾을 수 없습니다: ${imagePath}`);
          results.push('');
          continue;
        }

        logger.debug(`OCR 처리 중: ${imagePath}`);
        
        // 이미지 파일 읽기
        const imageBuffer = await readFile(imagePath);
        
        // OCR 실행
        const { data: { text } } = await this.worker.recognize(imageBuffer);
        
        const cleanedText = text.trim();
        results.push(cleanedText);
        
        logger.debug(`OCR 완료: ${cleanedText.substring(0, 50)}...`);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        logger.error(`이미지 OCR 실패: ${imagePath}`, error);
        results.push(''); // 실패 시 빈 문자열
      }
    }

    return results;
  }

  protected getSourceIdentifier(source: ColumnSource, index: number): string {
    if (source.type === 'image') {
      const paths = source.path.includes('*') ? `pattern:${source.path}` : source.path;
      return `${paths}#${index}`;
    }
    return `image-${index}`;
  }
}


