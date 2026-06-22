import { useEffect } from 'react';
const { REACT_APP_CUSTOM_FONT_NAME, REACT_APP_CUSTOM_FONT_FILENAME, REACT_APP_CUSTOM_FONT_SIZE } = process.env
const useCustomFont = () => {
  const customFontName = REACT_APP_CUSTOM_FONT_NAME;
  const loadCustomFont = () => {
    const font = new FontFace(customFontName, `url(/webfonts/${REACT_APP_CUSTOM_FONT_FILENAME}.woff2)`);
    font.load().then(() => {
      document.fonts.add(font);
      document.documentElement.style.setProperty('--custom-font-family', `'${customFontName}'`);
      document.documentElement.style.setProperty('--custom-font-size', `${REACT_APP_CUSTOM_FONT_SIZE || 71.45}%`);
    }).catch((err) => {
      console.error(`Failed to load ${customFontName}:`, err);
    });
  };
  useEffect(() => {
    if (customFontName) {
      loadCustomFont()
    }
  }, [customFontName]);
};
export default useCustomFont;