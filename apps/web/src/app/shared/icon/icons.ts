const circle = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

/** Stroke icons from the design (24×24, 2 px stroke, round caps). One path string per icon. */
export const ICONS = {
  sun: `${circle(12, 12, 4)}M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4`,
  sos: `${circle(12, 12, 9)}${circle(12, 12, 4)}M5.6 5.6l3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6`,
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  settings: `M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12${circle(16, 6, 2)}${circle(10, 12, 2)}${circle(18, 18, 2)}`,
  back: 'M19 12H5M11 6l-6 6 6 6',
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  forward: 'M5 12h14M13 6l6 6-6 6',
  chevron: 'M9 6l6 6-6 6',
  pulse: 'M3 12h3l2-5 4 10 2-5h7',
  music: `M9 18V5l11-2v13${circle(6, 18, 3)}${circle(17, 16, 3)}`,
  checklist: 'M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2',
  palette: `M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2s-1-1.6-1-2.6.8-1.4 2-1.4h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z${circle(7.5, 11, 1)}${circle(10.5, 7.5, 1)}${circle(15, 7.5, 1)}`,
  calendar:
    'M6 5h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM3 10h18M8 3v4M16 3v4',
  play: 'M8 5v14l11-7z',
  download: 'M12 3v12M7 10l5 5 5-5M5 19h14',
  upload: 'M12 21V9M7 14l5-5 5 5M5 3h14',
  lock: 'M7 11h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2zM8 11V8a4 4 0 0 1 8 0v3',
  child: `${circle(12, 8, 4)}M5 21a7 7 0 0 1 14 0`,
  volume: 'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6',
  language: 'M4 5h16v11H8l-4 4z',
  speaker: 'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12',
  close: 'M6 6l12 12M18 6L6 18',
  mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
  plus: 'M12 5v14M5 12h14',
  pause: 'M8 5v14M16 5v14',
  check: 'M5 12l5 5 9-10',
  eye: `M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z${circle(12, 12, 3)}`,
  file: 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6',
  skip: 'M6 5l9 7-9 7zM18 5v14',
  drag: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
  tap: 'M8 13V5a2 2 0 0 1 4 0v6M12 11V4a2 2 0 0 1 4 0v8M16 9a2 2 0 0 1 4 0v5a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3l-2-3a2 2 0 0 1 3-2l1 1',
  erase: 'M21 5H9l-6 7 6 7h12zM12 9l6 6M18 9l-6 6',
} as const;

export type IconName = keyof typeof ICONS;
