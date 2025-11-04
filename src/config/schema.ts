import { z } from 'zod';

// 소스 타입 정의
export const SourceTypeSchema = z.enum(['web', 'image', 'video']);

export const WebSourceSchema = z.object({
  type: z.literal('web'),
  url: z.string().url(),
  selector: z.string(), // CSS 선택자 또는 XPath
  waitForSelector: z.string().optional(), // 로딩 대기 선택자
  attribute: z.string().optional(), // 추출할 속성 (text, href, src 등, 기본값: text)
  multiple: z.boolean().optional().default(false), // 여러 요소 추출 여부
});

export const ImageSourceSchema = z.object({
  type: z.literal('image'),
  path: z.string(), // 이미지 파일 경로 (와일드카드 지원: *.jpg)
  language: z.string().optional().default('eng'), // OCR 언어 (eng, kor, kor+eng 등)
});

export const VideoSourceSchema = z.object({
  type: z.literal('video'),
  path: z.string(), // 영상 파일 경로
  extractMethod: z.enum(['subtitle', 'speech', 'both']).optional().default('both'), // 자막 우선, 없으면 음성
  subtitleLanguage: z.string().optional().default('ko'), // 자막 언어
});

export const ColumnSourceSchema = z.discriminatedUnion('type', [
  WebSourceSchema,
  ImageSourceSchema,
  VideoSourceSchema,
]);

export const ColumnSchema = z.object({
  name: z.string().min(1),
  type: z.enum(['string', 'number', 'boolean', 'date']).default('string'),
  required: z.boolean().optional().default(false),
  source: ColumnSourceSchema,
  description: z.string().optional(),
});

export const TableSchemaSchema = z.object({
  tableName: z.string().min(1),
  columns: z.array(ColumnSchema).min(1),
  outputPath: z.string().optional(),
});

export type SourceType = z.infer<typeof SourceTypeSchema>;
export type WebSource = z.infer<typeof WebSourceSchema>;
export type ImageSource = z.infer<typeof ImageSourceSchema>;
export type VideoSource = z.infer<typeof VideoSourceSchema>;
export type ColumnSource = z.infer<typeof ColumnSourceSchema>;
export type Column = z.infer<typeof ColumnSchema>;
export type TableSchema = z.infer<typeof TableSchemaSchema>;

// 크롤링 결과 타입
export interface CrawlResult {
  success: boolean;
  data: Record<string, unknown>;
  error?: string;
  source?: string; // 소스 정보 (URL, 파일 경로 등)
}

// 컬럼별 크롤링 결과
export interface ColumnResult {
  columnName: string;
  values: unknown[];
  errors: string[];
}



