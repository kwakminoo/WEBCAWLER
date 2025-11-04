#!/usr/bin/env node

/**
 * 설치 상태 확인 스크립트
 */

import { execSync } from 'child_process';

console.log('🔍 설치 상태 확인 중...\n');

// 1. Node.js 패키지 확인
console.log('📦 Node.js 패키지:');
try {
  await import('playwright');
  console.log('  ✅ Playwright - 설치됨');
} catch {
  console.log('  ❌ Playwright - 설치 안 됨 (npm install 필요)');
}

try {
  await import('tesseract.js');
  console.log('  ✅ Tesseract.js - 설치됨');
} catch {
  console.log('  ❌ Tesseract.js - 설치 안 됨 (npm install 필요)');
}

try {
  await import('fluent-ffmpeg');
  console.log('  ✅ fluent-ffmpeg - 설치됨');
} catch {
  console.log('  ❌ fluent-ffmpeg - 설치 안 됨 (npm install 필요)');
}

try {
  await import('commander');
  console.log('  ✅ commander - 설치됨');
} catch {
  console.log('  ❌ commander - 설치 안 됨 (npm install 필요)');
}

try {
  await import('inquirer');
  console.log('  ✅ inquirer - 설치됨');
} catch {
  console.log('  ❌ inquirer - 설치 안 됨 (npm install 필요)');
}

// 2. 시스템 도구 확인
console.log('\n🛠️  시스템 도구:');

try {
  execSync('ffmpeg -version', { stdio: 'ignore' });
  console.log('  ✅ FFmpeg - 설치됨');
} catch {
  console.log('  ❌ FFmpeg - 설치 안 됨');
  console.log('     설치 방법: https://ffmpeg.org/download.html');
}

try {
  execSync('python -m whisper --help', { stdio: 'ignore' });
  console.log('  ✅ Whisper - 설치됨');
} catch {
  try {
    execSync('whisper --help', { stdio: 'ignore' });
    console.log('  ✅ Whisper - 설치됨');
  } catch {
    console.log('  ❌ Whisper - 설치 안 됨');
    console.log('     설치 방법: pip install openai-whisper');
  }
}

console.log('\n✅ 확인 완료!');

