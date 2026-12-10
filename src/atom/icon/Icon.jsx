import React from "react";

const PATHS = {
  briefcase: (<><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" /><path d="M2 13h20" /></>),
  graduation: (<><path d="M22 9L12 4 2 9l10 5 10-5z" /><path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5" /><path d="M22 9v5" /></>),
  users: (<><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5" /><path d="M16 5.2a3.5 3.5 0 0 1 0 5.9" /><path d="M18.5 15.3c1.6.8 2.7 2.4 3 4.7" /></>),
  sparkles: (<><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" /><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" /></>),
  mail: (<><rect x="2" y="4" width="20" height="16" rx="2" /><path d="M22 7l-10 6L2 7" /></>),
  linkedin: (<><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 11v5" /><circle cx="8" cy="8" r="0.5" fill="currentColor" /><path d="M12 16v-5" /><path d="M12 13.5c0-1.4 1-2.5 2.3-2.5S16.5 12 16.5 13.8V16" /></>),
  whatsapp: (<><path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.4A8.5 8.5 0 1 1 21 11.5z" /><path d="M9 9.5c.5 2.5 3 5 5.5 5.5l1.5-1.5 2.5 1c-.3 1.7-1.7 2.5-3.5 2C10.5 15.3 7.7 12.5 7.5 8c-.1-1.8.8-3.2 2.5-3.5l1 2.5L9.5 8.5z" strokeWidth="1.6" /></>),
  search: (<><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></>),
  x: (<><path d="M18 6L6 18" /><path d="M6 6l12 12" /></>),
  play: (<><path d="M6 4l14 8-14 8z" fill="currentColor" stroke="none" /></>),
  bookmark: (<><path d="M6 3h12v18l-6-4.5L6 21z" /></>),
  eye: (<><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="3" /></>),
  list: (<><path d="M8 6h13M8 12h13M8 18h13" /><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01" /></>),
  message: (<><path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.4A8.5 8.5 0 1 1 21 11.5z" /></>),
  book: (<><path d="M12 6c-1.5-1.6-3.8-2.5-8-2.5v14c4.2 0 6.5.9 8 2.5 1.5-1.6 3.8-2.5 8-2.5v-14c-4.2 0-6.5.9-8 2.5z" /><path d="M12 6v14" /></>),
  chevronLeft: (<><path d="M15 5l-7 7 7 7" /></>),
  chevronRight: (<><path d="M9 5l7 7-7 7" /></>),
  user: (<><circle cx="12" cy="8" r="4" /><path d="M4 21c1-3.6 4-5.5 8-5.5s7 1.9 8 5.5" /></>),
  settings: (<><circle cx="12" cy="12" r="3.2" /><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1" /></>),
  home: (<><path d="M3 11l9-8 9 8" /><path d="M5 9.5V21h14V9.5" /><path d="M9.5 21v-6h5v6" /></>),
  download: (<><path d="M12 3v12" /><path d="M6 11l6 6 6-6" /><path d="M4 21h16" /></>),
  flame: (<><path d="M12 22c4.4 0 7-2.8 7-6.5 0-3-2-5.5-3.5-7C14 6.8 13 5 13 2c-3 2-5 4.5-5 7-1-.5-1.8-1.3-2.3-2.5C4.7 8.2 5 10 5 12c0 5 3 10 7 10z" /></>),
};

const Icon = ({ name, size = 22, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {PATHS[name] || null}
  </svg>
);

export default Icon;
