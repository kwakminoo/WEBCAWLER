import { BaseCrawler } from '../base/BaseCrawler.js';
import { VideoSource, ColumnSource } from '../../config/schema.js';
import { logger } from '../../utils/logger.js';
import { CrawlerError } from '../../utils/error.js';
import { expandWildcardPath, normalizePath } from '../../utils/file.js';
import { existsSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import { SubtitleExtractor } from './SubtitleExtractor.js';
import { SpeechRecognizer } from './SpeechRecognizer.js';
import { env } from '../../config/env.js';

export class VideoCrawler extends BaseCrawler {
  private subtitleExtractor: SubtitleExtractor;
  private speechRecognizer: SpeechRecognizer;

  constructor() {
    super();
    this.subtitleExtractor = new SubtitleExtractor();
    this.speechRecognizer = new SpeechRecognizer(env.whisperModel);
  }

  protected async extract(source: ColumnSource): Promise<unknown[]> {
    if (source.type !== 'video') {
      throw new CrawlerError('VideoCrawler는 video 소스만 처리할 수 있습니다', 'INVALID_SOURCE');
    }

    const videoSource = source as VideoSource;
    const normalizedPath = normalizePath(videoSource.path);

    // 와일드카드 경로 확장
    const videoPaths = await expandWildcardPath(normalizedPath);

    if (videoPaths.length === 0) {
      throw new CrawlerError(`영상 파일을 찾을 수 없습니다: ${videoSource.path}`, 'FILE_NOT_FOUND', videoSource.path);
    }

    logger.info(`${videoPaths.length}개 영상 파일 발견`);

    const results: string[] = [];

    for (const videoPath of videoPaths) {
      try {
        if (!existsSync(videoPath)) {
          logger.warn(`파일을 찾을 수 없습니다: ${videoPath}`);
          results.push('');
          continue;
        }

        logger.debug(`영상 처리 중: ${videoPath}`);
        
        let transcript = '';

        // 추출 방법 결정
        const extractMethod = videoSource.extractMethod || 'both';

        // 1. 자막 추출 시도 (both 또는 subtitle인 경우)
        if (extractMethod === 'both' || extractMethod === 'subtitle') {
          try {
            const subtitleStreams = await this.subtitleExtractor.getSubtitleStreams(videoPath);
            
            if (subtitleStreams.length > 0) {
              logger.debug(`${subtitleStreams.length}개 자막 스트림 발견`);
              
              const tempSubtitlePath = join(tmpdir(), `subtitle_${Date.now()}.srt`);
              const srtContent = await this.subtitleExtractor.extractSubtitle(
                videoPath,
                tempSubtitlePath,
                videoSource.subtitleLanguage || 'ko'
              );
              
              transcript = this.subtitleExtractor.parseSrtToText(srtContent);
              
              // 임시 파일 삭제
              await require('fs/promises').unlink(tempSubtitlePath).catch(() => {});
              
              if (transcript.trim()) {
                logger.debug('자막 추출 성공');
                results.push(transcript);
                continue; // 자막 추출 성공하면 다음 파일로
              }
            }
          } catch (error) {
            logger.warn('자막 추출 실패, 음성 인식으로 전환', error);
          }
        }

        // 2. 음성 인식 시도 (both 또는 speech인 경우, 또는 자막 추출 실패 시)
        if (extractMethod === 'both' || extractMethod === 'speech' || !transcript) {
          try {
            logger.debug('음성 인식 시작...');
            transcript = await this.speechRecognizer.transcribe(
              videoPath,
              videoSource.subtitleLanguage || 'ko'
            );
            
            if (transcript.trim()) {
              logger.debug('음성 인식 성공');
              results.push(transcript);
            } else {
              logger.warn('음성 인식 결과가 비어있음');
              results.push('');
            }
          } catch (error) {
            logger.error('음성 인식 실패', error);
            results.push(''); // 실패 시 빈 문자열
          }
        } else {
          results.push(transcript);
        }
      } catch (error) {
        logger.error(`영상 처리 실패: ${videoPath}`, error);
        results.push('');
      }
    }

    return results;
  }

  protected getSourceIdentifier(source: ColumnSource, index: number): string {
    if (source.type === 'video') {
      const paths = source.path.includes('*') ? `pattern:${source.path}` : source.path;
      return `${paths}#${index}`;
    }
    return `video-${index}`;
  }
}



