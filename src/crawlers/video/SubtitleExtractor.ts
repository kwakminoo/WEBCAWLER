import ffmpeg from 'fluent-ffmpeg';
import type { FfprobeData } from 'fluent-ffmpeg';
import { existsSync } from 'fs';
import { readFile } from 'fs/promises';
import { logger } from '../../utils/logger.js';
import { FileError, ExtractionError } from '../../utils/error.js';
import { normalizePath } from '../../utils/file.js';

export interface SubtitleInfo {
  language: string;
  codec: string;
  index: number;
}

export class SubtitleExtractor {
  /**
   * 영상 파일에서 자막 스트림 정보 추출
   */
  async getSubtitleStreams(videoPath: string): Promise<SubtitleInfo[]> {
    return new Promise((resolve, reject) => {
      const normalizedPath = normalizePath(videoPath);

      if (!existsSync(normalizedPath)) {
        reject(new FileError(`영상 파일을 찾을 수 없습니다: ${videoPath}`, videoPath));
        return;
      }

      ffmpeg.ffprobe(normalizedPath, (err: Error | null, metadata: FfprobeData) => {
        if (err) {
          reject(new ExtractionError(`영상 정보 추출 실패: ${err.message}`, videoPath));
          return;
        }

        const subtitles: SubtitleInfo[] = [];
        
        if (metadata.streams) {
          metadata.streams.forEach((stream: any, index: number) => {
            if (stream.codec_type === 'subtitle') {
              subtitles.push({
                language: stream.tags?.language || 'unknown',
                codec: stream.codec_name || 'unknown',
                index: stream.index || index,
              });
            }
          });
        }

        resolve(subtitles);
      });
    });
  }

  /**
   * 특정 언어의 자막 추출
   */
  async extractSubtitle(
    videoPath: string,
    outputPath: string,
    language: string = 'ko'
  ): Promise<string> {
    const normalizedPath = normalizePath(videoPath);
    const normalizedOutput = normalizePath(outputPath);

    if (!existsSync(normalizedPath)) {
      throw new FileError(`영상 파일을 찾을 수 없습니다: ${videoPath}`, videoPath);
    }

    return new Promise((resolve, reject) => {
      logger.debug(`자막 추출 중: ${videoPath} → ${outputPath} (언어: ${language})`);

      ffmpeg(normalizedPath)
        .outputOptions([
          '-map', `0:s:m:language:${language}`, // 특정 언어의 자막 스트림 선택
          '-c:s', 'srt', // SRT 형식으로 출력
        ])
        .output(normalizedOutput)
        .on('end', async () => {
          try {
            const content = await readFile(normalizedOutput, 'utf-8');
            logger.debug('자막 추출 완료');
            resolve(content);
          } catch (error) {
            reject(new ExtractionError('자막 파일 읽기 실패', outputPath));
          }
        })
        .on('error', (err: Error) => {
          logger.error('자막 추출 실패', err);
          // 특정 언어를 찾지 못한 경우, 첫 번째 자막 스트림 사용 시도
          if (err.message.includes('Stream map')) {
            logger.warn(`언어 ${language}의 자막을 찾을 수 없음. 첫 번째 자막 스트림 사용 시도...`);
            this.extractFirstSubtitle(normalizedPath, normalizedOutput)
              .then(resolve)
              .catch(reject);
          } else {
            reject(new ExtractionError(`자막 추출 실패: ${err.message}`, videoPath));
          }
        })
        .run();
    });
  }

  /**
   * 첫 번째 자막 스트림 추출 (언어 지정 실패 시)
   */
  private async extractFirstSubtitle(
    videoPath: string,
    outputPath: string
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      ffmpeg(videoPath)
        .outputOptions([
          '-map', '0:s:0', // 첫 번째 자막 스트림
          '-c:s', 'srt',
        ])
        .output(outputPath)
        .on('end', async () => {
          try {
            const content = await readFile(outputPath, 'utf-8');
            resolve(content);
          } catch (error) {
            reject(new ExtractionError('자막 파일 읽기 실패', outputPath));
          }
        })
        .on('error', (err: Error) => {
          reject(new ExtractionError(`자막 추출 실패: ${err.message}`, videoPath));
        })
        .run();
    });
  }

  /**
   * SRT 파일을 순수 텍스트로 변환
   */
  parseSrtToText(srtContent: string): string {
    // SRT 형식: 시간 코드와 번호 제거, 텍스트만 추출
    const lines = srtContent.split('\n');
    const textLines: string[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // 빈 줄 스킵
      if (!line) continue;
      
      // 숫자만 있는 줄 (자막 번호) 스킵
      if (/^\d+$/.test(line)) continue;
      
      // 시간 코드 스킵 (예: 00:00:00,000 --> 00:00:01,000)
      if (/^\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->\s*\d{2}:\d{2}:\d{2}[,.]\d{3}/.test(line)) continue;
      
      // 나머지는 텍스트로 간주
      if (line && !line.match(/^\d+$/)) {
        textLines.push(line);
      }
    }

    return textLines.join(' ').replace(/\s+/g, ' ').trim();
  }
}

