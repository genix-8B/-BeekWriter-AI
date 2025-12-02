import React from 'react';

const WipeInIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" {...props}>
    <path d="M2 4.25A2.25 2.25 0 014.25 2h11.5A2.25 2.25 0 0118 4.25v11.5A2.25 2.25 0 0115.75 18H4.25A2.25 2.25 0 012 15.75V4.25z" />
    <path d="M8 2h1.5v16H8V2z" fill="white" opacity="0.6" />
    <path d="M3 6.25a.75.75 0 01.75-.75H7v1.5H3.75a.75.75 0 01-.75-.75z" />
    <path d="M3 10a.75.75 0 01.75-.75H7v1.5H3.75A.75.75 0 013 10z" />
    <path d="M3 13.75a.75.75 0 01.75-.75H7v1.5H3.75a.75.75 0 01-.75-.75z" />
  </svg>
);

export default WipeInIcon;
