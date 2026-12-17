import type { SVGProps } from "react";

/**
 * Line icons drawn in the spirit of SF Symbols (1.6px stroke, rounded caps).
 * Decorative by default; give the surrounding control an accessible name.
 */
type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Icon({ size = 16, children, ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {children}
    </svg>
  );
}

export const HomeIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3.5 9 10 3.5 16.5 9v7a1 1 0 0 1-1 1h-3.5v-5h-4v5H4.5a1 1 0 0 1-1-1Z" />
  </Icon>
);

export const PeopleIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="7.5" cy="7" r="2.75" />
    <path d="M2.5 16.5c.6-2.7 2.6-4.25 5-4.25s4.4 1.55 5 4.25" />
    <path d="M13 4.6a2.6 2.6 0 0 1 0 4.9M14.5 12.4c1.5.5 2.6 1.9 3 4.1" />
  </Icon>
);

export const PhoneIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5.2 2.8h2.3l1.2 3.4-1.6 1.1a9.4 9.4 0 0 0 5.6 5.6l1.1-1.6 3.4 1.2v2.3a1.6 1.6 0 0 1-1.7 1.6C9 16 4 11 3.6 4.5a1.6 1.6 0 0 1 1.6-1.7Z" />
  </Icon>
);

export const ChecklistIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m3 5 1.5 1.5L7 4M3 11l1.5 1.5L7 10M9.5 5.5H17M9.5 11.5H17M9.5 16H17M3.5 16h2" />
  </Icon>
);

export const FolderIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M2.75 5.5a1.5 1.5 0 0 1 1.5-1.5h3.3l1.7 1.75h6.5a1.5 1.5 0 0 1 1.5 1.5v7.25a1.5 1.5 0 0 1-1.5 1.5H4.25a1.5 1.5 0 0 1-1.5-1.5Z" />
  </Icon>
);

export const ChartIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 16.5h14M5.5 13.5v-3M10 13.5v-7M14.5 13.5V4" />
  </Icon>
);

export const SearchIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="8.75" cy="8.75" r="5.25" />
    <path d="m12.75 12.75 4 4" />
  </Icon>
);

export const PlusIcon = (p: IconProps) => (
  <Icon {...p} strokeWidth={1.9}>
    <path d="M10 4v12M4 10h12" />
  </Icon>
);

export const ChevronIcon = ({ direction = "down", ...p }: IconProps & { direction?: "up" | "down" | "left" | "right" }) => {
  const d = { down: "m5.5 8 4.5 4.5L14.5 8", up: "m5.5 12 4.5-4.5 4.5 4.5", left: "M12 5.5 7.5 10l4.5 4.5", right: "m8 5.5 4.5 4.5L8 14.5" }[direction];
  return (
    <Icon {...p} strokeWidth={1.9}>
      <path d={d} />
    </Icon>
  );
};

export const NoteIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4.5 3h8l3 3v10.5a.5.5 0 0 1-.5.5H4.5a.5.5 0 0 1-.5-.5v-13a.5.5 0 0 1 .5-.5Z" />
    <path d="M7 8.5h6M7 11.5h6M7 14.5h3.5" />
  </Icon>
);

export const MailIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="2.75" y="4.5" width="14.5" height="11" rx="1.75" />
    <path d="m3.5 5.5 6.5 5 6.5-5" />
  </Icon>
);

export const LetterIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 8.25 10 3.5l7 4.75v7.25a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z" />
    <path d="m3.5 8.5 6.5 4.25 6.5-4.25" />
  </Icon>
);

export const CalendarIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3" y="4.25" width="14" height="12.5" rx="2" />
    <path d="M3 8h14M7 2.75v3M13 2.75v3" />
  </Icon>
);

export const ArrowIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 10h11.5M11 5.5l4.5 4.5-4.5 4.5" />
  </Icon>
);

export const GlobeIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="10" cy="10" r="7" />
    <path d="M3 10h14M10 3c2 2.2 2.8 4.5 2.8 7s-.8 4.8-2.8 7c-2-2.2-2.8-4.5-2.8-7S8 5.2 10 3Z" />
  </Icon>
);

export const PinIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M10 17.25s5.25-4.7 5.25-9a5.25 5.25 0 0 0-10.5 0c0 4.3 5.25 9 5.25 9Z" />
    <circle cx="10" cy="8.25" r="1.9" />
  </Icon>
);

export const ExpandIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M11.5 3.5h5v5M8.5 16.5h-5v-5M16.5 3.5l-5.5 5.5M3.5 16.5 9 11" />
  </Icon>
);

export const BlockIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="10" cy="10" r="6.75" />
    <path d="m5.25 14.75 9.5-9.5" />
  </Icon>
);

/** Stacked cards, like SF Symbols "rectangle.stack": the leads section. */
export const StackIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3" y="8" width="14" height="8.5" rx="1.75" />
    <path d="M5 5.5h10M7 3h6" />
  </Icon>
);

/** Bulleted list: a plain lead group. */
export const ListIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M8 5.5h8.5M8 10h8.5M8 14.5h8.5" />
    <circle cx="4.25" cy="5.5" r="0.6" fill="currentColor" />
    <circle cx="4.25" cy="10" r="0.6" fill="currentColor" />
    <circle cx="4.25" cy="14.5" r="0.6" fill="currentColor" />
  </Icon>
);
