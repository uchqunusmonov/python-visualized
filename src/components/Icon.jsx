// Small stroke icon set (24×24 grid). Use <Icon name="book" size={18} />.
// Chapter files refer to these by name in their `icon` field.
const PATHS = {
  book: 'M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5-.7 1.5-1.5z',
  play: 'M7 4.8v14.4c0 .8.9 1.3 1.6.8l10.8-7.2a1 1 0 0 0 0-1.6L8.6 4c-.7-.5-1.6 0-1.6.8z',
  braces: 'M8 4H7a2 2 0 0 0-2 2v3.5L3.5 12 5 14.5V18a2 2 0 0 0 2 2h1M16 4h1a2 2 0 0 1 2 2v3.5l1.5 2.5-1.5 2.5V18a2 2 0 0 1-2 2h-1',
  layers: 'M12 3 3 8l9 5 9-5zM3 12.5l9 5 9-5M3 16.5l9 5 9-5',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM20 20l-4.8-4.8',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z',
  'chev-right': 'm9 5 7 7-7 7',
  'chev-left': 'm15 5-7 7 7 7',
  'chev-down': 'm5 9 7 7 7-7',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  clock: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 7.5V12l3 2',
  cpu: 'M7 7h10v10H7zM10 10h4v4h-4zM9.5 3v4M14.5 3v4M9.5 17v4M14.5 17v4M3 9.5h4M3 14.5h4M17 9.5h4M17 14.5h4',
  branch: 'M6 3v12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9c0 4.5-6 4-11 8',
  text: 'M5 6V4.5h14V6M12 4.5v15M9 19.5h6',
  list: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  file: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4',
  package: 'M12 3 4 7.5v9L12 21l8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9M8 5.3l8 4.5',
  box: 'M4 8h16v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM3 4h18v4H3zM10 12h4',
  tree: 'M12 3v5M12 8H6v4M12 8h6v4M4 12h4v3H4zM16 12h4v3h-4zM10 3h4v0M6 15v3M18 15v3M4 18h4v3H4zM16 18h4v3h-4z',
  repeat: 'M17 2.5 20.5 6 17 9.5M3.5 11V9a3 3 0 0 1 3-3h14M7 21.5 3.5 18 7 14.5M20.5 13v2a3 3 0 0 1-3 3h-14',
  function: 'M9.5 20c1.5 0 2.2-1 2.5-2.5l2-11C14.3 5 15 4 16.5 4M8 10h8',
  tool: 'M14.7 6.3a4 4 0 0 0 5 5L21 10a5.5 5.5 0 0 1-7-7zM14.7 6.3 4 17a2.1 2.1 0 0 0 3 3l10.7-10.7',
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM12 11.2a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6z',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5.5M12 7.6v.01',
  alert: 'M10.3 4.2 2.8 17.5A2 2 0 0 0 4.5 20.5h15a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0zM12 9.5v4.5M12 17v.01',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z',
  terminal: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM7 10l3 2.5L7 15M12.5 15H17',
  map: 'M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5zM9 4v13.5M15 6.5V20',
  python: 'M12 3c-4 0-4 1.8-4 3v2h4.5v1H6c-2 0-3 1.4-3 4s1 4 3 4h1.5v-2.4c0-1.6 1.3-2.6 2.8-2.6h4.4c1.3 0 2.3-1 2.3-2.3V6c0-1.6-1.6-3-5-3zM12 21c4 0 4-1.8 4-3v-2h-4.5v-1H18c2 0 3-1.4 3-4s-1-4-3-4h-1.5v2.4c0 1.6-1.3 2.6-2.8 2.6H9.3C8 11 7 12 7 13.3V18c0 1.6 1.6 3 5 3zM10 5.5h.01M14 18.5h.01',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6 6 18',
  enter: 'M20 5v7a3 3 0 0 1-3 3H5M9 11l-4 4 4 4',
  lesson: 'M6 3.5h9l4 4v13H6zM15 3.5v4h4M9 12h7M9 16h5',
  sparkle: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6',
};

export default function Icon({ name, size = 18, stroke = 1.8, className = '', style }) {
  const d = PATHS[name] || PATHS.book;
  return (
    <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style}>
      <path d={d} />
    </svg>
  );
}

export const ICON_NAMES = Object.keys(PATHS);

/** The isometric cube logo. */
export function Logo({ size = 34 }) {
  return (
    <svg className="brand__logo" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <g stroke="#7a3519" strokeWidth="1.2" strokeLinejoin="round">
        <path d="M16 3.5 27.5 9.8 16 16.1 4.5 9.8Z" fill="#f8c3a3" />
        <path d="M4.5 9.8 16 16.1v12.4L4.5 22.2Z" fill="#ec9a6c" />
        <path d="M27.5 9.8 16 16.1v12.4l11.5-6.3Z" fill="#cf7b57" />
      </g>
      <path d="M11 9.2h3.4M16.8 9.2h3.6" stroke="#7a3519" strokeWidth="1.3" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}
