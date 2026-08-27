import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };

const base = (p: P) => {
  const { size = 20, ...rest } = p;
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    ...rest,
  };
};

/* Logo : aiguille + fil */
export const IconNeedle = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 20 17.5 6.5" />
    <circle cx="19" cy="5" r="2.4" />
    <path d="M19 7.6c2.6 2.4 3.2 6 .8 9.4" strokeDasharray="1 3" />
  </svg>
);

export const IconScissors = (p: P) => (
  <svg {...base(p)}>
    <circle cx="6" cy="6.5" r="2.6" />
    <circle cx="6" cy="17.5" r="2.6" />
    <path d="M8.3 7.9 20 19M8.3 16.1 20 5M13.3 12l1.2 1.1" />
  </svg>
);

export const IconTape = (p: P) => (
  <svg {...base(p)}>
    <path d="M3 9h12.5A4.5 4.5 0 0 1 20 13.5V18H7a4 4 0 0 1-4-4V9Z" />
    <path d="M3 9V7.5A2.5 2.5 0 0 1 5.5 5H9" />
    <path d="M8 18v-2.6M12 18v-2.6M16 18v-2.6" />
  </svg>
);

export const IconCamera = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 8.5h2.6l1.5-2.3h7.8l1.5 2.3H20a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18v-8A1.5 1.5 0 0 1 4 8.5Z" />
    <circle cx="12" cy="13.4" r="3.4" />
    <circle cx="18.2" cy="11" r="0.4" fill="currentColor" stroke="none" />
  </svg>
);

export const IconWhatsApp = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 20.8l4.6-1.2A8.8 8.8 0 1 0 12 3.2Z" />
    <path
      d="M9 8.4c-.7 2.8 3.4 7.3 6.4 6.6l.9-1.7-2.2-1.3-1.1.7c-1-.5-2-1.5-2.5-2.5l.7-1.1-1.3-2.2L9 8.4Z"
      fill="currentColor"
      stroke="none"
    />
  </svg>
);

export const IconFranc = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="8.4" />
    <path d="M9.6 16.4V8.2h5.4M9.6 12h4.2" />
  </svg>
);

export const IconBell = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 10a6 6 0 0 1 12 0c0 4 1.5 5.4 2 6H4c.5-.6 2-2 2-6Z" />
    <path d="M10 19a2.2 2.2 0 0 0 4 0" />
  </svg>
);

export const IconGrid = (p: P) => (
  <svg {...base(p)}>
    <rect x="3.5" y="3.5" width="7" height="7" rx="1.4" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="1.4" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="1.4" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="1.4" />
  </svg>
);

export const IconHanger = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 8.5a2.2 2.2 0 1 0-2.2-2.2" />
    <path d="M12 8.5 3.6 14.4A1.6 1.6 0 0 0 4.5 17.3h15a1.6 1.6 0 0 0 .9-2.9L12 8.5Z" />
  </svg>
);

export const IconUsers = (p: P) => (
  <svg {...base(p)}>
    <circle cx="9" cy="8.5" r="3.2" />
    <path d="M3.5 19.5c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" />
    <path d="M15.5 5.8a3.2 3.2 0 0 1 0 5.4M17.6 14.9c1.6.8 2.6 2.4 2.9 4.6" />
  </svg>
);

export const IconPlus = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const IconCheck = (p: P) => (
  <svg {...base(p)}>
    <path d="m4.5 12.5 5 5L19.5 7" />
  </svg>
);

export const IconX = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const IconChevron = (p: P) => (
  <svg {...base(p)}>
    <path d="m8.5 5 7 7-7 7" />
  </svg>
);

export const IconChevronDown = (p: P) => (
  <svg {...base(p)}>
    <path d="m5 8.5 7 7 7-7" />
  </svg>
);

export const IconArrow = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 12h15M13 5.5l6.5 6.5-6.5 6.5" />
  </svg>
);

export const IconSearch = (p: P) => (
  <svg {...base(p)}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m15.5 15.5 4.5 4.5" />
  </svg>
);

export const IconCalendar = (p: P) => (
  <svg {...base(p)}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
    <path d="M3.5 9.5h17M8 3v4M16 3v4" />
  </svg>
);

export const IconTrash = (p: P) => (
  <svg {...base(p)}>
    <path d="M4.5 6.5h15M9.5 6.5V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v1.5M6.5 6.5 7.3 19a1.8 1.8 0 0 0 1.8 1.7h5.8A1.8 1.8 0 0 0 16.7 19l.8-12.5M10 10.5v6M14 10.5v6" />
  </svg>
);

export const IconDownload = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 4v10.5M7.5 10.5 12 15l4.5-4.5M4.5 19.5h15" />
  </svg>
);

export const IconRefresh = (p: P) => (
  <svg {...base(p)}>
    <path d="M4.5 12a7.5 7.5 0 0 1 13-5.1L20 9.5M20 4.5v5h-5M19.5 12a7.5 7.5 0 0 1-13 5.1L4 14.5M4 19.5v-5h5" />
  </svg>
);

export const IconAlert = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 4 2.8 19.5h18.4L12 4Z" />
    <path d="M12 10v4M12 16.8v.2" />
  </svg>
);

export const IconSpark = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 3.5c.6 3.8 2.7 5.9 6.5 6.5-3.8.6-5.9 2.7-6.5 6.5-.6-3.8-2.7-5.9-6.5-6.5 3.8-.6 5.9-2.7 6.5-6.5Z" />
    <path d="M18.5 15.5c.3 1.7 1.3 2.7 3 3-1.7.3-2.7 1.3-3 3-.3-1.7-1.3-2.7-3-3 1.7-.3 2.7-1.3 3-3Z" />
  </svg>
);

export const IconPhone = (p: P) => (
  <svg {...base(p)}>
    <path d="M7.8 4.5H5.6A1.6 1.6 0 0 0 4 6.2 15.8 15.8 0 0 0 17.8 20a1.6 1.6 0 0 0 1.7-1.6v-2.2a1.3 1.3 0 0 0-.9-1.3l-2.6-.8a1.3 1.3 0 0 0-1.4.4l-.7.9a11.6 11.6 0 0 1-4.6-4.6l.9-.7a1.3 1.3 0 0 0 .4-1.4l-.8-2.6a1.3 1.3 0 0 0-1.3-.9Z" />
  </svg>
);

export const IconFabric = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 5.5c2.6 0 2.6 2 5.2 2s2.6-2 5.2-2 2.6 2 5.6 2v11c-3 0-3-2-5.6-2s-2.6 2-5.2 2-2.6-2-5.2-2v-11Z" />
    <path d="M9.2 7.5v11M14.4 5.7v11" strokeDasharray="2 2.6" />
  </svg>
);

export const IconEye = (p: P) => (
  <svg {...base(p)}>
    <path d="M2.8 12S6.5 5.8 12 5.8 21.2 12 21.2 12 17.5 18.2 12 18.2 2.8 12 2.8 12Z" />
    <circle cx="12" cy="12" r="2.8" />
  </svg>
);

export const IconSpool = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 4.5h12M6 19.5h12M8 4.5v2.2c0 1 .8 1.6 1.7 1.9a8 8 0 0 1 0 6.8c-.9.3-1.7.9-1.7 1.9v2.2M16 4.5v2.2c0 1-.8 1.6-1.7 1.9a8 8 0 0 0 0 6.8c.9.3 1.7.9 1.7 1.9v2.2" />
    <path d="M10 10.5h4M10 13.5h4" strokeDasharray="1.5 2" />
  </svg>
);

export const IconStar = (p: P) => (
  <svg {...base(p)} fill="currentColor" stroke="none">
    <path d="m12 3.6 2.5 5.2 5.7.7-4.2 3.9 1.1 5.6L12 16.2 6.9 19l1.1-5.6-4.2-3.9 5.7-.7L12 3.6Z" />
  </svg>
);

export const IconMenu = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 7h16M4 12h16M4 17h10" />
  </svg>
);

export const IconClock = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="8.4" />
    <path d="M12 7.5V12l3 2.2" />
  </svg>
);

export const IconEdit = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 20h4.5L20 8.5a2.1 2.1 0 0 0-3-3L5.5 17 4 20Z" />
    <path d="m14.5 7 3 3" />
  </svg>
);
