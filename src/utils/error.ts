export class CrawlerError extends Error {
  constructor(
    message: string,
    public code: string,
    public source?: string,
  ) {
    super(message);
    this.name = 'CrawlerError';
  }
}

export class ValidationError extends CrawlerError {
  constructor(message: string, source?: string) {
    super(message, 'VALIDATION_ERROR', source);
    this.name = 'ValidationError';
  }
}

export class ExtractionError extends CrawlerError {
  constructor(message: string, source?: string) {
    super(message, 'EXTRACTION_ERROR', source);
    this.name = 'ExtractionError';
  }
}

export class FileError extends CrawlerError {
  constructor(message: string, source?: string) {
    super(message, 'FILE_ERROR', source);
    this.name = 'FileError';
  }
}



