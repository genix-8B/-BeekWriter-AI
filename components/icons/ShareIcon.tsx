import React from 'react';

const ShareIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path fillRule="evenodd" d="M15.75 4.5a3 3 0 013 3v10.5a3 3 0 01-3 3h-9a3 3 0 01-3-3V7.5a3 3 0 013-3h9zm-9 1.5A1.5 1.5 0 005.25 7.5v10.5a1.5 1.5 0 001.5 1.5h9a1.5 1.5 0 001.5-1.5V7.5a1.5 1.5 0 00-1.5-1.5h-9z" clipRule="evenodd" />
    <path d="M12 1.5a.75.75 0 01.75.75V.75a.75.75 0 010 1.5V.75a.75.75 0 01-.75.75h-.75a.75.75 0 01-.75-.75V3a.75.75 0 01.75-.75h.75z" transform="rotate(90 12 1.5)" />
    <path d="M12 1.5a.75.75 0 01.75.75V.75a.75.75 0 010 1.5V.75a.75.75 0 01-.75.75h-.75a.75.75 0 01-.75-.75V3a.75.75 0 01.75-.75h.75z" transform="rotate(-60 12 1.5)" />
    <path d="M12 1.5a.75.75 0 01.75.75V.75a.75.75 0 010 1.5V.75a.75.75 0 01-.75.75h-.75a.75.75 0 01-.75-.75V3a.75.75 0 01.75-.75h.75z" transform="rotate(60 12 1.5)" />
    <path d="M12 1.5a.75.75 0 01.75.75v3a.75.75 0 01-1.5 0v-3a.75.75 0 01.75-.75z" />
  </svg>
);

export default ShareIcon;
