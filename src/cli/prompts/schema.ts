import inquirer from 'inquirer';
import { TableSchema, Column, SourceType } from '../../config/schema.js';

export async function promptTableSchema(): Promise<TableSchema> {
  console.log('\n📋 테이블 스키마 정의\n');

  // 1. 테이블 이름
  const { tableName } = await inquirer.prompt([
    {
      type: 'input',
      name: 'tableName',
      message: '테이블 이름을 입력하세요:',
      validate: (input: string) => {
        if (!input.trim()) {
          return '테이블 이름은 필수입니다';
        }
        return true;
      },
    },
  ]);

  // 2. 컬럼 추가
  const columns: Column[] = [];
  let addMoreColumns = true;

  while (addMoreColumns) {
    console.log(`\n현재 컬럼: ${columns.length}개`);
    
    const column = await promptColumn(columns.length + 1);
    columns.push(column);

    const { continueAdding } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'continueAdding',
        message: '다른 컬럼을 추가하시겠습니까?',
        default: true,
      },
    ]);

    addMoreColumns = continueAdding;
  }

  // 3. 출력 경로
  const { outputPath } = await inquirer.prompt([
    {
      type: 'input',
      name: 'outputPath',
      message: 'CSV 출력 파일 경로 (Enter 시 기본 경로 사용):',
      default: `./output/${tableName}_${Date.now()}.csv`,
    },
  ]);

  return {
    tableName,
    columns,
    outputPath: outputPath || undefined,
  };
}

async function promptColumn(index: number): Promise<Column> {
  console.log(`\n--- 컬럼 ${index} ---`);

  const { name, type, required, description } = await inquirer.prompt([
    {
      type: 'input',
      name: 'name',
      message: '컬럼 이름:',
      validate: (input: string) => {
        if (!input.trim()) {
          return '컬럼 이름은 필수입니다';
        }
        if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(input)) {
          return '컬럼 이름은 영문자, 숫자, 언더스코어만 사용할 수 있습니다';
        }
        return true;
      },
    },
    {
      type: 'list',
      name: 'type',
      message: '데이터 타입:',
      choices: [
        { name: '문자열 (string)', value: 'string' },
        { name: '숫자 (number)', value: 'number' },
        { name: '불린 (boolean)', value: 'boolean' },
        { name: '날짜 (date)', value: 'date' },
      ],
      default: 'string',
    },
    {
      type: 'confirm',
      name: 'required',
      message: '필수 컬럼인가요?',
      default: false,
    },
    {
      type: 'input',
      name: 'description',
      message: '컬럼 설명 (선택):',
    },
  ]);

  // 소스 타입 선택
  const sourceType = await promptSourceType();

  const source = await promptSource(sourceType);

  return {
    name,
    type: type as 'string' | 'number' | 'boolean' | 'date',
    required,
    description: description || undefined,
    source,
  };
}

async function promptSourceType(): Promise<SourceType> {
  const { sourceType } = await inquirer.prompt([
    {
      type: 'list',
      name: 'sourceType',
      message: '데이터 소스 타입:',
      choices: [
        { name: '🌐 웹 페이지 (URL)', value: 'web' },
        { name: '🖼️ 이미지 파일 (OCR)', value: 'image' },
        { name: '🎬 영상 파일 (자막/음성)', value: 'video' },
      ],
    },
  ]);

  return sourceType as SourceType;
}

async function promptSource(sourceType: SourceType) {
  switch (sourceType) {
    case 'web': {
      const answers = await inquirer.prompt([
        {
          type: 'input',
          name: 'url',
          message: '웹 페이지 URL:',
          validate: (input: string) => {
            try {
              new URL(input);
              return true;
            } catch {
              return '올바른 URL을 입력하세요';
            }
          },
        },
        {
          type: 'input',
          name: 'selector',
          message: 'CSS 선택자 또는 XPath:',
          validate: (input: string) => {
            if (!input.trim()) {
              return '선택자는 필수입니다';
            }
            return true;
          },
        },
        {
          type: 'list',
          name: 'attribute',
          message: '추출할 속성:',
          choices: [
            { name: '텍스트 내용 (text)', value: 'text' },
            { name: 'HTML 내용 (html)', value: 'html' },
            { name: 'href 속성', value: 'href' },
            { name: 'src 속성', value: 'src' },
            { name: '기타 속성', value: 'custom' },
          ],
          default: 'text',
        },
      ]);

      let finalAttribute = answers.attribute;

      if (answers.attribute === 'custom') {
        const { customAttribute } = await inquirer.prompt([
          {
            type: 'input',
            name: 'customAttribute',
            message: '추출할 속성 이름:',
            validate: (input: string) => {
              if (!input.trim()) {
                return '속성 이름은 필수입니다';
              }
              return true;
            },
          },
        ]);
        finalAttribute = customAttribute;
      }

      const { multiple, waitForSelector } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'multiple',
          message: '여러 요소를 추출하나요?',
          default: false,
        },
        {
          type: 'input',
          name: 'waitForSelector',
          message: '대기할 선택자 (선택, 동적 로딩 대기용):',
        },
      ]);

      return {
        type: 'web' as const,
        url: answers.url,
        selector: answers.selector,
        attribute: finalAttribute,
        multiple: multiple || false,
        waitForSelector: waitForSelector || undefined,
      };
    }

    case 'image': {
      const { path, language } = await inquirer.prompt([
        {
          type: 'input',
          name: 'path',
          message: '이미지 파일 경로 (와일드카드 지원: *.jpg):',
          validate: (input: string) => {
            if (!input.trim()) {
              return '이미지 경로는 필수입니다';
            }
            return true;
          },
        },
        {
          type: 'input',
          name: 'language',
          message: 'OCR 언어 코드 (eng, kor, kor+eng 등):',
          default: 'eng',
        },
      ]);

      return {
        type: 'image' as const,
        path,
        language: language || 'eng',
      };
    }

    case 'video': {
      const { path, extractMethod, subtitleLanguage } = await inquirer.prompt([
        {
          type: 'input',
          name: 'path',
          message: '영상 파일 경로 (와일드카드 지원: *.mp4):',
          validate: (input: string) => {
            if (!input.trim()) {
              return '영상 경로는 필수입니다';
            }
            return true;
          },
        },
        {
          type: 'list',
          name: 'extractMethod',
          message: '추출 방법:',
          choices: [
            { name: '자막 우선, 없으면 음성 인식 (both)', value: 'both' },
            { name: '자막만 (subtitle)', value: 'subtitle' },
            { name: '음성 인식만 (speech)', value: 'speech' },
          ],
          default: 'both',
        },
        {
          type: 'input',
          name: 'subtitleLanguage',
          message: '자막/음성 언어 (ko, en 등):',
          default: 'ko',
        },
      ]);

      return {
        type: 'video' as const,
        path,
        extractMethod: extractMethod as 'both' | 'subtitle' | 'speech',
        subtitleLanguage: subtitleLanguage || 'ko',
      };
    }
  }
}

