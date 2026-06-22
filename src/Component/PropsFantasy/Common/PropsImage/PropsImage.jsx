import React, { useEffect, useState } from 'react';
import LazyImage from 'LazyImage';
import { Utilities } from 'Utilities/Utilities';
const PropsImage = ({ alt = '', src,isPlayerImage, ...props }) => {
const isPropsDark = Utilities.propsDarkThemeStatus();
    
      return(
        <div className={`props-player-image-container ${isPlayerImage?'player-image':""} ${isPropsDark?'dark-theme':''}`}>
        <LazyImage src={src}/>
        </div>
      )
    
}

export default PropsImage;