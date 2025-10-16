const puppeteer = require('puppeteer');
const fs = require('fs');

async function parseCategory(categoryUrl) {
    const browser = await puppeteer.launch({
        headless: false,
        defaultViewport: null,
        executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
        enableExtensions: true
    });

    try {
        const page = await browser.newPage();
        await page.goto(categoryUrl, { waitUntil: 'networkidle2' });
        
        await page.waitForTimeout(5000);
        
        await page.evaluate(() => {
            window.scrollTo(0, document.body.scrollHeight);
        });
        
        await page.waitForTimeout(3000);

        const products = await page.evaluate(() => {
            const products = [];
            
            const productLinks = document.querySelectorAll('a[href*="/product/"]');
            console.log(`Найдено ссылок на товары: ${productLinks.length}`);
            
            productLinks.forEach((link, index) => {
                try {
                    const product = {};
                    
                    const parentElement = link.closest('div, article, section');
                    if (!parentElement) return;
                    
                    product.link = link.href;
                    
                    const nameElement = link.querySelector('span, div, h3, h4, p') || 
                                      parentElement.querySelector('span, div, h3, h4, p');
                    
                    if (nameElement && nameElement.textContent.trim()) {
                        product.name = nameElement.textContent.trim();
                    } else if (link.textContent.trim()) {
                        product.name = link.textContent.trim();
                    }
                    
                    const priceElement = parentElement.querySelector('[class*="price"], [data-testid*="price"], .price');
                    if (priceElement && priceElement.textContent.trim()) {
                        const priceText = priceElement.textContent.replace(/[^\d.,]/g, '').replace(',', '.');
                        const price = parseFloat(priceText);
                        if (!isNaN(price) && price > 0) {
                            product.price = price;
                        }
                    }
                    
                    const oldPriceElement = parentElement.querySelector('[class*="old"], [class*="crossed"], .old-price');
                    if (oldPriceElement && oldPriceElement.textContent.trim()) {
                        const priceText = oldPriceElement.textContent.replace(/[^\d.,]/g, '').replace(',', '.');
                        const price = parseFloat(priceText);
                        if (!isNaN(price) && price > 0) {
                            product.priceOld = price;
                        }
                    }
                    
                    const ratingElement = parentElement.querySelector('[class*="rating"], [class*="star"], .rating');
                    if (ratingElement && ratingElement.textContent.trim()) {
                        const ratingText = ratingElement.textContent.replace(/[^\d.,]/g, '').replace(',', '.');
                        const rating = parseFloat(ratingText);
                        if (!isNaN(rating) && rating > 0) {
                            product.rating = rating;
                        }
                    }
                    
                    const reviewElement = parentElement.querySelector('[class*="review"], [class*="comment"], .review-count');
                    if (reviewElement && reviewElement.textContent.trim()) {
                        const reviewText = reviewElement.textContent.replace(/[^\d]/g, '');
                        const reviewCount = parseInt(reviewText);
                        if (!isNaN(reviewCount) && reviewCount > 0) {
                            product.reviewCount = reviewCount;
                        }
                    }
                    
                    if (product.name && product.name.length > 3) {
                        products.push(product);
                    }
                } catch (error) {
                    console.error(`Ошибка при парсинге товара ${index}:`, error);
                }
            });
            
            return products;
        });

        await browser.close();

        if (products.length === 0) {
            console.log('Товары не найдены');
            return;
        }

        const productText = products.map(product => {
            let text = `Название товара: ${product.name || 'Не указано'}\n`;
            text += `Ссылка на страницу товара: ${product.link || 'Не указано'}\n`;
            text += `Рейтинг: ${product.rating || 'Не указано'}\n`;
            text += `Количество отзывов: ${product.reviewCount || 'Не указано'}\n`;
            text += `Цена: ${product.price || 'Не указано'}\n`;
            text += `Акционная цена: ${product.priceOld ? product.price : 'Нет'}\n`;
            text += `Цена до акции: ${product.priceOld || 'Нет'}\n`;
            
            if (product.priceOld && product.price) {
                const discount = Math.round(((product.priceOld - product.price) / product.priceOld) * 100);
                text += `Размер скидки: ${discount}%\n`;
            } else {
                text += `Размер скидки: Нет\n`;
            }
            
            return text;
        }).join('\n\n');

        fs.writeFileSync('products-api.txt', productText);
        console.log(`Найдено товаров: ${products.length}`);
        console.log('Данные сохранены в products-api.txt');

    } catch (error) {
        console.error('Ошибка при парсинге категории:', error);
    } finally {
        await browser.close();
    }
}

const args = process.argv.slice(2);
if (args.length !== 1) {
    console.error('Использование: node simple-api-parser.js <URL_категории>');
    process.exit(1);
}

const categoryUrl = args[0];
parseCategory(categoryUrl);
