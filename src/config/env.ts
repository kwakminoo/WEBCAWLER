import dotenv from 'dotenv';
import { existsSync } from 'fs';
import ffmpeg from 'fluent-ffmpeg';

dotenv.config();

// FFmpeg 경로 설정 (한글 경로 지원)
const ffmpegPath = process.env.FFMPEG_PATH || 'C:\\Users\\kwakm\\OneDrive\\Desktop\\오픈소스 파일\\ffmpeg-8.0-essentials_build\\bin\\ffmpeg.exe';
const ffprobePath = process.env.FFPROBE_PATH || 'C:\\Users\\kwakm\\OneDrive\\Desktop\\오픈소스 파일\\ffmpeg-8.0-essentials_build\\bin\\ffprobe.exe';

// FFmpeg 경로 설정 (파일이 존재하는 경우에만)
if (existsSync(ffmpegPath)) {
  ffmpeg.setFfmpegPath(ffmpegPath);
}
if (existsSync(ffprobePath)) {
  ffmpeg.setFfprobePath(ffprobePath);
}

export const env = {
  whisperModel: process.env.WHISPER_MODEL || 'base',
  nodeEnv: process.env.NODE_ENV || 'development',
  ffmpegPath: ffmpegPath,
  ffprobePath: ffprobePath,
} as const;



