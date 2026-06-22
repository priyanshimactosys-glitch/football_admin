const fs = require('fs');
const path = require('path');
const dotenv = require("dotenv");
const process = require("process");

const generateFontFace = function (fontName, fontFileName) {
    const fontWeight = fontFileName.includes('Bold') ? 'bold' : 'normal';
    const fontStyle = fontFileName.includes('Italic') ? 'italic' : 'normal';
    const baseFileName = path.basename(fontFileName, path.extname(fontFileName));
    return `
@font-face {
    font-family: '${fontName}';
    src: url('/webfonts/${baseFileName}.woff2') format('woff2'),
         url('/webfonts/${baseFileName}.woff') format('woff'),
         url('/webfonts/${baseFileName}.ttf') format('truetype');
    font-weight: ${fontWeight};
    font-style: ${fontStyle};
    font-display: swap;
}`;
};

// Async function to get @font-face rules
const getFontface = async (env, fontsDir) => {
    try {
        const dirExists = await fs.promises.stat(fontsDir).then(stat => stat.isDirectory()).catch(() => false);
        if (!dirExists) {
            return '';
        }

        const files = await fs.promises.readdir(fontsDir);
        const woffFiles = files.filter(file => path.extname(file) === '.woff');

        if (!env.REACT_APP_CUSTOM_FONT_NAME) return '';

        return woffFiles.map(file => generateFontFace(env.REACT_APP_CUSTOM_FONT_NAME, file)).join('\n');
    } catch (err) {
        throw new Error('Error reading font files: ' + err.message);
    }
};

module.exports = function (grunt) {
    grunt.registerTask('env-to-scss', 'Generate SCSS variables from ENV', function () {
        const done = this.async();
        const parentDir = path.resolve(process.cwd(), '..'),
        env_file = path.join(parentDir + '/.env');

        dotenv.config({ path: env_file });

        const env = process.env;
        const themeColor = env.REACT_APP_PRIMARY_COLOR || '#3498db';
        const footerBg = env.REACT_APP_PRIMARY_FOOTER_BG || '#28282d';
        const fontPath = env.REACT_APP_FONTS_PATH || '../fonts/';
        const fontsDir = `${parentDir}/public/webfonts`;
        
        getFontface(env, fontsDir)
            .then(fontFaces => {
                const scssContent =
`$primary-color: ${themeColor};
$primary-footer-bg: ${footerBg};
$font-path: "${fontPath}";${fontFaces !='' ? `\n${fontFaces};` : ''}`;

                fs.writeFileSync(`${parentDir}/src/_theme.scss`, scssContent);
                grunt.log.writeln('Generated _theme.scss with ENV variables and @font-face rules!');
                done();
            })
            .catch(err => {
                grunt.log.error('Error generating font-face SCSS:', err.message);
                done(false);
            });
    });
};
