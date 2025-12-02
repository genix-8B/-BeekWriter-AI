import React from 'react';

const CopyIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
        <path fillRule="evenodd" d="M10.5 3A2.25 2.25 0 008.25 5.25v13.5A2.25 2.25 0 0010.5 21h8.25a2.25 2.25 0 002.25-2.25V5.25A2.25 2.25 0 0018.75 3h-8.25zm-2.25 2.25a.75.75 0 000 1.5h.75v12h-.75a.75.75 0 000 1.5h.75a2.25 2.25 0 002.25-2.25V5.25a2.25 2.25 0 00-2.25-2.25h-.75z" clipRule="evenodd" />
        <path d="M15 6.75a.75.75 0 01.75-.75h.75a.75.75 0 01.75.75v.75a.75.75 0 01-1.5 0v-.75a.75.75 0 01-.75-.75z" />
    </svg>
);

export default CopyIcon;
