import React from 'react';

interface WhatsAppIconProps {
  className?: string;
  /** 'green' = green bubble with white phone; 'white' = white bubble with green phone */
  variant?: 'green' | 'white';
}

export function WhatsAppIcon({
  className = 'w-4 h-4',
  variant = 'green',
}: WhatsAppIconProps) {
  const bubbleColor = variant === 'white' ? '#FFFFFF' : '#25D366';
  const phoneColor = variant === 'white' ? '#25D366' : '#FFFFFF';

  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
    >
      {/* Outer Speech Bubble */}
      <path
        fill={bubbleColor}
        d="M12.031 2C6.508 2 2.031 6.477 2.031 12c0 1.768.46 3.493 1.335 5.016L2 22l5.107-1.339A9.954 9.954 0 0 0 12.031 22c5.523 0 10-4.477 10-10s-4.477-10-10-10z"
      />
      {/* Inner Phone Handset */}
      <path
        fill={phoneColor}
        d="M17.853 16.129c-.245.689-1.412 1.318-1.954 1.394-.503.071-1.158.101-1.869-.125-.433-.138-.989-.322-1.701-.63-2.99-1.294-4.943-4.316-5.093-4.515-.15-.2-1.216-1.618-1.216-3.086 0-1.468.768-2.189 1.04-2.488.272-.299.595-.374.793-.374.198 0 .397.002.57.01.182.009.427-.07.669.512.248.597.842 2.054.916 2.203.074.149.124.323.025.522-.099.2-.149.324-.297.498-.149.174-.313.389-.446.522-.149.149-.304.311-.131.61.174.299.772 1.274 1.658 2.063 1.14 1.016 2.1 1.331 2.398 1.481.298.149.471.124.645-.075.173-.2.743-.867.942-1.166.198-.299.397-.249.669-.149.272.1 1.734.818 2.032.967.298.149.496.224.57.349.075.125.075.722-.17 1.411z"
      />
    </svg>
  );
}
