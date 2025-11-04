import { ColumnSource, CrawlResult } from '../../config/schema.js';
import { logger } from '../../utils/logger.js';

export abstract class BaseCrawler {
  protected abstract extract(source: ColumnSource): Promise<unknown[]>;

  async crawl(source: ColumnSource): Promise<CrawlResult[]> {
    try {
      logger.debug(`크롤링 시작: ${source.type}`, source);
      const values = await this.extract(source);
      logger.debug(`크롤링 완료: ${values.length}개 데이터 추출`);

      return values.map((value, index) => ({
        success: true,
        data: { value },
        source: this.getSourceIdentifier(source, index),
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger.error(`크롤링 실패: ${source.type}`, error);
      
      return [{
        success: false,
        data: {},
        error: errorMessage,
        source: this.getSourceIdentifier(source, 0),
      }];
    }
  }

  protected abstract getSourceIdentifier(source: ColumnSource, index: number): string;

  /**
   * 값 타입 변환
   */
  protected convertValue(value: unknown, type: string): unknown {
    if (value === null || value === undefined) {
      return null;
    }

    const strValue = String(value).trim();

    switch (type) {
      case 'number':
        const num = Number(strValue);
        return isNaN(num) ? null : num;
      
      case 'boolean':
        const lower = strValue.toLowerCase();
        return lower === 'true' || lower === '1' || lower === 'yes';
      
      case 'date':
        const date = new Date(strValue);
        return isNaN(date.getTime()) ? null : date.toISOString();
      
      default:
        return strValue;
    }
  }
}



