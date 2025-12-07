#!/usr/bin/env node

/**
 * Asset optimization script
 * Processes images from assets-raw/ and outputs optimized versions to src/assets/
 */

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const SOURCE_DIR = path.join(__dirname, '../assets-raw');
const OUTPUT_DIR = path.join(__dirname, '../src/assets');

// Image optimization settings
const SETTINGS = {
    preview: {
        width: 800,
        quality: 85,
        format: 'webp',
    },
    pattern: {
        width: 1200,
        quality: 90,
        format: 'jpeg',
    },
};

async function processImage(inputPath, outputPath, settings) {
    const ext = path.extname(outputPath).toLowerCase();
    const outputFormat = settings.format || (ext === '.png' ? 'png' : 'jpeg');

    let pipeline = sharp(inputPath);

    if (settings.width) {
        pipeline = pipeline.resize(settings.width, null, {
            fit: 'inside',
            withoutEnlargement: true,
        });
    }

    if (outputFormat === 'jpeg' || outputFormat === 'jpg') {
        pipeline = pipeline.jpeg({ quality: settings.quality || 85 });
    } else if (outputFormat === 'webp') {
        pipeline = pipeline.webp({ quality: settings.quality || 85 });
    } else if (outputFormat === 'png') {
        pipeline = pipeline.png({ quality: settings.quality || 85 });
    }

    await pipeline.toFile(outputPath);
}

async function getAllImageFiles(dir, fileList = []) {
    const files = fs.readdirSync(dir);
    
    for (const file of files) {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        
        if (stat.isDirectory()) {
            getAllImageFiles(filePath, fileList);
        } else if (/\.(jpg|jpeg|png|webp)$/i.test(file)) {
            fileList.push(filePath);
        }
    }
    
    return fileList;
}

async function processDirectory() {
    console.log('🖼️  Processing images...\n');

    if (!fs.existsSync(SOURCE_DIR)) {
        console.error(`❌ Source directory not found: ${SOURCE_DIR}`);
        console.log('📁 Creating assets-raw directory...');
        fs.mkdirSync(SOURCE_DIR, { recursive: true });
        console.log('✅ Created assets-raw/. Place your raw images there.\n');
        return;
    }

    if (!fs.existsSync(OUTPUT_DIR)) {
        fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    }

    const imageFiles = await getAllImageFiles(SOURCE_DIR);

    if (imageFiles.length === 0) {
        console.log('ℹ️  No images found in assets-raw/ or its subdirectories\n');
        return;
    }

    let processed = 0;
    let skipped = 0;

    for (const inputPath of imageFiles) {
        const relativePath = path.relative(SOURCE_DIR, inputPath);
        const file = path.basename(inputPath);
        const fileName = path.parse(file).name;

        // Determine settings based on filename pattern
        let settings = SETTINGS.pattern;
        let outputExt = '.jpg';

        if (file.includes('_preview')) {
            settings = SETTINGS.preview;
            outputExt = '.webp';
        }

        const outputFile = fileName + outputExt;
        const outputPath = path.join(OUTPUT_DIR, outputFile);

        try {
            // Check if output is newer than input
            if (fs.existsSync(outputPath)) {
                const inputStats = fs.statSync(inputPath);
                const outputStats = fs.statSync(outputPath);

                if (outputStats.mtime > inputStats.mtime) {
                    console.log(`⏭️  ${relativePath} → ${outputFile} (already up to date)`);
                    skipped++;
                    continue;
                }
            }

            await processImage(inputPath, outputPath, settings);
            const inputSize = fs.statSync(inputPath).size;
            const outputSize = fs.statSync(outputPath).size;
            const reduction = ((1 - outputSize / inputSize) * 100).toFixed(1);

            console.log(`✅ ${relativePath} → ${outputFile} (${reduction}% smaller)`);
            processed++;
        } catch (error) {
            console.error(`❌ Error processing ${relativePath}:`, error.message);
        }
    }

    console.log(`\n📊 Processed: ${processed}, Skipped: ${skipped}, Total: ${imageFiles.length}\n`);
}

processDirectory().catch(console.error);
