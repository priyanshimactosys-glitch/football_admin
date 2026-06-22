import { print, process, path, dotenv, fs } from './utilities.js';

const addCustomFonts = function (env) {
    console.log(env.REACT_APP_CUSTOM_FONT_NAME);
    
    // let _theme =
    //     `$primary-color: ${env.REACT_APP_PRIMARY_COLOR};\n$primary-footer-bg: ${env.REACT_APP_PRIMARY_FOOTER_BG || '#28282d'};`
    // fs.writeFile("src/_theme.scss", _theme, function (err) {
    //     if (err) {
    //         return console.log(error(err));
    //     }
    // });
}

try {
    addCustomFonts(process.env)
} catch (error) {
    
}