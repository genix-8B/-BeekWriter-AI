import React from 'react';

const StrikethroughIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" {...props}>
    <path fillRule="evenodd" d="M4 10a.75.75 0 01.75-.75h10.5a.75.75 0 010 1.5H4.75A.75.75 0 014 10z" clipRule="evenodd" />
    <path fillRule="evenodd" d="M5.003 4.336c.27-.406.726-.686 1.254-.686h7.486c.528 0 .984.28 1.254.686.27.407.368.91.265 1.396-.102.485-.378.91-.78 1.218-.403.308-.916.45-1.474.45h-2.52V9h.992a1 1 0 011 1v.5a.5.5 0 01-.5.5h-5.984a.5.5 0 01-.5-.5V10a1 1 0 011-1h.992V7.4h-2.52c-.558 0-1.071-.142-1.474-.45-.402-.308-.678-.733-.78-1.218-.103-.486-.005-.99.265-1.396zM8.5 6.4h3V7.4h-3V6.4z" clipRule="evenodd" />
  </svg>
);

export default StrikethroughIcon;
