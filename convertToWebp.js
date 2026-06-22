import fs from 'fs/promises';  // Using fs/promises for async file handling
import path from 'path';
import sharp from 'sharp';

const inputFolder = './input-images';  // Folder containing the input images
const outputFolder = './output-webp';  // Folder for saving the WebP images

// Ensure the output folder exists (create if not)
async function ensureOutputFolderExists() {
  try {
    await fs.mkdir(outputFolder, { recursive: true });
  } catch (err) {
    console.error('Error creating output folder:', err);
  }
}

// Convert image to WebP format
async function convertImageToWebp(file) {
  const inputFilePath = path.join(inputFolder, file);
  const outputFilePath = path.join(outputFolder, `${path.parse(file).name}.webp`);

  try {
    await sharp(inputFilePath)
      .webp({ quality: 80 })  // Adjust quality as needed
      .toFile(outputFilePath);
  } catch (err) {
    console.error(`Error converting file ${file}:`, err);
  }
}

// Main function to handle the conversion process
async function convertImagesInFolder() {
  try {
    const files = await fs.readdir(inputFolder); // Read files from input folder

    await ensureOutputFolderExists(); // Ensure output folder exists

    // Convert each file in the input folder
    await Promise.all(files.map((file) => convertImageToWebp(file)));
  } catch (err) {
    console.error('Error reading input folder or converting images:', err);
  }
}

// Run the conversion process
convertImagesInFolder();
