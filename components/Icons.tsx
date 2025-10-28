import React from 'react';

const iconProps = {
  className: "w-5 h-5",
  viewBox: "0 0 20 20",
  fill: "currentColor"
};

export const MicrophoneIcon: React.FC = () => (
  <svg {...iconProps} xmlns="http://www.w3.org/2000/svg">
    <path d="M7 4a3 3 0 016 0v6a3 3 0 11-6 0V4z" />
    <path d="M5.5 4.5a.5.5 0 011 0v5.75A3.75 3.75 0 0010.25 14h-.5A3.75 3.75 0 006 10.25V4.5zM10 15a4 4 0 004-4h1a5 5 0 01-4.858 5H11v1.143a.5.5 0 01-1 0V16h-.142A5 5 0 015 11h1a4 4 0 004 4z" />
  </svg>
);

export const StopIcon: React.FC = () => (
  <svg {...iconProps} xmlns="http://www.w3.org/2000/svg">
    <path fillRule="evenodd" d="M4.5 4.5A.5.5 0 004 5v10a.5.5 0 00.5.5h10a.5.5 0 00.5-.5V5a.5.5 0 00-.5-.5h-10z" clipRule="evenodd" />
  </svg>
);

export const PrintIcon: React.FC = () => (
  <svg {...iconProps} xmlns="http://www.w3.org/2000/svg">
    <path fillRule="evenodd" d="M5 4h10a2 2 0 012 2v3h-2V7a1 1 0 00-1-1H6a1 1 0 00-1 1v2H3V6a2 2 0 012-2zM3 10h14v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5zm3 2a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1z" clipRule="evenodd" />
  </svg>
);

export const TrashIcon: React.FC = () => (
    <svg {...iconProps} xmlns="http://www.w3.org/2000/svg">
        <path fillRule="evenodd" d="M6.5 4.5a.5.5 0 01.5-.5h6a.5.5 0 010 1H7a.5.5 0 01-.5-.5zM8 4a1.5 1.5 0 00-1.5 1.5v1h7V5.5A1.5 1.5 0 0012 4H8z" />
        <path d="M8 6.5A.5.5 0 018.5 6h3a.5.5 0 010 1h-3a.5.5 0 01-.5-.5zM4 6a.5.5 0 01.5.5v9a.5.5 0 00.5.5h10a.5.5 0 00.5-.5v-9a.5.5 0 011 0v9A1.5 1.5 0 0115.5 17h-10A1.5 1.5 0 014 15.5v-9a.5.5 0 01.5-.5z" />
    </svg>
);

export const ExportIcon: React.FC = () => (
  <svg {...iconProps} xmlns="http://www.w3.org/2000/svg">
    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
  </svg>
);

export const KeyIcon: React.FC = () => (
    <svg {...iconProps} xmlns="http://www.w3.org/2000/svg" >
        <path fillRule="evenodd" d="M11.5 8.5a1.5 1.5 0 10-3 0 1.5 1.5 0 003 0zM10 12a3.5 3.5 0 110-7 3.5 3.5 0 010 7z" />
        <path d="M10 12.5a.5.5 0 00-1 0V14h-1a.5.5 0 000 1h.5v.5a.5.5 0 001 0V15h.5a.5.5 0 000-1H10v-1.5z" />
        <path fillRule="evenodd" d="M13.82 6.146a.5.5 0 01.707 0l2.5 2.5a.5.5 0 010 .708l-2.5 2.5a.5.5 0 01-.707-.708L15.617 9.5l-1.798-1.798a.5.5 0 010-.707l-.59-.59a.5.5 0 01-.707 0L10 9.086l-1.03-1.03a.5.5 0 010-.707l2.5-2.5a.5.5 0 01.707 0l1.643 1.643zM4.18 13.854a.5.5 0 01-.707 0l-2.5-2.5a.5.5 0 010-.708l2.5-2.5a.5.5 0 01.707.708L2.383 10.5l1.798 1.798a.5.5 0 010 .707l.59.59a.5.5 0 01.707 0L8 11.914l1.03 1.03a.5.5 0 010 .707l-2.5 2.5a.5.5 0 01-.707 0L4.18 13.854z" clipRule="evenodd" />
    </svg>
);

export const UserCircleIcon: React.FC = () => (
  <svg className="w-8 h-8" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-5.5-2.5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0zM10 12a5.99 5.99 0 00-4.793 2.39A6.483 6.483 0 0010 16.5a6.483 6.483 0 004.793-2.11A5.99 5.99 0 0010 12z" clipRule="evenodd" />
  </svg>
);