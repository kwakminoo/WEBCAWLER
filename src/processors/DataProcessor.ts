import { TableSchema, Column, ColumnResult, CrawlResult } from '../config/schema.js';
import { logger } from '../utils/logger.js';
import { ValidationError } from '../utils/error.js';

export class DataProcessor {
  /**
   * 모든 컬럼의 크롤링 결과를 병합하여 행 단위 데이터로 변환
   */
  processResults(
    schema: TableSchema,
    columnResults: Map<string, ColumnResult>
  ): Record<string, unknown>[] {
    // 각 컬럼의 값 개수 확인 (최대값을 행 개수로 사용)
    const rowCount = Math.max(
      ...Array.from(columnResults.values()).map(result => result.values.length),
      0
    );

    if (rowCount === 0) {
      logger.warn('추출된 데이터가 없습니다');
      return [];
    }

    logger.info(`${rowCount}개 행 데이터 처리 중...`);

    const rows: Record<string, unknown>[] = [];

    for (let i = 0; i < rowCount; i++) {
      const row: Record<string, unknown> = {};

      for (const column of schema.columns) {
        const columnResult = columnResults.get(column.name);
        
        if (!columnResult) {
          logger.warn(`컬럼 '${column.name}'의 결과가 없습니다`);
          row[column.name] = null;
          continue;
        }

        // 해당 행의 값 가져오기 (없으면 null)
        const value = i < columnResult.values.length ? columnResult.values[i] : null;

        // 필수 컬럼 검증
        if (column.required && (value === null || value === undefined || value === '')) {
          const errorMsg = `필수 컬럼 '${column.name}'의 ${i + 1}번째 행 값이 비어있습니다`;
          logger.warn(errorMsg);
          // 필수 컬럼이 비어있어도 데이터는 추가하되, null로 표시
        }

        // 타입 변환
        row[column.name] = this.convertValue(value, column.type);
      }

      rows.push(row);
    }

    return rows;
  }

  /**
   * 값 타입 변환
   */
  private convertValue(value: unknown, type: string): unknown {
    if (value === null || value === undefined) {
      return null;
    }

    if (type === 'string') {
      return String(value).trim();
    }

    if (type === 'number') {
      const num = Number(value);
      return isNaN(num) ? null : num;
    }

    if (type === 'boolean') {
      const str = String(value).toLowerCase().trim();
      return str === 'true' || str === '1' || str === 'yes' || str === 'y';
    }

    if (type === 'date') {
      const date = new Date(String(value));
      return isNaN(date.getTime()) ? null : date.toISOString().split('T')[0]; // YYYY-MM-DD 형식
    }

    return value;
  }

  /**
   * 스키마 유효성 검증
   */
  validateSchema(schema: TableSchema): void {
    if (!schema.tableName || schema.tableName.trim().length === 0) {
      throw new ValidationError('테이블 이름이 필요합니다');
    }

    if (!schema.columns || schema.columns.length === 0) {
      throw new ValidationError('최소 하나의 컬럼이 필요합니다');
    }

    // 컬럼 이름 중복 검사
    const columnNames = schema.columns.map(col => col.name);
    const duplicates = columnNames.filter((name, index) => columnNames.indexOf(name) !== index);
    if (duplicates.length > 0) {
      throw new ValidationError(`중복된 컬럼 이름: ${duplicates.join(', ')}`);
    }

    // 각 컬럼의 소스 검증
    for (const column of schema.columns) {
      if (!column.source) {
        throw new ValidationError(`컬럼 '${column.name}'의 소스가 정의되지 않았습니다`);
      }

      // 소스 타입별 검증
      switch (column.source.type) {
        case 'web':
          if (!column.source.url || !column.source.selector) {
            throw new ValidationError(`컬럼 '${column.name}': 웹 소스에 URL과 선택자가 필요합니다`);
          }
          break;
        
        case 'image':
          if (!column.source.path) {
            throw new ValidationError(`컬럼 '${column.name}': 이미지 소스에 경로가 필요합니다`);
          }
          break;
        
        case 'video':
          if (!column.source.path) {
            throw new ValidationError(`컬럼 '${column.name}': 영상 소스에 경로가 필요합니다`);
          }
          break;
      }
    }
  }
}



