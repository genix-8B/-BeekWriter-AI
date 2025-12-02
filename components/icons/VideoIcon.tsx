import React from 'react';

const VideoIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M4.5 4.5a3 3 0 00-3 3v9a3 3 0 003 3h15a3 3 0 003-3v-9a3 3 0 00-3-3h-15zM19.5 19.5a1.5 1.5 0 001.5-1.5v-2.25a1.5 1.5 0 00-3 0v2.25a1.5 1.5 0 001.5 1.5zM19.5 6a1.5 1.5 0 011.5 1.5v2.25a1.5 1.5 0 01-3 0V7.5A1.5 1.5 0 0119.5 6zM4.5 19.5a1.5 1.5 0 01-1.5-1.5v-2.25a1.5 1.5 0 013 0v2.25a1.5 1.5 0 01-1.5 1.5zM4.5 6a1.5 1.5 0 00-1.5 1.5v2.25a1.5 1.5 0 003 0V7.5A1.5 1.5 0 004.5 6z" />
    <path d="M8.25 9.75h7.5a.75.75 0 010 1.5h-7.5a.75.75 0 010-1.5zm0 3h7.5a.75.75 0 010 1.5h-7.5a.75.75 0 010-1.5z" />
  </svg>
);

export default VideoIcon;
