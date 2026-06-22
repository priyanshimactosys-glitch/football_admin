const fs = require('fs');
const path = require('path');
const colors = require('colors');

// Function to recursively get all .js and .jsx files in a directory
function getAllFiles(dirPath, arrayOfFiles) {
    const files = fs.readdirSync(dirPath);

    arrayOfFiles = arrayOfFiles || [];

    files.forEach((file) => {
        if (fs.statSync(path.join(dirPath, file)).isDirectory()) {
            arrayOfFiles = getAllFiles(path.join(dirPath, file), arrayOfFiles);
        } else if (file.endsWith('.js') || file.endsWith('.jsx')) {
            arrayOfFiles.push(path.join(dirPath, file));
        }
    });

    return arrayOfFiles;
}

// Function to check if the src attribute value is a string and not a function or method
function checkSrcValues(fileContent, filePath, relativeDir) {
    const imgTagRegex = /<img\s+[^>]*src\s*=\s*{([^}]*)}/gi;
    let match;

    // Split the file content into lines
    const lines = fileContent.split('\n');

    const errors = [];

    while ((match = imgTagRegex.exec(fileContent)) !== null) {
        const srcValue = match[1].trim();
        const lineIndex = fileContent.substring(0, match.index).split('\n').length - 1;

        const isFunction =
            /^\s*(\(\s*.*\s*\)\s*=>)/.test(srcValue) ||
            /^\s*function\s*\(/.test(srcValue) ||
            /^[a-zA-Z_$][0-9a-zA-Z_$]*\s*\(/.test(srcValue) ||
            /[()]/.test(srcValue);

        if (isFunction) {
            const relativePath = path.relative(relativeDir, filePath);
            errors.push(
                `\n${colors.cyan(relativePath)}\n\n${colors.red(relativePath)}:${colors.yellow(lineIndex + 1)}\n\n${colors.green(srcValue)}`
            );
        }
    }
    return errors;
}

describe('Check all .js and .jsx files for <img> src attributes', () => {
    const projectDirectory = path.resolve(__dirname, './src'); // Change to your source directory

    getAllFiles(projectDirectory).forEach((filePath) => {
        it(`should have valid string src attributes in ${filePath}`, () => {
            const fileContent = fs.readFileSync(filePath, 'utf8');
            const errors = checkSrcValues(fileContent, filePath, projectDirectory);

            if (errors.length > 0) {
                errors.forEach((error) => console.error(error));
                // Fail the test if there are any errors
                throw new Error(`Errors found in ${path.relative(projectDirectory, filePath)}`);
            }
        });
    });
});
