import { createObjectCsvWriter } from 'csv-writer';
import { resolve } from 'path';
import { logger } from '../utils/logger.js';
import { FileError } from '../utils/error.js';
import { TableSchema } from '../config/schema.js';

export class CSVWriter {
  /**
   * 데이터를 CSV 파일로 저장
   */
  async write(
    schema: TableSchema,
    data: Record<string, unknown>[]
  ): Promise<string> {
    const outputPath = schema.outputPath || `./output/${schema.tableName}_${Date.now()}.csv`;
    const resolvedPath = resolve(outputPath);

    // 출력 디렉토리 생성 (필요한 경우)
    const pathParts = resolvedPath.split(/[/\\]/);
    pathParts.pop(); // 파일명 제거
    const dirPath = pathParts.join('/');
    
    if (dirPath) {
      try {
        await import('fs/promises').then(fs => 
          fs.mkdir(dirPath, { recursive: true })
        );
      } catch (error) {
        throw new FileError(`출력 디렉토리 생성 실패: ${dirPath}`, dirPath);
      }
    }

    // CSV 헤더 정의
    const csvHeaders = schema.columns.map(column => ({
      id: column.name,
      title: column.description || column.name,
    }));

    logger.info(`CSV 파일 생성 중: ${resolvedPath}`);

    try {
      const csvWriter = createObjectCsvWriter({
        path: resolvedPath,
        header: csvHeaders,
        encoding: 'utf8',
      });

      await csvWriter.writeRecords(data);
      
      logger.info(`CSV 파일 생성 완료: ${resolvedPath} (${data.length}개 행)`);
      return resolvedPath;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      throw new FileError(`CSV 파일 생성 실패: ${errorMessage}`, resolvedPath);
    }
  }
}



