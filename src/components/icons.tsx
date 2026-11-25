import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function Icon({ children, ...props }: IconProps & { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" {...props}>
      {children}
    </svg>
  );
}

export function LogOutIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M10 7V5.8A1.8 1.8 0 0 1 11.8 4h6.4A1.8 1.8 0 0 1 20 5.8v12.4a1.8 1.8 0 0 1-1.8 1.8h-6.4A1.8 1.8 0 0 1 10 18.2V17" strokeLinecap="round" />
      <path d="M13.5 12H4M7 9l-3 3 3 3" strokeLinecap="round" strokeLinejoin="round" />
    </Icon>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="8.2" r="3.1" />
      <path d="M5.5 19.2c.8-2.8 3.2-4.4 6.5-4.4s5.7 1.6 6.5 4.4" strokeLinecap="round" />
    </Icon>
  );
}

export function HomeIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" strokeLinejoin="round" />
    </Icon>
  );
}

export function GiftIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="4.75" y="7.75" width="14.5" height="14.5" rx="1.8" />
      <path d="M4.75 12.2h14.5M12 7.75v14.5" />
      <ellipse cx="9.2" cy="6.1" rx="2.6" ry="2" transform="rotate(-32 9.2 6.1)" />
      <ellipse cx="14.8" cy="6.1" rx="2.6" ry="2" transform="rotate(32 14.8 6.1)" />
    </Icon>
  );
}

export function SettingsIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path
        d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z"
        strokeLinejoin="round"
      />
      <path
        d="M19.4 13.1a7.7 7.7 0 0 0 .05-1.1 7.7 7.7 0 0 0-.05-1.1l1.85-1.44-1.9-3.29-2.28.92a7.2 7.2 0 0 0-1.9-1.1L14.7 3h-5.4l-.47 2.99a7.2 7.2 0 0 0-1.9 1.1l-2.28-.92-1.9 3.29L4.6 10.9a7.7 7.7 0 0 0-.05 1.1c0 .37.02.74.05 1.1l-1.85 1.44 1.9 3.29 2.28-.92c.57.45 1.21.82 1.9 1.1l.47 2.99h5.4l.47-2.99a7.2 7.2 0 0 0 1.9-1.1l2.28.92 1.9-3.29-1.85-1.44Z"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </Icon>
  );
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M14.5 6 8.5 12l6 6" strokeLinecap="round" strokeLinejoin="round" />
    </Icon>
  );
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M9.5 6 15.5 12l-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </Icon>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </Icon>
  );
}
export function PlusIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    </Icon>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M8 3.5v3M16 3.5v3M4 9.5h16" strokeLinecap="round" />
    </Icon>
  );
}

export function MapPinIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z" strokeLinejoin="round" />
      <circle cx="12" cy="11" r="1.8" />
    </Icon>
  );
}

export function AlertIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v5" strokeLinecap="round" />
      <circle cx="12" cy="16" r="0.8" fill="currentColor" stroke="none" />
    </Icon>
  );
}

export function PencilIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 16.5V20h3.5L19 8.5 15.5 5 4 16.5Z" strokeLinejoin="round" />
    </Icon>
  );
}

export function SparkleIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 34 34" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M17 2.5 19.6 12 29 14.6 19.6 17.2 17 26.7 14.4 17.2 5 14.6 14.4 12 17 2.5Z" />
      <path d="M26.5 20.5 27.6 24l3.4 1.1-3.4 1.1-1.1 3.5-1.1-3.5-3.4-1.1 3.4-1.1 1.1-3.5Z" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="8" />
      <path d="m8.5 12.2 2.4 2.4 4.6-5" strokeLinecap="round" strokeLinejoin="round" />
    </Icon>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m7 7 10 10M17 7 7 17" strokeLinecap="round" />
    </Icon>
  );
}

export function FlagIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6 4.5v15" strokeLinecap="round" />
      <path d="M6 5.5h11l-2 3.2 2 3.3H6" strokeLinejoin="round" />
    </Icon>
  );
}
