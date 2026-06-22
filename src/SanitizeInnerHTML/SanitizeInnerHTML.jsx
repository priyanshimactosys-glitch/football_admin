import React from 'react';
import DOMPurify from 'dompurify';

const SanitizeInnerHTML = ({ __html = '', Element = 'div', className = '', handleClick = () => {} }) => {
    return (
        <Element
            onClick={handleClick}
            className={className}
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(__html) }}
        />
    );
};

export default SanitizeInnerHTML;
