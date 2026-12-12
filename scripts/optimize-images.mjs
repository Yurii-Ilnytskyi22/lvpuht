import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const IMAGE_DIRS = ['src/assets/images', 'public/images'];
const HTML_TARGETS = ['index.html', 'src/pages', 'src/partials'];
const MAX_WIDTH = 1920; // Обмежуємо занадто величезні фото (наприклад, 5248px)

async function walk(dir) {
  let results = [];
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        results = results.concat(await walk(fullPath));
      } else {
        results.push(fullPath);
      }
    }
  } catch {
    // Ігноруємо папку, якщо її не існує
  }
  return results;
}

// 1. Стискаємо важкі JPG/PNG на місці та створюємо .webp-копії
const dimensionsMap = new Map();
let savedBytes = 0;

for (const dir of IMAGE_DIRS) {
  const files = await walk(dir);
  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    if (!['.jpg', '.jpeg', '.png'].includes(ext)) continue;

    const originalBuffer = await fs.readFile(file);
    const meta = await sharp(originalBuffer).metadata();
    if (!meta.width || !meta.height) continue;

    const targetWidth = meta.width > MAX_WIDTH ? MAX_WIDTH : meta.width;
    const targetHeight = Math.round((meta.height * targetWidth) / meta.width);

    let pipeline = sharp(originalBuffer).rotate();
    if (meta.width > MAX_WIDTH) {
      pipeline = pipeline.resize({ width: MAX_WIDTH, withoutEnlargement: true });
    }

    const optimizedBuffer =
      ext === '.png'
        ? await pipeline.png({ compressionLevel: 9, palette: true }).toBuffer()
        : await pipeline.jpeg({ quality: 82, mozjpeg: true }).toBuffer();

    // Перезаписуємо оригінал лише якщо новий файл менший
    if (optimizedBuffer.length < originalBuffer.length) {
      savedBytes += originalBuffer.length - optimizedBuffer.length;
      await fs.writeFile(file, optimizedBuffer);
    }

    // Генеруємо .webp поруч
    const webpPath = file.replace(/\.(jpe?g|png)$/i, '.webp');
    await sharp(optimizedBuffer).webp({ quality: 80 }).toFile(webpPath);

    // Зберігаємо розміри за ключами виду "/src/assets/images/..." та "/images/..."
    const normalized = '/' + file.replace(/\\/g, '/').replace(/^public\//, '');
    dimensionsMap.set(normalized, { width: targetWidth, height: targetHeight });
  }
}

console.log(`Оптимізовано зображень: ${dimensionsMap.size}. Зекономлено: ${(savedBytes / 1024 / 1024).toFixed(2)} МБ.`);

// 2. Безпечно додаємо width, height та loading="lazy" у HTML, де їх ще немає
let htmlFiles = [];
for (const target of HTML_TARGETS) {
  if (target.endsWith('.html')) {
    htmlFiles.push(target);
  } else {
    const found = await walk(target);
    htmlFiles = htmlFiles.concat(found.filter((f) => f.endsWith('.html')));
  }
}

let updatedTags = 0;

for (const htmlFile of htmlFiles) {
  let content = await fs.readFile(htmlFile, 'utf8');
  let changed = false;

  content = content.replace(/<img\b[^>]*>/gi, (tag) => {
    const srcMatch = tag.match(/\bsrc=["']([^"']+)["']/i);
    if (!srcMatch) return tag;

    const src = srcMatch[1];
    const dims = dimensionsMap.get(src);
    if (!dims) return tag;

    let newTag = tag;

    if (!/\bwidth\s*=/i.test(newTag) && !/\bheight\s*=/i.test(newTag)) {
      newTag = newTag.replace(/\s*\/?>$/, (end) => ` width="${dims.width}" height="${dims.height}"${end}`);
      changed = true;
      updatedTags++;
    }

    if (!/\bloading\s*=/i.test(newTag) && !/\bfetchpriority\s*=\s*["']high["']/i.test(newTag)) {
      newTag = newTag.replace(/\s*\/?>$/, (end) => ` loading="lazy" decoding="async"${end}`);
      changed = true;
    }

    return newTag;
  });

  if (changed) {
    await fs.writeFile(htmlFile, content, 'utf8');
  }
}

console.log(`Оновлено тегів <img> у HTML: ${updatedTags}`);