import { useEffect, useState } from 'react';

export function LoadingScreen() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setFading(true), 520);
    const hideTimer = window.setTimeout(() => setVisible(false), 820);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#2B060C] text-[#FAF6F0] transition-opacity duration-300 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="animate-chef-hat mb-5">
        <svg
          width="68"
          height="68"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M18 32C12.477 32 8 27.523 8 22C8 16.824 11.933 12.567 16.976 12.052C19.222 7.861 23.653 5 28.75 5C31.287 5 33.661 5.71 35.68 6.942C37.655 5.724 39.98 5 42.472 5C49.667 5 55.5 10.833 55.5 18.028C55.5 18.431 55.482 18.83 55.446 19.224C58.68 20.69 60.93 23.947 60.93 27.73C60.93 32.85 56.78 37 51.66 37H18V32Z"
            fill="#FAF6F0"
            stroke="#E59A2A"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect
            x="17"
            y="37"
            width="31"
            height="13"
            rx="2.5"
            fill="#7A1C24"
            stroke="#E59A2A"
            strokeWidth="2.5"
          />
          <path
            d="M24 41V46M32.5 41V46M41 41V46"
            stroke="#F3C874"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <p className="font-serif text-2xl font-semibold tracking-wide text-[#FAF6F0]">
        Spice Garden
      </p>
      <div className="mt-4 h-0.5 w-28 overflow-hidden rounded-full bg-white/15">
        <div className="h-full w-full origin-left animate-pulse bg-[#E59A2A]" />
      </div>
    </div>
  );
}
