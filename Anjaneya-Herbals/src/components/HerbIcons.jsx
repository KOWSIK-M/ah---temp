import React from 'react';
import { Droplets, Flower2, Grape, HeartPulse, Leaf, UtensilsCrossed } from 'lucide-react';

/*
  Anjaneya Herbals — hand-drawn Ayurvedic icon set.
  One consistent stroke (1.6, round caps/joins), 24 viewBox, currentColor,
  so every mark inherits the parchment/moss/terracotta/gold tokens.
  Cashew, almond, cinnamon, mortar, turmeric root, oil drop, leaf, raisin
  bunch — the things actually on our shelves, not generic library glyphs.
*/

function base(className) {
  return {
    className,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
    focusable: false,
  };
}

export function LeafIcon({ className = 'h-5 w-5' }) {
  return (
    <svg {...base(className)}>
      <path d="M5.5 18.5C5.5 10.8 10.2 5.6 19.5 4.5c-.6 9.3-5.4 14-13 14" />
      <path d="M5.5 18.5c2.8-4.6 6.6-8.4 11.5-11.5" />
      <path d="M5.5 18.5 4 20.5" />
    </svg>
  );
}

export function CashewIcon({ className = 'h-5 w-5' }) {
  return (
    <svg {...base(className)}>
      {/* Kidney curve of the cashew, dent on the inner side */}
      <path d="M13.2 3.4c3.9.5 6.6 3.7 6.4 7.6-.2 3.5-2.7 6-6 6.6-1.7.3-2.8 1.3-3.3 2.9-.5 1.7-2.6 2.4-4.1 1.3-1.7-1.2-1.9-3.7-.4-5.2 1.3-1.3 3.4-1.5 5-.5" />
      <path d="M15.8 6.6c1.7 1 2.6 2.9 2.3 4.9" />
    </svg>
  );
}

export function AlmondIcon({ className = 'h-5 w-5' }) {
  return (
    <svg {...base(className)}>
      <path d="M12 3.2c3.4 3.7 5.4 7.1 5.4 10.3a5.4 5.4 0 1 1-10.8 0c0-3.2 2-6.6 5.4-10.3Z" />
      <path d="M12 7.2c1.9 2.3 2.9 4.4 2.9 6.5" />
      <path d="M9.6 10.4c-.5 1.2-.7 2.4-.5 3.6" />
    </svg>
  );
}

export function CinnamonIcon({ className = 'h-5 w-5' }) {
  return (
    <svg {...base(className)}>
      {/* Two rolled sticks, spiral showing at the cut end */}
      <path d="m7.2 19.6 7.6-13.9c.3-.6 1-.8 1.6-.5l.9.5c.6.3.8 1.1.5 1.7L10.2 21c-.3.6-1 .8-1.6.5l-.9-.5c-.6-.3-.8-1.1-.5-1.7Z" />
      <ellipse cx="16" cy="5.7" rx="1.7" ry="1.05" transform="rotate(28 16 5.7)" />
      <path d="M4.6 16.8 9.8 7.3" />
      <path d="m3.4 19.4 1.2-2.6 2.6 1.4-1.2 2.6z" />
    </svg>
  );
}

export function MortarIcon({ className = 'h-5 w-5' }) {
  return (
    <svg {...base(className)}>
      <path d="M15.6 3.6a1.9 1.9 0 0 1 2.7 2.7l-4.6 4.6" />
      <path d="M3.5 11.5h17c-.3 4.6-3.9 8-8.5 8s-8.2-3.4-8.5-8Z" />
      <path d="M8.5 21.5h7" />
      <path d="M6.8 15.2c.7 1.6 2.2 2.7 4 3" />
    </svg>
  );
}

export function TurmericIcon({ className = 'h-5 w-5' }) {
  return (
    <svg {...base(className)}>
      {/* Knobbly rhizome fingers */}
      <path d="M7.6 9.2C7.3 6.9 8.9 5 11 4.8c1.9-.2 3.5 1.2 3.8 3.1 1.7-.3 3.4.8 3.8 2.5.4 1.9-.8 3.8-2.7 4.3-.1 2-1.7 3.6-3.7 3.7-1.9.1-3.5-1.3-3.8-3.1-1.9.2-3.6-1.1-3.9-3-.2-1.5.6-2.9 1.9-3.6" />
      <path d="M9.4 15.3c-1.7.9-3.8.3-4.7-1.3-.8-1.5-.3-3.4 1.1-4.3" />
      <circle cx="11.2" cy="10.6" r="0.4" fill="currentColor" stroke="none" />
      <circle cx="14.6" cy="12.4" r="0.4" fill="currentColor" stroke="none" />
      <circle cx="10.8" cy="14.8" r="0.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function OilDropIcon({ className = 'h-5 w-5' }) {
  return (
    <svg {...base(className)}>
      <path d="M12 3.4c3.1 4.1 5.4 7.5 5.4 10.6a5.4 5.4 0 1 1-10.8 0c0-3.1 2.3-6.5 5.4-10.6Z" />
      <path d="M9.3 13.8a2.9 2.9 0 0 0 2 3.4" />
    </svg>
  );
}

export function DryFruitIcon({ className = 'h-5 w-5' }) {
  return (
    <svg {...base(className)}>
      {/* Raisin bunch on its stem */}
      <path d="M12 3.5c.2 2-.6 3.6-2.2 4.8" />
      <circle cx="8.6" cy="10.6" r="2.7" />
      <circle cx="15" cy="10.2" r="2.7" />
      <circle cx="11.8" cy="14.6" r="2.9" />
      <circle cx="7.4" cy="16.4" r="2.3" />
      <circle cx="16.2" cy="16" r="2.3" />
      <path d="M12 3.5c1.8-1 4-.8 5.6.6-1.4 1.5-3.6 2-5.6 1.3" />
    </svg>
  );
}

/* One mark per shelf — clean Lucide glyphs (hand-drawn paths read as
   broken at 20px, per owner feedback 27 Dec 2026) */
function lucide(Icon) {
  return function CategoryGlyph({ className = 'h-5 w-5' }) {
    return <Icon className={className} strokeWidth={1.8} aria-hidden="true" />;
  };
}
export const CATEGORY_ICONS = {
  'health-wellness': lucide(HeartPulse),
  'hair-care': lucide(Leaf),
  'face-care': lucide(Flower2),
  'body-care': lucide(Droplets),
  spices: lucide(UtensilsCrossed),
  'dry-fruits': lucide(Grape),
};

export const CATEGORY_NAME_ICONS = {
  'Health & Wellness': CATEGORY_ICONS['health-wellness'],
  'Hair Care': CATEGORY_ICONS['hair-care'],
  'Face Care': CATEGORY_ICONS['face-care'],
  'Body Care': CATEGORY_ICONS['body-care'],
  Spices: CATEGORY_ICONS.spices,
  'Dry Fruits': CATEGORY_ICONS['dry-fruits'],
};

export function CategoryIcon({ slug, name, className = 'h-5 w-5' }) {
  const Icon = CATEGORY_ICONS[slug] || CATEGORY_NAME_ICONS[name] || LeafIcon;
  return <Icon className={className} />;
}
