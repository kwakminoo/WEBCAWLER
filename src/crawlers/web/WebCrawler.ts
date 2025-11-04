import { chromium, Browser, Page } from 'playwright';
import { BaseCrawler } from '../base/BaseCrawler.js';
import { WebSource, ColumnSource } from '../../config/schema.js';
import { logger } from '../../utils/logger.js';
import { CrawlerError } from '../../utils/error.js';

export class WebCrawler extends BaseCrawler {
  private browser: Browser | null = null;

  async initialize() {
    if (!this.browser) {
      logger.info('Playwright 브라우저 초기화 중...');
      this.browser = await chromium.launch({
        headless: true,
      });
    }
  }

  async cleanup() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      logger.debug('브라우저 종료');
    }
  }

  protected async extract(source: ColumnSource): Promise<unknown[]> {
    if (source.type !== 'web') {
      throw new CrawlerError('WebCrawler는 web 소스만 처리할 수 있습니다', 'INVALID_SOURCE');
    }

    await this.initialize();
    const webSource = source as WebSource;

    if (!this.browser) {
      throw new CrawlerError('브라우저가 초기화되지 않았습니다', 'BROWSER_NOT_INITIALIZED');
    }

    const page = await this.browser.newPage();
    
    try {
      logger.debug(`페이지 로드: ${webSource.url}`);
      await page.goto(webSource.url, { waitUntil: 'networkidle' });

      // 선택자 대기 (지정된 경우)
      if (webSource.waitForSelector) {
        await page.waitForSelector(webSource.waitForSelector, { timeout: 10000 });
      }

      // 여러 요소 추출
      if (webSource.multiple) {
        const elements = await page.locator(webSource.selector).all();
        const values: unknown[] = [];

        for (const element of elements) {
          const value = await this.extractElementValue(element, webSource.attribute || 'text');
          if (value !== null && value !== undefined) {
            values.push(value);
          }
        }

        return values;
      } 
      // 단일 요소 추출
      else {
        const element = page.locator(webSource.selector).first();
        const value = await this.extractElementValue(element, webSource.attribute || 'text');
        return value !== null && value !== undefined ? [value] : [];
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      throw new CrawlerError(`웹 크롤링 실패: ${errorMessage}`, 'WEB_CRAWL_FAILED', webSource.url);
    } finally {
      await page.close();
    }
  }

  private async extractElementValue(element: any, attribute: string): Promise<string | null> {
    try {
      if (attribute === 'text') {
        const text = await element.textContent();
        return text?.trim() || null;
      } else if (attribute === 'html') {
        return await element.innerHTML();
      } else {
        // 다른 속성 (href, src, data-* 등)
        const value = await element.getAttribute(attribute);
        return value || null;
      }
    } catch {
      return null;
    }
  }

  protected getSourceIdentifier(source: ColumnSource, index: number): string {
    if (source.type === 'web') {
      return `${source.url}#${index}`;
    }
    return `web-${index}`;
  }
}



