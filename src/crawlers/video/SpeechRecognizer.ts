import { exec } from 'child_process';
import { promisify } from 'util';
import { existsSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import { writeFile, unlink } from 'fs/promises';
import { logger } from '../../utils/logger.js';
import { FileError, ExtractionError } from '../../utils/error.js';
import { normalizePath } from '../../utils/file.js';
import { env } from '../../config/env.js';

const execAsync = promisify(exec);

export class SpeechRecognizer {
  private whisperModel: string;

  constructor(model: string = 'base') {
    this.whisperModel = model;
  }

  /**
   * Whisper가 설치되어 있는지 확인
   */
  async checkWhisperInstalled(): Promise<boolean> {
    try {
      await execAsync('whisper --version');
      return true;
    } catch {
      // whisper 명령어가 없으면 python -m whisper 시도
      try {
        await execAsync('python -m whisper --version');
        return true;
      } catch {
        return false;
      }
    }
  }

  /**
   * 영상에서 오디오 추출
   */
  private async extractAudio(videoPath: string, outputPath: string): Promise<string> {
    const ffmpeg = (await import('fluent-ffmpeg')).default;
    
    return new Promise((resolve, reject) => {
      ffmpeg(videoPath)
        .output(outputPath)
        .outputOptions(['-ac', '1', '-ar', '16000']) // 모노, 16kHz (Whisper 권장)
        .on('end', () => {
          logger.debug(`오디오 추출 완료: ${outputPath}`);
          resolve(outputPath);
        })
        .on('error', (err: Error) => {
          reject(new ExtractionError(`오디오 추출 실패: ${err.message}`, videoPath));
        })
        .run();
    });
  }

  /**
   * Whisper를 사용한 음성 인식
   */
  async transcribe(videoPath: string, language: string = 'ko'): Promise<string> {
    const normalizedPath = normalizePath(videoPath);

    if (!existsSync(normalizedPath)) {
      throw new FileError(`영상 파일을 찾을 수 없습니다: ${videoPath}`, videoPath);
    }

    const whisperInstalled = await this.checkWhisperInstalled();
    if (!whisperInstalled) {
      throw new ExtractionError(
        'Whisper가 설치되어 있지 않습니다. 설치 방법: pip install openai-whisper',
        videoPath
      );
    }

    // 임시 오디오 파일 생성
    const tempAudioPath = join(tmpdir(), `audio_${Date.now()}.wav`);
    
    try {
      // 1. 오디오 추출
      logger.info('오디오 추출 중...');
      await this.extractAudio(normalizedPath, tempAudioPath);

      // 2. Whisper 실행
      logger.info(`Whisper 음성 인식 중... (모델: ${this.whisperModel}, 언어: ${language})`);
      
      let whisperCommand: string;
      try {
        // whisper 명령어 시도
        await execAsync('whisper --version');
        whisperCommand = 'whisper';
      } catch {
        // python -m whisper 사용
        whisperCommand = 'python -m whisper';
      }

      const { stdout, stderr } = await execAsync(
        `${whisperCommand} "${tempAudioPath}" --model ${this.whisperModel} --language ${language} --output_format txt`
      );

      // 3. 결과 파일 읽기 (Whisper는 입력 파일과 같은 이름의 .txt 파일 생성)
      const outputTxtPath = tempAudioPath.replace('.wav', '.txt');
      const transcript = await require('fs/promises').readFile(outputTxtPath, 'utf-8');
      
      // 4. 임시 파일 정리
      await unlink(tempAudioPath).catch(() => {});
      await unlink(outputTxtPath).catch(() => {});
      
      logger.info('음성 인식 완료');
      return transcript.trim();
    } catch (error) {
      // 임시 파일 정리
      await unlink(tempAudioPath).catch(() => {});
      
      const errorMessage = error instanceof Error ? error.message : String(error);
      throw new ExtractionError(`음성 인식 실패: ${errorMessage}`, videoPath);
    }
  }
}

