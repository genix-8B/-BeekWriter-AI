import React from 'react';

const UnderlineIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" {...props}>
    <path d="M5 15.5a.5.5 0 00.5.5h9a.5.5 0 000-1h-9a.5.5 0 00-.5.5z" />
    <path d="M6 4v6.5a4 4 0 108 0V4h-1.5v6.5a2.5 2.5 0 11-5 0V4H6z" />
  </svg>
);

export default UnderlineIcon;
