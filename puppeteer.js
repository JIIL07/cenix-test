const puppeteer = require('puppeteer');
const fs = require('fs');

async function parseProductPage(productUrl, region) {
    const browser = await puppeteer.launch({
        headless: false,
        defaultViewport: null,
        args: ['--start-maximized'],
        executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
        enableExtensions: true
    });

    try {
        const page = await browser.newPage();
        
        await page.goto(productUrl, { waitUntil: 'networkidle2' });
        
        await page.waitForTimeout(2000);

        const regionSelector = 'button[data-testid="region-selector"], .region-selector, [class*="region"]';
        const regionButton = await page.$(regionSelector);
        
        if (regionButton) {
            await regionButton.click();
            await page.waitForTimeout(1000);
            
            const regionInput = await page.$('input[placeholder*="регион"], input[placeholder*="город"], input[data-testid*="region"]');
            if (regionInput) {
                await regionInput.type(region);
                await page.waitForTimeout(1000);
                
                const regionOption = await page.$x(`//div[contains(text(), "${region}")] | //li[contains(text(), "${region}")] | //span[contains(text(), "${region}")]`);
                if (regionOption.length > 0) {
                    await regionOption[0].click();
                    await page.waitForTimeout(2000);
                }
            }
        }

        await page.waitForSelector('[data-testid*="price"], .price, [class*="price"]', { timeout: 10000 });

        const productData = await page.evaluate(() => {
            const data = {};

            const priceSelectors = [
                '[data-testid*="price"]',
                '.price',
                '[class*="price"]',
                '.product-price',
                '.current-price'
            ];

            const oldPriceSelectors = [
                '[data-testid*="old-price"]',
                '.old-price',
                '.price-old',
                '[class*="old-price"]',
                '.crossed-price'
            ];

            const ratingSelectors = [
                '[data-testid*="rating"]',
                '.rating',
                '[class*="rating"]',
                '.product-rating',
                '.stars'
            ];

            const reviewSelectors = [
                '[data-testid*="review"]',
                '.review-count',
                '[class*="review"]',
                '.reviews-count',
                '.comments-count'
            ];

            for (const selector of priceSelectors) {
                const element = document.querySelector(selector);
                if (element && element.textContent.trim()) {
                    const priceText = element.textContent.replace(/[^\d.,]/g, '').replace(',', '.');
                    const price = parseFloat(priceText);
                    if (!isNaN(price) && price > 0) {
                        data.price = price;
                        break;
                    }
                }
            }

            for (const selector of oldPriceSelectors) {
                const element = document.querySelector(selector);
                if (element && element.textContent.trim()) {
                    const priceText = element.textContent.replace(/[^\d.,]/g, '').replace(',', '.');
                    const price = parseFloat(priceText);
                    if (!isNaN(price) && price > 0) {
                        data.priceOld = price;
                        break;
                    }
                }
            }

            for (const selector of ratingSelectors) {
                const element = document.querySelector(selector);
                if (element && element.textContent.trim()) {
                    const ratingText = element.textContent.replace(/[^\d.,]/g, '').replace(',', '.');
                    const rating = parseFloat(ratingText);
                    if (!isNaN(rating) && rating > 0) {
                        data.rating = rating;
                        break;
                    }
                }
            }

            for (const selector of reviewSelectors) {
                const element = document.querySelector(selector);
                if (element && element.textContent.trim()) {
                    const reviewText = element.textContent.replace(/[^\d]/g, '');
                    const reviewCount = parseInt(reviewText);
                    if (!isNaN(reviewCount) && reviewCount > 0) {
                        data.reviewCount = reviewCount;
                        break;
                    }
                }
            }

            return data;
        });

        await page.screenshot({ 
            path: 'screenshot.jpg', 
            fullPage: true,
            quality: 90
        });

        const productText = Object.entries(productData)
            .map(([key, value]) => `${key}=${value}`)
            .join('\n');

        fs.writeFileSync('product.txt', productText);

        console.log('Данные товара:');
        console.log(productText);
        console.log('Скриншот сохранен как screenshot.jpg');

    } catch (error) {
        console.error('Ошибка при парсинге:', error);
    } finally {
        await browser.close();
    }
}

const args = process.argv.slice(2);
if (args.length !== 2) {
    console.error('Использование: node puppeteer.js <URL_товара> "<регион>"');
    process.exit(1);
}

const [productUrl, region] = args;
parseProductPage(productUrl, region);
