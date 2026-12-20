import type { SocialSettings } from "@/lib/types";

const paths: Record<keyof SocialSettings, React.ReactNode> = {
  x: <path fill="currentColor" d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78L17.75 3Zm-1.08 16.17h1.7L7.4 4.74H5.58l11.09 14.43Z" />,
  instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="0.6" fill="currentColor" />
    </g>
  ),
  linkedin: (
    <path
      fill="currentColor"
      d="M5.2 3.5a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2ZM3.4 9.3h3.6V21H3.4V9.3Zm5.9 0h3.45v1.6h.05c.48-.9 1.66-1.86 3.42-1.86 3.65 0 4.33 2.4 4.33 5.53V21h-3.6v-5.68c0-1.36-.03-3.1-1.89-3.1-1.89 0-2.18 1.48-2.18 3V21H9.3V9.3Z"
    />
  ),
  snapchat: (
    <path
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      d="M12 3.2c2.9 0 4.9 2.2 4.9 5v2.1l1.6-.5c.6-.2 1.1.6.5 1l-1.9 1.2c.5 1.7 1.8 3 3.4 3.5-.4.9-1.6 1.2-2.6 1.3l-.4 1.3c-1.1-.2-2.3 0-3.3.7-.7.5-1.4.9-2.2.9s-1.5-.4-2.2-.9c-1-.7-2.2-.9-3.3-.7l-.4-1.3c-1-.1-2.2-.4-2.6-1.3 1.6-.5 2.9-1.8 3.4-3.5l-1.9-1.2c-.6-.4-.1-1.2.5-1l1.6.5V8.2c0-2.8 2-5 4.9-5Z"
    />
  ),
  tiktok: (
    <path
      fill="currentColor"
      d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z"
    />
  ),
  youtube: (
    <g>
      <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="m10.2 9.2 4.9 2.8-4.9 2.8V9.2Z" fill="currentColor" />
    </g>
  ),
};

export const SOCIAL_LABELS: Record<keyof SocialSettings, string> = {
  x: "X",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  snapchat: "Snapchat",
  tiktok: "TikTok",
  youtube: "YouTube",
};

export function SocialIcon({ name, className }: { name: keyof SocialSettings; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      {paths[name]}
    </svg>
  );
}
