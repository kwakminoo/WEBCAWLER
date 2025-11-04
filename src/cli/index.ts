#!/usr/bin/env node

import { Command } from 'commander';
import { TableSchema } from '../config/schema.js';
import { WebCrawler } from '../crawlers/web/WebCrawler.js';
import { ImageCrawler } from '../crawlers/image/ImageCrawler.js';
import { VideoCrawler } from '../crawlers/video/VideoCrawler.js';
import { DataProcessor } from '../processors/DataProcessor.js';
import { CSVWriter } from '../processors/CSVWriter.js';
import { promptTableSchema } from './prompts/schema.js';
import { logger } from '../utils/logger.js';
import { ColumnResult } from '../config/schema.js';

const program = new Command();

program
  .name('datacrawler')
  .description('범용 데이터 크롤링 도구 - 웹, 이미지, 영상에서 데이터 수집')
  .version('1.0.0');

program
  .command('interactive')
  .alias('i')
  .description('대화형 모드로 크롤링 시작')
  .action(async () => {
    try {
      await runCrawling();
    } catch (error) {
      logger.error('크롤링 실패', error);
      process.exit(1);
    }
  });

// 기본 명령어 (인자 없으면 interactive 실행)
program
  .action(async () => {
    try {
      await runCrawling();
    } catch (error) {
      logger.error('크롤링 실패', error);
      process.exit(1);
    }
  });

async function runCrawling() {
  console.log('🚀 DataCrawler 시작\n');

  // 1. 스키마 정의
  const schema = await promptTableSchema();

  console.log('\n📊 크롤링 시작...\n');

  // 2. 크롤러 초기화
  const webCrawler = new WebCrawler();
  const imageCrawler = new ImageCrawler();
  const videoCrawler = new VideoCrawler();

  // 3. 데이터 처리기 초기화
  const dataProcessor = new DataProcessor();
  dataProcessor.validateSchema(schema);

  // 4. 각 컬럼별로 크롤링 실행
  const columnResults = new Map<string, ColumnResult>();

  for (const column of schema.columns) {
    console.log(`\n📌 컬럼 처리 중: ${column.name} (${column.source.type})`);

      try {
        let crawler: WebCrawler | ImageCrawler | VideoCrawler;
        if (column.source.type === 'web') {
          crawler = webCrawler;
        } else if (column.source.type === 'image') {
          crawler = imageCrawler;
        } else if (column.source.type === 'video') {
          crawler = videoCrawler;
        } else {
          throw new Error(`지원하지 않는 소스 타입: ${(column.source as any).type}`);
        }

        const results = await crawler.crawl(column.source);

      // 결과 변환
      const values: unknown[] = [];
      const errors: string[] = [];

      for (const result of results) {
        if (result.success) {
          values.push((result.data as any).value);
        } else {
          errors.push(result.error || '알 수 없는 오류');
          values.push(null); // 실패한 경우 null 추가
        }
      }

      columnResults.set(column.name, {
        columnName: column.name,
        values,
        errors,
      });

      if (errors.length > 0) {
        logger.warn(`${column.name}: ${errors.length}개 오류 발생`);
        errors.forEach(err => logger.warn(`  - ${err}`));
      } else {
        logger.info(`${column.name}: ${values.length}개 데이터 추출 완료`);
      }
    } catch (error) {
      logger.error(`컬럼 '${column.name}' 처리 실패`, error);
      columnResults.set(column.name, {
        columnName: column.name,
        values: [],
        errors: [error instanceof Error ? error.message : String(error)],
      });
    }
  }

  // 5. 리소스 정리
  try {
    await webCrawler.cleanup();
    await imageCrawler.cleanup();
  } catch (error) {
    logger.warn('리소스 정리 중 오류 발생', error);
  }

  // 6. 데이터 병합 및 CSV 생성
  console.log('\n📝 CSV 파일 생성 중...\n');

  try {
    const rows = dataProcessor.processResults(schema, columnResults);

    if (rows.length === 0) {
      console.log('⚠️  추출된 데이터가 없습니다.');
      return;
    }

    const csvWriter = new CSVWriter();
    const outputPath = await csvWriter.write(schema, rows);

    console.log('\n✅ 크롤링 완료!');
    console.log(`📁 출력 파일: ${outputPath}`);
    console.log(`📊 총 ${rows.length}개 행 생성\n`);
  } catch (error) {
    logger.error('CSV 생성 실패', error);
    throw error;
  }
}

// 프로그램 실행
program.parse();


