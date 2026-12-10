/* Sheshat — a local-first visual design studio. */
(function () {
  'use strict';

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const uid = () => 'id_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const esc = (value) => String(value == null ? '' : value).replace(/[&<>'"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[ch]));
  const rgbHex = (hex) => {
    const s = hex.replace('#', '');
    const n = parseInt(s.length === 3 ? s.split('').map(c => c + c).join('') : s, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const rgba = (hex, alpha) => {
    const c = rgbHex(hex);
    return `rgba(${c[0]},${c[1]},${c[2]},${alpha})`;
  };

  const icons = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    templates: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 3v18M4 9h16"/><path d="M11 14h5M11 17h5"/>',
    elements: '<rect x="4" y="4" width="7" height="7" rx="1"/><circle cx="17" cy="8" r="4"/><path d="M6 20l4-7 4 7z"/><rect x="15" y="15" width="6" height="6" rx="1"/>',
    background: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 15l5-5 4 4 3-3 6 6"/><circle cx="9" cy="8" r="1.4"/>',
    text: '<path d="M4 7V5h16v2"/><path d="M12 5v14"/><path d="M9 19h6"/>',
    brand: '<path d="M6 8h12l-1 13H7z"/><path d="M9 8a3 3 0 0 1 6 0"/><path d="m8 5 2 2 2-3 2 3 2-2"/>',
    uploads: '<path d="M7 18a5 5 0 1 1 1.3-9.84A6 6 0 0 1 20 10a4.5 4.5 0 0 1-1 8.9"/><path d="M12 21v-8"/><path d="m8.5 15.5 3.5-3.5 3.5 3.5"/>',
    draw: '<path d="m15 4 5 5L8 21H3v-5z"/><path d="m13 6 5 5"/><path d="m3 21 5-1"/>',
    projects: '<path d="M5 3h11l3 3v15H5z"/><path d="M16 3v4h4"/><path d="M8 12h8M8 16h5"/>',
    print: '<path d="M7 8V3h10v5"/><rect x="4" y="8" width="16" height="8" rx="2"/><path d="M7 13h10v7H7z"/><circle cx="17" cy="11" r=".8"/>',
    apps: '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><path d="M17 15v5M14.5 17.5h5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.35-4.35"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 20a2 2 0 0 1-3.4 0"/>',
    chev: '<path d="m6 9 6 6 6-6"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    download: '<path d="M12 4v12"/><path d="m7 11 5 5 5-5"/><path d="M4 20h16"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 13.5 6.6 4M15.3 6.5l-6.6 4"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
    redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
    crown: '<path d="m3 8 4 4 5-7 5 7 4-4-2 11H5z"/><path d="M5 21h14"/>',
    play: '<path d="M8 5v14l11-7z"/>',
    present: '<rect x="3" y="4" width="18" height="12" rx="1"/><path d="M10 20h4M12 16v4"/>',
    zoomin: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.35-4.35"/><path d="M11 8v6M8 11h6"/>',
    zoomout: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.35-4.35"/><path d="M8 11h6"/>',
    fit: '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M16 3h3a2 2 0 0 1 2 2v3"/><path d="M8 21H5a2 2 0 0 1-2-2v-3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
    duplicate: '<rect x="8" y="8" width="12" height="12" rx="2"/><rect x="4" y="4" width="12" height="12" rx="2"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    unlock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.8-1.3"/>',
    forward: '<path d="m5 15 5-5-5-5"/><path d="m12 15 5-5-5-5"/>',
    backward: '<path d="m19 15-5-5 5-5"/><path d="m12 15-5-5 5-5"/>',
    align: '<path d="M4 6h16M7 12h10M4 18h16"/>',
    position: '<path d="M12 2v20M2 12h20"/><circle cx="12" cy="12" r="4"/>',
    opacity: '<path d="M12 2s7 8 7 13a7 7 0 0 1-14 0c0-5 7-13 7-13z"/>',
    effects: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/><circle cx="12" cy="12" r="4"/>',
    image: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="m21 15-5-5L5 19"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
    audio: '<path d="M9 18V6l11-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    chart: '<path d="M4 20V4"/><path d="M4 20h16"/><path d="M8 16v-5M12 16V8M16 16v-8"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 10h18M9 4v16M15 4v16"/>',
    magic: '<path d="m6 21 8.5-8.5"/><path d="M15 3l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/><path d="M5 10l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/><path d="M19 13l.6 1.7 1.7.6-1.7.6-.6 1.7-.6-1.7-1.7-.6 1.7-.6z"/>',
    pages: '<path d="M7 3h10l4 4v14H7z"/><path d="M17 3v4h4"/><path d="M10 12h6M10 16h6"/>',
    resize: '<path d="M4 9V4h5"/><path d="M20 15v5h-5"/><path d="m4 4 6 6"/><path d="m20 20-6-6"/>',
    save: '<path d="M5 3h12l4 4v14H5z"/><path d="M8 3v6h8V3"/><path d="M8 21v-8h8v8"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><rect x="4" y="4" width="12" height="12" rx="2"/>',
    paste: '<path d="M8 5V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1"/><rect x="6" y="5" width="12" height="17" rx="2"/><path d="M9 12h6M9 16h4"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
    sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    comment: '<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/>',
    animate: '<path d="M5 19c7 0 12-5 14-14"/><path d="M15 5h4v4"/><path d="M4 4l.01.01M8 4l.01.01M4 8l.01.01"/>',
    layoutGrid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    idCard: '<path d="M16 10h2"/><path d="M16 14h2"/><path d="M6.17 15a3 3 0 0 1 5.66 0"/><circle cx="9" cy="11" r="2"/><rect x="2" y="5" width="20" height="14" rx="2"/>',
    presentationScreen: '<path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/>',
    heart: '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>',
    fileText: '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    squarePen: '<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"/>',
    sheetGrid: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="3" x2="21" y1="9" y2="9"/><line x1="3" x2="21" y1="15" y2="15"/><line x1="9" x2="9" y1="9" y2="21"/><line x1="15" x2="15" y1="9" y2="21"/>',
    codeBrackets: '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
    appWindow: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M10 4v4"/><path d="M2 8h20"/><path d="M6 4v4"/>',
    mail: '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>',
    layers: '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>',
    crop: '<path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/>',
    cloudUpload: '<path d="M12 13v8"/><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="m8 17 4-4 4 4"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1-1.55 1.7 1.7 0 0 0-1.88.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1 1.7 1.7 0 0 0-.34-1.88l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.88-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9c.22.61.82 1 1.46 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z"/>',
    user: '<path fill-rule="evenodd" clip-rule="evenodd" d="M12.0001 1.25C9.37678 1.25 7.25013 3.37665 7.25013 6C7.25013 8.62335 9.37678 10.75 12.0001 10.75C14.6235 10.75 16.7501 8.62335 16.7501 6C16.7501 3.37665 14.6235 1.25 12.0001 1.25ZM8.75013 6C8.75013 4.20507 10.2052 2.75 12.0001 2.75C13.7951 2.75 15.2501 4.20507 15.2501 6C15.2501 7.79493 13.7951 9.25 12.0001 9.25C10.2052 9.25 8.75013 7.79493 8.75013 6Z"/><path fill-rule="evenodd" clip-rule="evenodd" d="M12.0001 12.25C9.68658 12.25 7.55506 12.7759 5.97558 13.6643C4.41962 14.5396 3.25013 15.8661 3.25013 17.5L3.25007 17.602C3.24894 18.7638 3.24752 20.222 4.52655 21.2635C5.15602 21.7761 6.03661 22.1406 7.22634 22.3815C8.4194 22.6229 9.97436 22.75 12.0001 22.75C14.0259 22.75 15.5809 22.6229 16.7739 22.3815C17.9637 22.1406 18.8443 21.7761 19.4737 21.2635C20.7527 20.222 20.7513 18.7638 20.7502 17.602L20.7501 17.5C20.7501 15.8661 19.5807 14.5396 18.0247 13.6643C16.4452 12.7759 14.3137 12.25 12.0001 12.25ZM4.75013 17.5C4.75013 16.6487 5.37151 15.7251 6.71098 14.9717C8.02693 14.2315 9.89541 13.75 12.0001 13.75C14.1049 13.75 15.9733 14.2315 17.2893 14.9717C18.6288 15.7251 19.2501 16.6487 19.2501 17.5C19.2501 18.8078 19.2098 19.544 18.5265 20.1004C18.156 20.4022 17.5366 20.6967 16.4763 20.9113C15.4194 21.1252 13.9744 21.25 12.0001 21.25C10.0259 21.25 8.58087 21.1252 7.52393 20.9113C6.46366 20.6967 5.84425 20.4022 5.47372 20.1004C4.79045 19.544 4.75013 18.8078 4.75013 17.5Z"/>'
  };
  const icon = (name, cls) => `<span class="icon ${cls || ''}"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.elements}</svg></span>`;

  const designTypes = [
    { key: 'presentation', name: 'Presentation', size: '1920 × 1080 px', w: 1920, h: 1080, colors: ['#111827', '#8b3dff', '#00c4cc'] },
    { key: 'instagram', name: 'Instagram Post', size: '1080 × 1080 px', w: 1080, h: 1080, colors: ['#ff7ab6', '#8b3dff', '#ffd166'] },
    { key: 'story', name: 'Instagram Story', size: '1080 × 1920 px', w: 1080, h: 1920, colors: ['#141625', '#f72585', '#4cc9f0'] },
    { key: 'poster', name: 'Poster', size: '1080 × 1350 px', w: 1080, h: 1350, colors: ['#ffedd5', '#ea580c', '#111827'] },
    { key: 'youtube', name: 'YouTube Thumbnail', size: '1280 × 720 px', w: 1280, h: 720, colors: ['#ef4444', '#111827', '#ffffff'] },
    { key: 'logo', name: 'Logo', size: '500 × 500 px', w: 500, h: 500, colors: ['#ffffff', '#8b3dff', '#111827'] },
    { key: 'flyer', name: 'Flyer', size: '794 × 1123 px', w: 794, h: 1123, colors: ['#ecfeff', '#0891b2', '#0f172a'] },
    { key: 'card', name: 'Business Card', size: '1050 × 600 px', w: 1050, h: 600, colors: ['#fafafa', '#111827', '#d4af37'] },
    { key: 'invitation', name: 'Invitation', size: '1080 × 1350 px', w: 1080, h: 1350, colors: ['#fff7ed', '#9a3412', '#fbbf24'] },
    { key: 'resume', name: 'Resume', size: '794 × 1123 px', w: 794, h: 1123, colors: ['#ffffff', '#334155', '#8b3dff'] },
    { key: 'doc', name: 'Doc', size: '794 × 1123 px', w: 794, h: 1123, colors: ['#ffffff', '#2563eb', '#dbeafe'] },
    { key: 'whiteboard', name: 'Whiteboard', size: '1920 × 1080 px', w: 1920, h: 1080, colors: ['#ffffff', '#22c55e', '#f97316'] }
  ];

  const palettes = [
    ['#111827', '#8b3dff', '#00c4cc', '#ffffff'],
    ['#0f172a', '#f43f5e', '#fbbf24', '#fff7ed'],
    ['#172554', '#38bdf8', '#a78bfa', '#eff6ff'],
    ['#052e16', '#22c55e', '#a3e635', '#f0fdf4'],
    ['#431407', '#f97316', '#fde047', '#fff7ed'],
    ['#312e81', '#818cf8', '#f0abfc', '#eef2ff'],
    ['#111111', '#ffffff', '#a3a3a3', '#efefef'],
    ['#3b0764', '#c084fc', '#f472b6', '#fdf4ff']
  ];

  const fonts = ['Inter', 'Open Sans', 'Montserrat', 'Lato', 'Roboto', 'Raleway', 'Oswald', 'Playfair Display', 'Merriweather', 'DM Serif Display', 'Bebas Neue', 'Archivo Black', 'Pacifico', 'Dancing Script', 'Lobster', 'Space Mono', 'Courier Prime', 'Arial', 'Helvetica', 'Georgia', 'Times New Roman', 'Courier New', 'Verdana', 'Impact', 'Tahoma'];

  function hashCode(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    return h;
  }

  function visualForTitle(title) {
    const q = String(title || '').toLowerCase();
    if (q.includes('wedding')) return { photo: 'wedding' };
    if (q.includes('restaurant') || q.includes('food') || q.includes('flyer')) return { photo: 'food' };
    if (q.includes('story')) return { photo: 'portrait' };
    if (q.includes('music') || q.includes('event')) return { photo: 'music' };
    if (q.includes('quote') || q.includes('photo') || q.includes('poster')) return { photo: 'landscape' };
    if (q.includes('sale') || q.includes('moodboard') || q.includes('instagram')) return { photo: 'fashion' };
    if (q.includes('youtube') || q.includes('video')) return { photo: 'fitness' };
    if (q.includes('resume') || q.includes('portrait')) return { photo: 'fashion' };
    if (q.includes('coffee')) return { photo: 'coffee' };
    if (q.includes('fitness')) return { photo: 'fitness' };
    if (q.includes('city')) return { photo: 'city' };
    if (q.includes('infographic')) return { photo: 'city', vector: 'editor-scene' };
    if (q.includes('report') || q.includes('doc')) return { photo: 'workspace', vector: 'editor-scene' };
    if (q.includes('logo') || q.includes('orbit')) return { photo: 'designer', vector: 'color-wheel' };
    if (q.includes('whiteboard') || q.includes('planning')) return { photo: 'team', vector: 'creator-tools' };
    if (q.includes('business')) return { photo: 'coffee' };
    if (q.includes('certificate')) return { photo: 'landscape' };
    if (q.includes('pitch')) return { photo: 'designer' };
    if (q.includes('presentation') || q.includes('launch') || q.includes('create')) return { photo: 'meeting' };
    return { photo: ['workspace', 'designer', 'team'][Math.abs(hashCode(q)) % 3] };
  }

  function hexAlpha(hex, alpha) {
    if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return hex || `rgba(0,0,0,${alpha})`;
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
  }
  function makeArt(colors, title, variant) {
    const [a, b, c, d] = colors;
    const v = variant || 0;
    const vis = visualForTitle(title);
    const textColor = v % 2 ? '#ffffff' : (d || '#ffffff');
    const vector = vis.vector ? `<img class="mini-vector" src="assets/illustrations/${vis.vector}.svg" alt="">` : '';
    const positions = ['50% 50%','18% 28%','82% 24%','50% 82%'];
    const pos = positions[v % positions.length];
    const scale = 1.02 + (v % 3) * .09;
    const wash = `linear-gradient(${v % 2 ? '160deg' : '105deg'},${hexAlpha(b, .78)} 0%,${hexAlpha(a, .46)} 50%,rgba(0,0,0,.03) 100%)`;
    return `<div class="mini-design" style="background:${a}">
      <img class="mini-photo" src="assets/stock/${vis.photo}.jpg" style="object-position:${pos};transform:scale(${scale})" alt="">
      <div class="mini-wash" style="background:${wash}"></div>
      ${vector}
      <div class="mini-text" style="left:9%;top:10%;max-width:${vector ? '55%' : '72%'};font-size:${title.length > 16 ? '15px' : '18px'};color:${textColor}">${esc(title)}</div>
    </div>`;
  }

  function svgData(svg) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function proceduralPhoto(kind) {
    const themes = {
      mountain: ['#0f172a', '#334155', '#bae6fd', 'M0 210 L110 90 L190 190 L280 65 L400 220 L400 300 L0 300Z', '#e0f2fe'],
      forest: ['#052e16', '#166534', '#86efac', 'M0 220 C80 165 140 190 205 135 C275 75 325 145 400 88 L400 300 L0 300Z', '#dcfce7'],
      beach: ['#fef3c7', '#38bdf8', '#0369a1', 'M0 190 C100 150 150 210 240 170 C310 140 355 165 400 145 L400 300 L0 300Z', '#fff7ed'],
      city: ['#111827', '#4f46e5', '#a5b4fc', 'M20 300V130h50v170M90 300V75h70v225M185 300V120h55v180M265 300V55h85v245', '#e0e7ff'],
      abstract: ['#3b0764', '#c026d3', '#f0abfc', 'M0 230 C100 120 165 260 255 135 C305 65 350 115 400 60 L400 300 L0 300Z', '#fdf4ff'],
      workspace: ['#f8fafc', '#94a3b8', '#334155', 'M35 230h330v30H35zM70 230V135h150v95M255 230V105h80v125', '#f1f5f9']
    };
    const t = themes[kind] || themes.abstract;
    return svgData(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="${t[1]}"/><stop offset="1" stop-color="${t[0]}"/></linearGradient><radialGradient id="s" cx="70%" cy="20%" r="60%"><stop stop-color="${t[2]}" stop-opacity=".9"/><stop offset="1" stop-color="${t[2]}" stop-opacity="0"/></radialGradient></defs><rect width="400" height="300" fill="url(#g)"/><rect width="400" height="300" fill="url(#s)"/><circle cx="325" cy="65" r="42" fill="${t[2]}" opacity=".65"/><path d="${t[3]}" fill="${t[0]}" opacity=".78"/><path d="${t[3]}" transform="translate(0,18) scale(1,.82)" fill="${t[4]}" opacity=".25"/></svg>`);
  }

  const photoLibrary = [
    ['workspace', 'Studio desk'], ['team', 'Creative team'], ['meeting', 'Meeting collaboration'], ['designer', 'Design workspace'], ['coffee', 'Coffee still'],
    ['food', 'Restaurant dish'], ['portrait', 'Creator portrait'], ['landscape', 'Open landscape'], ['city', 'City skyline'],
    ['fashion', 'Fashion editorial'], ['fitness', 'Training energy'], ['wedding', 'Wedding table'], ['music', 'Live music']
  ].map(([kind, label], i) => ({ kind, label, src: `assets/stock/${kind}.jpg`, id: 'photo_' + i }));

  const templates = [
    { id: 'bold-launch', name: 'Bold product launch', cat: 'Presentation', type: 'presentation', colors: palettes[0], variant: 0 },
    { id: 'pitch-dark', name: 'Modern pitch deck', cat: 'Presentation', type: 'presentation', colors: palettes[1], variant: 1 },
    { id: 'minimal-doc', name: 'Minimal report', cat: 'Docs', type: 'doc', colors: palettes[6], variant: 2 },
    { id: 'sale-post', name: 'Sale announcement', cat: 'Social media', type: 'instagram', colors: ['#4c0519', '#f43f5e', '#fbbf24', '#fff1f2'], variant: 3 },
    { id: 'quote-post', name: 'Inspirational quote', cat: 'Social media', type: 'instagram', colors: palettes[5], variant: 1 },
    { id: 'story-event', name: 'Event story', cat: 'Social media', type: 'story', colors: ['#140b2d', '#8b5cf6', '#22d3ee', '#fdf4ff'], variant: 2 },
    { id: 'poster-music', name: 'Music event poster', cat: 'Marketing', type: 'poster', colors: ['#180828', '#e879f9', '#facc15', '#fff'], variant: 0 },
    { id: 'youtube-review', name: 'Video review thumbnail', cat: 'Video', type: 'youtube', colors: ['#111827', '#ef4444', '#f97316', '#ffffff'], variant: 1 },
    { id: 'business-card', name: 'Elegant business card', cat: 'Business', type: 'card', colors: palettes[6], variant: 2 },
    { id: 'resume-clean', name: 'Clean resume', cat: 'Business', type: 'resume', colors: ['#ffffff', '#334155', '#8b3dff', '#f8fafc'], variant: 3 },
    { id: 'wedding', name: 'Wedding invitation', cat: 'Events', type: 'invitation', colors: ['#fff7ed', '#c2410c', '#fbbf24', '#7c2d12'], variant: 1 },
    { id: 'restaurant', name: 'Restaurant flyer', cat: 'Marketing', type: 'flyer', colors: ['#052e16', '#16a34a', '#fde68a', '#fff'], variant: 0 },
    { id: 'logo-orbit', name: 'Orbit logo', cat: 'Branding', type: 'logo', colors: ['#ffffff', '#8b3dff', '#00c4cc', '#111827'], variant: 2 },
    { id: 'infographic', name: 'Process infographic', cat: 'Education', type: 'doc', colors: ['#f8fafc', '#2563eb', '#22c55e', '#0f172a'], variant: 3 },
    { id: 'moodboard', name: 'Creative moodboard', cat: 'Social media', type: 'instagram', colors: ['#fafaf9', '#a8a29e', '#f5f5f4', '#1c1917'], variant: 0 },
    { id: 'certificate', name: 'Certificate', cat: 'Education', type: 'doc', colors: ['#fffbeb', '#b45309', '#78350f', '#ffffff'], variant: 1 },
    { id: 'whiteboard-plan', name: 'Planning whiteboard', cat: 'Whiteboard', type: 'whiteboard', colors: ['#ffffff', '#2563eb', '#f59e0b', '#f8fafc'], variant: 2 },
    { id: 'photo-collage', name: 'Photo collage', cat: 'Photo', type: 'instagram', colors: ['#f8fafc', '#0f172a', '#e2e8f0', '#ffffff'], variant: 3 }
  ];

  const state = {
    screen: 'home',
    projects: [],
    project: null,
    canvas: null,
    currentPage: 0,
    zoom: 1,
    fit: 1,
    activePanel: 'templates',
    panelOpen: true,
    elementCategory: null,
    undoStack: [],
    redoStack: [],
    suppressHistory: false,
    clipboard: null,
    uploads: [],
    openMenu: null,
    presentationPage: 0,
    editorMode: 'editing',
    pageThumbnailsHidden: false,
    search: ''
  };

  function loadStoredProjects() {
    try {
      state.projects = JSON.parse(localStorage.getItem('sheshat.projects') || '[]');
    } catch (e) {
      state.projects = [];
    }
  }
  function persistProjects() {
    try { localStorage.setItem('sheshat.projects', JSON.stringify(state.projects)); } catch (e) { console.warn(e); }
  }

  function toast(message) {
    let stack = $('.toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.className = 'toast-stack';
      document.body.appendChild(stack);
    }
    const item = document.createElement('div');
    item.className = 'toast';
    item.textContent = message;
    stack.appendChild(item);
    setTimeout(() => item.remove(), 3000);
  }

  function getType(key) {
    return designTypes.find(t => t.key === key) || designTypes[0];
  }

  function createProject(typeKey, templateId) {
    const type = getType(typeKey);
    const project = {
      id: uid(),
      title: 'Untitled design',
      type: type.key,
      width: type.w,
      height: type.h,
      created: Date.now(),
      modified: Date.now(),
      pages: [{ id: uid(), json: null }],
      uploads: [],
      preview: ''
    };
    state.projects.unshift(project);
    state.project = project;
    if (templateId) applyTemplateByIdAfterOpen = templateId;
    persistProjects();
    openEditor(project.id);
  }

  let applyTemplateByIdAfterOpen = null;

  function serializeCanvas() {
    if (!state.canvas) return null;
    return JSON.stringify(state.canvas.toJSON(['id', 'name', 'locked', 'selectable', 'isBackground']));
  }

  function captureHistory() {
    if (!state.canvas || state.suppressHistory) return;
    const data = serializeCanvas();
    if (!data) return;
    const last = state.undoStack[state.undoStack.length - 1];
    if (last !== data) {
      state.undoStack.push(data);
      if (state.undoStack.length > 60) state.undoStack.shift();
      state.redoStack = [];
    }
    scheduleSave();
    scheduleThumbUpdate();
    syncHistoryButtons();
  }

  function syncHistoryButtons() {
    const undoBtn = $('#undoTop'), redoBtn = $('#redoTop');
    if (undoBtn) { undoBtn.disabled = state.undoStack.length < 2; undoBtn.hidden = state.undoStack.length < 2; }
    if (redoBtn) { redoBtn.disabled = !state.redoStack.length; redoBtn.hidden = !state.redoStack.length; }
  }

  function restoreCanvas(json, cb) {
    if (!state.canvas) {
      if (cb) cb();
      return;
    }
    if (!json) {
      state.suppressHistory = true;
      state.canvas.discardActiveObject();
      state.canvas.getObjects().slice().forEach(o => state.canvas.remove(o));
      state.canvas.setBackgroundImage(null, state.canvas.renderAll.bind(state.canvas));
      state.canvas.backgroundColor = '#ffffff';
      state.canvas.renderAll();
      state.suppressHistory = false;
      updateSelectionToolbar();
      if (cb) cb();
      return;
    }
    state.suppressHistory = true;
    state.canvas.loadFromJSON(json, () => {
      state.canvas.renderAll();
      state.suppressHistory = false;
      updateSelectionToolbar();
      updatePageThumbs();
      if (cb) cb();
    });
  }

  function saveCurrentPageJson() {
    if (!state.project || !state.canvas) return;
    state.project.pages[state.currentPage].json = serializeCanvas();
  }

  function saveProject(immediate) {
    if (!state.project) return;
    saveCurrentPageJson();
    state.project.modified = Date.now();
    try {
      const maxDim = 260;
      const mult = Math.min(maxDim / state.project.width, maxDim / state.project.height);
      state.project.preview = state.canvas.toDataURL({ format: 'png', multiplier: Math.max(.05, mult) });
    } catch (e) {}
    const idx = state.projects.findIndex(p => p.id === state.project.id);
    if (idx >= 0) state.projects[idx] = state.project;
    else state.projects.unshift(state.project);
    persistProjects();
    const saveState = $('#saveState');
    if (saveState) saveState.innerHTML = '<span class="dot"></span> Saved locally';
  }


  let thumbTimer = null;
  function scheduleThumbUpdate() {
    clearTimeout(thumbTimer);
    thumbTimer = setTimeout(() => {
      if (state.screen === 'editor' && state.canvas) updatePageThumbs();
    }, 420);
  }

  let saveTimer = null;
  function scheduleSave() {
    const saveState = $('#saveState');
    if (saveState) saveState.innerHTML = '<span class="dot" style="background:#f59e0b"></span> Saving...';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => saveProject(), 550);
  }

  function gradientRect(w, h, colors, angle) {
    const c = colors || ['#111827', '#8b3dff', '#00c4cc'];
    return new fabric.Rect({
      left: 0,
      top: 0,
      width: w,
      height: h,
      selectable: false,
      evented: false,
      isBackground: true,
      fill: new fabric.Gradient({
        type: 'linear',
        gradientUnits: 'pixels',
        coords: { x1: 0, y1: 0, x2: angle === 90 ? 0 : w, y2: angle === 90 ? h : h * .7 },
        colorStops: [
          { offset: 0, color: c[0] },
          { offset: .55, color: c[1] || c[0] },
          { offset: 1, color: c[2] || c[1] || c[0] }
        ]
      })
    });
  }

  function setCanvasBackground(colors, solid) {
    if (!state.canvas || !state.project) return;
    if (solid) {
      state.canvas.setBackgroundImage(null, state.canvas.renderAll.bind(state.canvas));
      state.canvas.backgroundColor = colors[0];
    } else {
      state.canvas.backgroundColor = '#ffffff';
      state.canvas.setBackgroundImage(gradientRect(state.project.width, state.project.height, colors), state.canvas.renderAll.bind(state.canvas));
    }
    captureHistory();
  }

  function textbox(text, opts) {
    return new fabric.Textbox(text, Object.assign({
      width: 420,
      fontSize: 56,
      fontFamily: 'Inter',
      fill: '#111827',
      fontWeight: 700,
      lineHeight: 1.05,
      splitByGrapheme: false,
      editable: true
    }, opts || {}));
  }

  function circle(opts) { return new fabric.Circle(Object.assign({ radius: 80, fill: '#8b3dff' }, opts || {})); }
  function rect(opts) { return new fabric.Rect(Object.assign({ width: 180, height: 100, rx: 12, ry: 12, fill: '#8b3dff' }, opts || {})); }
  function triangle(opts) { return new fabric.Triangle(Object.assign({ width: 160, height: 140, fill: '#8b3dff' }, opts || {})); }

  function starShape(opts) {
    const pts = [];
    const spikes = 5, outer = 90, inner = 38;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 ? inner : outer;
      const a = (Math.PI / spikes) * i - Math.PI / 2;
      pts.push({ x: outer + r * Math.cos(a), y: outer + r * Math.sin(a) });
    }
    return new fabric.Polygon(pts, Object.assign({ fill: '#facc15' }, opts || {}));
  }

  function heartShape(opts) {
    const path = 'M50 88 C-10 45 8 0 50 24 C92 0 110 45 50 88Z';
    return new fabric.Path(path, Object.assign({ fill: '#f43f5e' }, opts || {}));
  }

  function arrowShape(opts) {
    return new fabric.Path('M0 35h95V10l55 40-55 40V55H0z', Object.assign({ fill: '#111827' }, opts || {}));
  }

  function lineShape(opts) {
    return new fabric.Line([0, 0, 220, 0], Object.assign({ stroke: '#111827', strokeWidth: 8, strokeLineCap: 'round' }, opts || {}));
  }

  function addObject(obj, center) {
    if (!state.canvas) return;
    if (center) state.canvas.centerObject(obj);
    state.canvas.add(obj);
    state.canvas.setActiveObject(obj);
    state.canvas.renderAll();
    captureHistory();
  }

  function clearCanvas() {
    if (!state.canvas) return;
    state.suppressHistory = true;
    state.canvas.discardActiveObject();
    state.canvas.getObjects().forEach(o => state.canvas.remove(o));
    state.canvas.setBackgroundImage(null, state.canvas.renderAll.bind(state.canvas));
    state.canvas.backgroundColor = '#ffffff';
    state.suppressHistory = false;
    state.canvas.renderAll();
  }

  function addTextPreset(kind) {
    const cx = state.project.width / 2;
    const cy = state.project.height / 2;
    let obj;
    if (kind === 'heading') obj = textbox('Add a heading', { left: cx - 340, top: cy - 90, width: 680, fontSize: 92, fontWeight: 800, textAlign: 'center' });
    else if (kind === 'subheading') obj = textbox('Add a subheading', { left: cx - 250, top: cy - 40, width: 500, fontSize: 46, fontWeight: 650, textAlign: 'center' });
    else if (kind === 'body') obj = textbox('Add a little bit of body text. Select this text to change the font, color, size, spacing, and alignment.', { left: cx - 260, top: cy - 55, width: 520, fontSize: 26, fontWeight: 400, lineHeight: 1.35, textAlign: 'center' });
    else obj = textbox('Your paragraph text', { left: cx - 260, top: cy - 34, width: 520, fontSize: 38, fontWeight: 400, textAlign: 'center' });
    addObject(obj);
    setTimeout(() => {
      try {
        if (obj.enterEditing) {
          obj.enterEditing();
          if (obj.selectAll) obj.selectAll();
          state.canvas.renderAll();
        }
      } catch (e) {}
    }, 0);
  }

  function addShape(kind) {
    const w = state.project.width, h = state.project.height;
    const base = { left: w / 2 - 100, top: h / 2 - 90 };
    let obj;
    if (kind === 'rect') obj = rect(Object.assign({}, base, { width: 220, height: 160, fill: '#8b3dff' }));
    if (kind === 'square') obj = rect(Object.assign({}, base, { width: 170, height: 170, fill: '#00c4cc' }));
    if (kind === 'circle') obj = circle(Object.assign({}, base, { radius: 100, fill: '#f43f5e' }));
    if (kind === 'triangle') obj = triangle(Object.assign({}, base, { fill: '#f59e0b' }));
    if (kind === 'star') obj = starShape(Object.assign({}, base, { fill: '#facc15' }));
    if (kind === 'heart') obj = heartShape(Object.assign({}, base, { fill: '#f43f5e' }));
    if (kind === 'arrow') obj = arrowShape(Object.assign({}, base, { fill: '#111827' }));
    if (kind === 'line') obj = lineShape(Object.assign({}, base, { stroke: '#111827' }));
    if (kind === 'blob') obj = new fabric.Path('M102 8c45 0 79 25 90 63 11 39-8 82-39 106-32 24-83 24-115-5C5 140-6 91 9 53 24 18 62 8 102 8z', Object.assign({}, base, { fill: '#22c55e' }));
    if (obj) addObject(obj);
  }

  function addChart(kind) {
    const w = state.project.width, h = state.project.height;
    const x = w / 2 - 260, y = h / 2 - 170;
    const group = [];
    group.push(rect({ left: x, top: y + 285, width: 520, height: 4, rx: 0, ry: 0, fill: '#cbd5e1' }));
    if (kind === 'bar') {
      const vals = [110, 190, 150, 250, 205];
      vals.forEach((v, i) => {
        group.push(rect({ left: x + 35 + i * 95, top: y + 285 - v, width: 55, height: v, rx: 8, ry: 8, fill: ['#8b3dff', '#00c4cc', '#f43f5e', '#f59e0b', '#22c55e'][i] }));
      });
    } else {
      const pts = [[30, 230], [120, 160], [220, 190], [315, 90], [430, 120], [510, 45]];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const dx = b[0] - a[0], dy = b[1] - a[1];
        const len = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx) * 180 / Math.PI;
        group.push(rect({ left: x + a[0], top: y + a[1], width: len, height: 8, rx: 4, ry: 4, fill: '#8b3dff', angle }));
      }
      pts.forEach(p => group.push(circle({ left: x + p[0] - 9, top: y + p[1] - 9, radius: 9, fill: '#fff', stroke: '#8b3dff', strokeWidth: 5 })));
    }
    addObject(new fabric.Group(group, { left: x, top: y }));
  }

  function addTable() {
    const x = state.project.width / 2 - 270, y = state.project.height / 2 - 170;
    const parts = [];
    const rows = 4, cols = 3, cw = 180, rh = 82;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      parts.push(rect({ left: x + c * cw, top: y + r * rh, width: cw, height: rh, rx: 0, ry: 0, fill: r === 0 ? '#8b3dff' : '#ffffff', stroke: '#cbd5e1', strokeWidth: 2 }));
      parts.push(textbox(r === 0 ? ['Column', 'Metric', 'Status'][c] : 'Cell text', { left: x + c * cw + 20, top: y + r * rh + 26, width: cw - 40, fontSize: 20, fontWeight: r === 0 ? 750 : 450, fill: r === 0 ? '#ffffff' : '#334155' }));
    }
    addObject(new fabric.Group(parts, { left: x, top: y }));
  }

  function addSticker(kind) {
    const w = state.project.width, h = state.project.height;
    const x = w / 2 - 150, y = h / 2 - 120;
    let group;
    if (kind === 'sparkle') {
      group = new fabric.Group([
        new fabric.Path('M70 0 88 52l52 18-52 18-18 52-18-52-52-18 52-18z', { left: 50, top: 10, fill: '#facc15' }),
        new fabric.Path('M20 115 29 140l25 9-25 9-9 25-9-25-25-9 25-9z', { left: 5, top: 100, fill: '#8b3dff' }),
        new fabric.Path('M165 100l10 28 28 10-28 10-10 28-10-28-28-10 28-10z', { left: 150, top: 85, fill: '#00c4cc' })
      ], { left: x, top: y });
    } else if (kind === 'badge') {
      group = new fabric.Group([
        circle({ left: 0, top: 0, radius: 100, fill: '#8b3dff' }),
        circle({ left: 18, top: 18, radius: 82, fill: 'transparent', stroke: '#ffffff', strokeWidth: 5 }),
        textbox('NEW', { left: 25, top: 72, width: 150, fontSize: 46, fontWeight: 900, fill: '#fff', textAlign: 'center' })
      ], { left: x, top: y });
    } else {
      group = new fabric.Group([
        rect({ left: 0, top: 0, width: 270, height: 150, rx: 24, ry: 24, fill: '#111827' }),
        circle({ left: 28, top: 42, radius: 30, fill: '#00c4cc' }),
        rect({ left: 80, top: 42, width: 150, height: 16, rx: 8, ry: 8, fill: '#ffffff' }),
        rect({ left: 80, top: 75, width: 105, height: 16, rx: 8, ry: 8, fill: '#8b3dff' })
      ], { left: x, top: y });
    }
    addObject(group);
  }

  function addPhoto(src) {
    fabric.Image.fromURL(src, img => {
      const maxW = state.project.width * .68;
      const scale = Math.min(maxW / img.width, state.project.height * .68 / img.height, 1);
      img.set({ left: state.project.width / 2 - img.width * scale / 2, top: state.project.height / 2 - img.height * scale / 2, scaleX: scale, scaleY: scale, cornerStyle: 'circle' });
      state.canvas.add(img);
      state.canvas.setActiveObject(img);
      state.canvas.renderAll();
      captureHistory();
    }, { crossOrigin: 'anonymous' });
  }

  function fitText(text, x, y, w, size, color, weight, align, extra) {
    return textbox(text, Object.assign({
      left: x,
      top: y,
      width: w,
      fontSize: size,
      fill: color,
      fontWeight: weight || 750,
      textAlign: align || 'left',
      lineHeight: 1.04
    }, extra || {}));
  }

  function addTemplateChrome(objects, w, h, palette, label) {
    objects.push(circle({ left: w * .78, top: -h * .12, radius: Math.min(w, h) * .22, fill: rgba(palette[1], .5), selectable: true }));
    objects.push(circle({ left: -w * .08, top: h * .72, radius: Math.min(w, h) * .2, fill: rgba(palette[2], .42), selectable: true }));
    objects.push(fitText(label || 'SHESHAT', w * .06, h * .9, w * .32, Math.max(18, w * .012), rgba('#ffffff', .8), 800, 'left', { charSpacing: 180 }));
  }

  function buildTemplate(template, w, h) {
    const p = template.colors;
    const objects = [];
    const cx = w / 2;
    const dark = ['bold-launch', 'pitch-dark', 'sale-post', 'story-event', 'poster-music', 'youtube-review', 'restaurant'].includes(template.id);
    const ink = dark ? '#ffffff' : '#111827';
    const sub = dark ? rgba('#ffffff', .78) : '#475569';

    if (template.id === 'bold-launch') {
      objects.push(rect({ left: w * .07, top: h * .115, width: w * .075, height: h * .012, rx: 999, ry: 999, fill: p[2] }));
      objects.push(fitText('LAUNCH\nSOMETHING\nBIGGER', w * .07, h * .15, w * .58, h * .105, '#ffffff', 850, 'left', { fontFamily: 'Montserrat' }));
      objects.push(fitText('A clean, confident template for your next big announcement.', w * .075, h * .62, w * .42, h * .028, rgba('#ffffff', .92), 500));
      objects.push(fitText('2026 PRODUCT RELEASE', w * .075, h * .78, w * .32, h * .018, rgba('#ffffff', .82), 800, 'left', { charSpacing: 170 }));
    } else if (template.id === 'pitch-dark') {
      objects.push(fitText('Invest in the\nfuture of work', w * .08, h * .16, w * .52, h * .09, '#ffffff', 820, 'left', { fontFamily: 'Montserrat' }));
      objects.push(fitText('Series A pitch deck · 2026', w * .083, h * .09, w * .3, h * .022, p[2], 800, 'left', { charSpacing: 90 }));
      objects.push(rect({ left: w * .65, top: h * .18, width: w * .25, height: h * .5, rx: 24, ry: 24, fill: '#fff7ed' }));
      addChartLike(objects, w * .685, h * .3, w * .18, h * .24, p);
      objects.push(fitText('42% faster workflows', w * .68, h * .59, w * .18, h * .026, '#111827', 800, 'left'));
    } else if (template.id === 'sale-post') {
      objects.push(fitText('MEGA\nSALE', w * .1, h * .17, w * .8, h * .17, '#ffffff', 900, 'center', { fontFamily: 'Bebas Neue' }));
      objects.push(rect({ left: w * .24, top: h * .58, width: w * .52, height: h * .11, rx: 999, ry: 999, fill: p[2], angle: -3 }));
      objects.push(fitText('UP TO 70% OFF', w * .25, h * .615, w * .5, h * .045, '#451a03', 900, 'center'));
      objects.push(fitText('This weekend only', w * .3, h * .76, w * .4, h * .035, rgba('#ffffff', .84), 650, 'center'));
      objects.push(starShape({ left: w * .08, top: h * .11, scaleX: .7, scaleY: .7, fill: p[2], angle: 18 }));
      objects.push(starShape({ left: w * .82, top: h * .72, scaleX: .55, scaleY: .55, fill: '#ffffff', angle: -15 }));
    } else if (template.id === 'quote-post') {
      objects.push(fitText('“Design is the silent ambassador of your brand.”', w * .13, h * .25, w * .74, h * .078, '#ffffff', 650, 'center', { fontFamily: 'Playfair Display', lineHeight: 1.15 }));
      objects.push(rect({ left: w * .43, top: h * .66, width: w * .14, height: h * .008, rx: 999, ry: 999, fill: p[2] }));
      objects.push(fitText('SHESHAT STUDIO', w * .34, h * .71, w * .32, h * .025, rgba('#ffffff', .74), 800, 'center', { charSpacing: 180 }));
    } else if (template.id === 'story-event') {
      objects.push(fitText('LIVE\nEVENT', w * .11, h * .16, w * .78, h * .105, '#ffffff', 900, 'center', { fontFamily: 'Bebas Neue' }));
      objects.push(fitText('FRIDAY · 7 PM', w * .25, h * .49, w * .5, h * .027, p[2], 850, 'center', { charSpacing: 150 }));
      objects.push(rect({ left: w * .18, top: h * .6, width: w * .64, height: h * .1, rx: 24, ry: 24, fill: rgba('#ffffff', .14), stroke: rgba('#ffffff', .35), strokeWidth: 2 }));
      objects.push(fitText('Save your seat', w * .27, h * .633, w * .46, h * .031, '#ffffff', 780, 'center'));
      objects.push(circle({ left: w * .1, top: h * .75, radius: w * .12, fill: rgba(p[1], .55) }));
      objects.push(circle({ left: w * .77, top: h * .08, radius: w * .09, fill: rgba(p[2], .45) }));
    } else if (template.id === 'poster-music') {
      objects.push(fitText('NEON\nNIGHTS', w * .08, h * .13, w * .84, h * .12, '#ffffff', 900, 'center', { fontFamily: 'Bebas Neue' }));
      objects.push(fitText('A late-night electronic music showcase', w * .22, h * .47, w * .56, h * .025, rgba('#ffffff', .78), 600, 'center'));
      objects.push(rect({ left: w * .17, top: h * .58, width: w * .66, height: h * .16, rx: 20, ry: 20, fill: rgba('#000000', .28), stroke: rgba('#ffffff', .3), strokeWidth: 2 }));
      objects.push(fitText('SAT 14 NOV · DOORS 8 PM', w * .22, h * .625, w * .56, h * .027, p[2], 850, 'center'));
      objects.push(fitText('THE PULSE CLUB', w * .28, h * .68, w * .44, h * .024, '#ffffff', 750, 'center'));
    } else if (template.id === 'youtube-review') {
      objects.push(rect({ left: w * .05, top: h * .1, width: w * .45, height: h * .72, rx: 34, ry: 34, fill: rgba('#ffffff', .08), stroke: '#ffffff', strokeWidth: 5 }));
      objects.push(fitText('I TESTED\nIT ALL', w * .09, h * .18, w * .42, h * .13, '#ffffff', 900, 'left', { fontFamily: 'Montserrat' }));
      objects.push(rect({ left: w * .57, top: h * .16, width: w * .32, height: h * .48, rx: 22, ry: 22, fill: p[1], angle: 5 }));
      objects.push(circle({ left: w * .68, top: h * .29, radius: w * .05, fill: '#ffffff' }));
      objects.push(fitText('2026', w * .64, h * .55, w * .18, h * .08, '#ffffff', 900, 'center'));
    } else if (template.id === 'business-card') {
      objects.push(rect({ left: 0, top: 0, width: w, height: h, rx: 0, ry: 0, fill: '#111111', selectable: false, evented: false, isBackground: true }));
      objects.push(fitText('AVERY\nSTONE', w * .08, h * .18, w * .42, h * .13, '#ffffff', 800, 'left', { fontFamily: 'Montserrat' }));
      objects.push(fitText('Creative Director', w * .085, h * .55, w * .34, h * .055, '#d4af37', 600, 'left'));
      objects.push(fitText('hello@sheshat.local\n+1 555 0199\nsheshat dot', w * .62, h * .32, w * .28, h * .047, rgba('#ffffff', .8), 500, 'right', { lineHeight: 1.55 }));
      objects.push(circle({ left: w * .78, top: h * .09, radius: h * .12, fill: 'transparent', stroke: '#d4af37', strokeWidth: 4 }));
    } else if (template.id === 'resume-clean') {
      objects.push(rect({ left: 0, top: 0, width: w * .32, height: h, rx: 0, ry: 0, fill: '#ede9fe', selectable: false, evented: false, isBackground: true }));
      objects.push(circle({ left: w * .07, top: h * .06, radius: w * .09, fill: p[2] }));
      objects.push(fitText('Maya\nChen', w * .38, h * .08, w * .5, h * .065, '#111827', 850, 'left', { fontFamily: 'Montserrat' }));
      objects.push(fitText('Product Designer', w * .385, h * .22, w * .4, h * .024, p[2], 700, 'left'));
      objects.push(fitText('EXPERIENCE', w * .38, h * .32, w * .25, h * .018, '#64748b', 850, 'left', { charSpacing: 120 }));
      objects.push(fitText('Senior Designer · Northstar\n2022 — Present\n\nLed brand systems, design operations, and high-craft product launches.', w * .38, h * .37, w * .5, h * .021, '#334155', 500, 'left', { lineHeight: 1.45 }));
      objects.push(fitText('CONTACT\nhello@sheshat.local\nPortfolio\nsheshat dot', w * .07, h * .32, w * .2, h * .019, '#334155', 600, 'left', { lineHeight: 1.55 }));
      objects.push(fitText('SKILLS\nBrand\nInterface\nMotion\nResearch', w * .07, h * .58, w * .2, h * .019, '#334155', 600, 'left', { lineHeight: 1.55 }));
    } else if (template.id === 'wedding') {
      objects.push(rect({ left: w * .08, top: h * .06, width: w * .84, height: h * .88, rx: 24, ry: 24, fill: 'transparent', stroke: p[2], strokeWidth: 5 }));
      objects.push(fitText('Elena\n&\nJulian', w * .19, h * .2, w * .62, h * .085, '#7c2d12', 700, 'center', { fontFamily: 'Playfair Display', lineHeight: 1.05 }));
      objects.push(fitText('INVITE YOU TO CELEBRATE THEIR WEDDING', w * .25, h * .57, w * .5, h * .018, '#9a3412', 800, 'center', { charSpacing: 110 }));
      objects.push(fitText('Saturday, June 20, 2026\nHalf past four in the afternoon\nThe Rose Garden Estate', w * .25, h * .65, w * .5, h * .022, '#7c2d12', 500, 'center', { fontFamily: 'Playfair Display', lineHeight: 1.5 }));
    } else if (template.id === 'restaurant') {
      objects.push(fitText('FRESH\nPASTA\nNIGHT', w * .08, h * .11, w * .58, h * .07, '#ffffff', 900, 'left'));
      objects.push(circle({ left: w * .62, top: h * .13, radius: w * .16, fill: '#fde68a' }));
      objects.push(circle({ left: w * .66, top: h * .18, radius: w * .1, fill: '#16a34a' }));
      objects.push(fitText('Every Thursday · 5–10 PM', w * .1, h * .44, w * .44, h * .028, '#fde68a', 800, 'left'));
      objects.push(rect({ left: w * .08, top: h * .74, width: w * .84, height: h * .12, rx: 18, ry: 18, fill: rgba('#ffffff', .12) }));
      objects.push(fitText('Handmade noodles, seasonal sauces, natural wine.', w * .12, h * .775, w * .75, h * .023, '#ffffff', 650, 'left'));
    } else if (template.id === 'logo-orbit') {
      objects.push(circle({ left: w * .25, top: h * .18, radius: w * .25, fill: 'transparent', stroke: p[1], strokeWidth: w * .035 }));
      objects.push(circle({ left: w * .31, top: h * .24, radius: w * .19, fill: 'transparent', stroke: p[2], strokeWidth: w * .025, angle: 30 }));
      objects.push(circle({ left: w * .47, top: h * .38, radius: w * .055, fill: '#111827' }));
      objects.push(fitText('ORBIT', w * .2, h * .74, w * .6, h * .085, '#111827', 900, 'center', { charSpacing: 220 }));
    } else if (template.id === 'infographic') {
      objects.push(fitText('How ideas become products', w * .09, h * .08, w * .72, h * .047, '#0f172a', 850, 'left'));
      const steps = [['01', 'Discover', p[1]], ['02', 'Design', p[2]], ['03', 'Deliver', '#f97316']];
      steps.forEach((s, i) => {
        const yy = h * (.23 + i * .2);
        objects.push(circle({ left: w * .12, top: yy, radius: w * .045, fill: s[2] }));
        objects.push(fitText(s[0], w * .092, yy + h * .025, w * .1, h * .024, '#fff', 850, 'center'));
        objects.push(fitText(s[1], w * .22, yy, w * .3, h * .032, '#0f172a', 800, 'left'));
        objects.push(fitText('A concise explanation with space for your own process detail.', w * .22, yy + h * .055, w * .58, h * .017, '#64748b', 500, 'left'));
      });
    } else if (template.id === 'moodboard') {
      objects.push(rect({ left: w * .07, top: h * .08, width: w * .4, height: h * .34, rx: 18, ry: 18, fill: '#d6d3d1' }));
      objects.push(rect({ left: w * .53, top: h * .08, width: w * .4, height: h * .2, rx: 18, ry: 18, fill: '#a8a29e' }));
      objects.push(rect({ left: w * .53, top: h * .34, width: w * .4, height: h * .28, rx: 18, ry: 18, fill: '#292524' }));
      objects.push(rect({ left: w * .07, top: h * .48, width: w * .4, height: h * .2, rx: 18, ry: 18, fill: '#f5f5f4', stroke: '#d6d3d1', strokeWidth: 2 }));
      objects.push(fitText('NEUTRAL\nTERRITORY', w * .09, h * .74, w * .56, h * .066, '#1c1917', 850, 'left'));
    } else if (template.id === 'certificate') {
      objects.push(rect({ left: w * .04, top: h * .04, width: w * .92, height: h * .92, rx: 12, ry: 12, fill: 'transparent', stroke: '#b45309', strokeWidth: 6 }));
      objects.push(fitText('Certificate of Achievement', w * .16, h * .16, w * .68, h * .052, '#78350f', 700, 'center', { fontFamily: 'Playfair Display' }));
      objects.push(fitText('This certifies that', w * .3, h * .3, w * .4, h * .021, '#92400e', 500, 'center', { fontFamily: 'Playfair Display' }));
      objects.push(fitText('Jordan Lee', w * .22, h * .39, w * .56, h * .068, '#111827', 700, 'center', { fontFamily: 'Playfair Display' }));
      objects.push(rect({ left: w * .32, top: h * .58, width: w * .36, height: h * .006, rx: 0, ry: 0, fill: '#b45309' }));
      objects.push(fitText('For outstanding creative accomplishment', w * .24, h * .64, w * .52, h * .02, '#78350f', 500, 'center'));
    } else if (template.id === 'whiteboard-flow') {
      const labels = ['Idea', 'Research', 'Prototype', 'Launch'];
      labels.forEach((label, i) => {
        const xx = w * (.08 + i * .23);
        objects.push(rect({ left: xx, top: h * .32, width: w * .16, height: h * .18, rx: 20, ry: 20, fill: ['#dcfce7', '#dbeafe', '#ffedd5', '#fce7f3'][i], stroke: ['#22c55e', '#3b82f6', '#f97316', '#ec4899'][i], strokeWidth: 4 }));
        objects.push(fitText(label, xx + w * .025, h * .39, w * .11, h * .035, '#111827', 800, 'center'));
        if (i < labels.length - 1) objects.push(arrowShape({ left: xx + w * .17, top: h * .39, scaleX: .65, scaleY: .5, fill: '#64748b' }));
      });
      objects.push(fitText('Project flow', w * .08, h * .13, w * .4, h * .055, '#111827', 850, 'left'));
    } else if (template.id === 'photo-collage') {
      objects.push(rect({ left: w * .08, top: h * .08, width: w * .52, height: h * .52, rx: 24, ry: 24, fill: '#38bdf8' }));
      objects.push(rect({ left: w * .64, top: h * .08, width: w * .28, height: h * .28, rx: 24, ry: 24, fill: '#f8fafc' }));
      objects.push(rect({ left: w * .64, top: h * .42, width: w * .28, height: h * .28, rx: 24, ry: 24, fill: '#0f172a', stroke: '#e2e8f0', strokeWidth: 2 }));
      objects.push(fitText('WEEKEND\nIN FRAME', w * .1, h * .76, w * .56, h * .07, '#ffffff', 900, 'left'));
    } else if (template.id === 'minimal-doc') {
      objects.push(fitText('Annual\nCreative Report', w * .1, h * .12, w * .62, h * .075, '#111111', 800, 'left'));
      objects.push(fitText('A quiet, confident document template with room for strong ideas.', w * .105, h * .35, w * .42, h * .024, '#525252', 500, 'left', { lineHeight: 1.45 }));
      objects.push(rect({ left: w * .1, top: h * .52, width: w * .72, height: h * .008, rx: 0, ry: 0, fill: '#111111' }));
      objects.push(fitText('2026', w * .72, h * .11, w * .18, h * .06, '#a3a3a3', 800, 'right'));
    }

    if (!objects.length) {
      objects.push(fitText(template.name, w * .12, h * .2, w * .76, Math.min(w, h) * .09, ink, 850, 'center'));
      objects.push(fitText('Customize every part of this design.', w * .24, h * .58, w * .52, Math.min(w, h) * .032, sub, 500, 'center'));
      addTemplateChrome(objects, w, h, p, 'SHESHAT');
    }
    return { objects, gradient: !['business-card', 'resume-clean', 'logo-orbit', 'infographic', 'moodboard', 'certificate', 'whiteboard-flow', 'minimal-doc', 'wedding'].includes(template.id), colors: p };
  }

  function addChartLike(objects, x, y, w, h, p) {
    const vals = [.45, .7, .55, .95];
    vals.forEach((v, i) => objects.push(rect({ left: x + i * w / 4, top: y + h * (1 - v), width: w / 7, height: h * v, rx: 8, ry: 8, fill: [p[1], p[2], '#f97316', '#22c55e'][i] })));
  }

  function applyTemplate(template) {
    if (!state.canvas || !state.project) return;
    clearCanvas();
    state.suppressHistory = true;
    const w = state.project.width;
    const h = state.project.height;
    const built = buildTemplate(template, w, h);
    const photoTemplates = {
      'bold-launch': 'meeting', 'pitch-dark': 'designer', 'sale-post': 'fashion', 'quote-post': 'landscape',
      'story-event': 'music', 'poster-music': 'music', 'youtube-review': 'portrait', 'restaurant': 'food',
      wedding: 'wedding', moodboard: 'fashion', 'photo-collage': 'landscape'
    };
    const finish = photoImg => {
      if (photoImg) {
        state.canvas.backgroundColor = '#111827';
        state.canvas.setBackgroundImage(null, state.canvas.renderAll.bind(state.canvas));
      } else if (built.gradient) {
        state.canvas.backgroundColor = '#ffffff';
        state.canvas.setBackgroundImage(gradientRect(w, h, built.colors), state.canvas.renderAll.bind(state.canvas));
      } else {
        state.canvas.setBackgroundImage(null, state.canvas.renderAll.bind(state.canvas));
        state.canvas.backgroundColor = built.colors[0] === '#ffffff' || built.colors[0] === '#fff' ? '#ffffff' : built.colors[0];
      }
      if (photoImg) {
        photoImg.set({ selectable: true, evented: true, hoverCursor: 'move' });
        state.canvas.add(photoImg);
        const shade = rect({
          left: 0, top: 0, width: w, height: h, rx: 0, ry: 0, selectable: false, evented: false,
          fill: new fabric.Gradient({
            type: 'linear', gradientUnits: 'pixels', coords: { x1: 0, y1: 0, x2: w, y2: 0 },
            colorStops: [
              { offset: 0, color: 'rgba(0,0,0,.56)' },
              { offset: .52, color: 'rgba(0,0,0,.30)' },
              { offset: 1, color: 'rgba(0,0,0,.08)' }
            ]
          })
        });
        state.canvas.add(shade);
      }
      built.objects.forEach(o => state.canvas.add(o));
      state.suppressHistory = false;
      state.canvas.renderAll();
      captureHistory();
      toast('Template applied');
    };
    const photo = photoTemplates[template.id];
    if (photo) {
      fabric.Image.fromURL(`assets/stock/${photo}.jpg`, img => {
        const scale = Math.max(w / img.width, h / img.height);
        img.set({ left: (w - img.width * scale) / 2, top: (h - img.height * scale) / 2, scaleX: scale, scaleY: scale });
        img.filters = [new fabric.Image.filters.Brightness({ brightness: template.id === 'wedding' ? .04 : -.24 })];
        img.applyFilters();
        finish(img);
      });
    } else finish(null);
  }

  function applyTemplateById(id) {
    const t = templates.find(x => x.id === id);
    if (t) applyTemplate(t);
  }

  /* ---------- Home ---------- */
  function cleanupHomeWaves() {
    if (typeof state.cleanupSlicedWaves === 'function') state.cleanupSlicedWaves();
    state.cleanupSlicedWaves = null;
  }

  function renderHome() {
    cleanupHomeWaves();
    state.screen = 'home';
    document.title = 'Creative suite — Design anything';
    const meaningfulProjects = state.projects.filter(p => (p.pages || []).some(pg => {
      try { const data = typeof (pg.data || pg.json) === 'string' ? JSON.parse(pg.data || pg.json) : (pg.data || pg.json); return data && Array.isArray(data.objects) && data.objects.length; } catch { return false; }
    }));
    const recent = meaningfulProjects.slice(0, 8);
    const quick = [
      ['templates', 'Templates', 'show-templates'],
      ['card', 'Business Card', 'new-project'],
      ['presentation', 'Presentation', 'new-project'],
      ['instagram', 'Social media', 'new-project'],
      ['youtube', 'Video', 'new-project'],
      ['card', 'Print', 'new-project'],
      ['doc', 'Doc', 'new-project'],
      ['whiteboard', 'Whiteboard', 'new-project'],
      ['doc', 'Sheet', 'new-project'],
      ['custom', 'Code', 'custom-size'],
      ['website', 'Website', 'custom-size'],
      ['doc', 'Email', 'custom-size'],
      ['custom', 'Magic Layers', 'custom-size'],
      ['custom', 'Custom size', 'custom-size'],
      ['uploads', 'Upload', 'import-project'],
      ['custom', 'More', 'show-templates']
    ];
    const cats = [
      ['presentation','Presentation'],['doc','Document'],['youtube','YouTube Thumbnail'],['story','YouTube Shorts'],['logo','Logo'],['instagram','Facebook Post'],['resume','Resume'],['doc','Doc'],['story','Your Story'],['whiteboard','Whiteboard'],['instagram','Instagram Post'],['flyer','Flyer'],['youtube','Landscape Video'],['website','Website'],['invitation','Invitation'],['poster','Poster'],['story','Mobile Video'],['card','Desktop Wallpaper'],['card','Business Card']
    ];
    $('#app').innerHTML = `
      <div class="home-shell canva-home">
        <header class="creative-product-nav" aria-label="Sheshat products">
          <a class="creative-product-brand" href="/home" aria-label="Sheshat home"><img src="/sheshat-logo-transparent.webp" alt="Sheshat"></a>
          <nav class="creative-product-switch" aria-label="Sheshat products">
            <a href="/home">Classroom</a>
            <a href="/creative/app/" class="active" aria-current="page">Creative</a>
          </nav>
          <div class="creative-product-actions">
            <button class="creative-product-profile" data-action="nav-account" aria-label="Open profile">${icon('user','fill')}</button>
          </div>
        </header>
        <div class="home-body">
        <aside class="home-rail" aria-label="Main navigation">
          <button class="rail-menu" aria-label="Toggle navigation">${icon('more')}</button>
          <button class="rail-create" data-action="new-project" data-type="presentation" aria-label="Create a design">${icon('plus')}</button>
          <span class="rail-create-label">Create</span>
          <button class="home-rail-item ai" data-action="nav-magic">${sheshatAiMark()}<span>Creative AI</span></button>
          ${homeRailItem('home', 'Home', true)}
          ${homeRailItem('folder', 'Projects', false)}
          ${homeRailItem('templates', 'Templates', false)}
          ${homeRailItem('brand', 'Brand', false)}
          ${homeRailItem('magic', 'Dream Lab', false)}
          ${homeRailItem('more', 'More', false)}
          <div class="rail-spacer"></div>
          <button class="home-rail-item" data-action="nav-bell">${icon('bell')}<span>Alerts</span></button>
          <button class="home-rail-item avatar-rail" data-action="nav-account"><span class="avatar">S</span><span>Profile</span></button>
        </aside>
        <main class="home-canvas-shell">
          <div class="home-canvas-card">
            <section class="home-hero">
              <div class="home-hero-waves" aria-hidden="true"></div>
              <h1>What will you create today?</h1>
              <nav class="hero-tabs" aria-label="Home sections">
                <button class="active" data-action="nav-home">${icon('home')} Home</button>
                <button data-action="show-templates">${icon('templates')} Templates</button>
              </nav>
              <label class="hero-search" aria-label="Search anything">${icon('search')}<input id="homeSearch" type="search" placeholder="Search anything" value="${esc(state.search)}"></label>
            </section>
            <section class="quick-strip" aria-label="Quick Create">
              ${quick.map(([type,label,action],i)=>`<button class="quick-item" data-action="${action}" data-type="${type==='website'?'doc':type}" title="${esc(label)}"><span class="quick-icon qi-${i}">${quickIcon(label)}</span><em>${esc(label)}</em></button>`).join('')}
            </section>
            <section class="home-section continue-section">
              <div class="home-section-head"><h2>Continue designing</h2><button data-action="show-projects">See all</button></div>
              ${recent.length ? `<div class="recent-strip" id="homeRecentRow">${recent.map(projectCard).join('')}</div>` : `<div class="empty-inline">Create a design and it will appear here.</div>`}
            </section>
            <section class="home-section templates-featured" id="templatesSection">
              <div class="home-section-head"><h2>Templates for you</h2><button data-action="show-templates">See all</button></div>
              <div class="template-carousel" id="homeTemplateRow">
                ${templates.map(templateCard).join('')}
              </div>
            </section>
            <section class="home-section">
              <div class="home-section-head"><h2>Browse template categories</h2></div>
              <div class="category-tile-grid">
                ${cats.map(([type,label],i)=>`<button class="category-tile ct-${i%8}" data-action="new-project" data-type="${type}"><span>${esc(label)}</span><i>${categoryThumb(type,i)}</i></button>`).join('')}
              </div>
            </section>
            <section class="home-section">
              <div class="home-section-head"><h2>Frequently used</h2><button data-action="show-templates">See all</button></div>
              <div class="popular-grid compact-row">
                ${designTypes.slice(0,12).map((t,i)=>`<button class="popular-card" data-action="new-project" data-type="${t.key}"><span class="popular-thumb pt-${i%8}">${popularThumb(t.key)}</span><strong>${esc(t.name)}</strong></button>`).join('')}
              </div>
            </section>
            <section class="home-section">
              <div class="home-section-head"><h2>Popular on Creative suite</h2><button data-action="show-templates">See all</button></div>
              <div class="popular-grid">
                ${designTypes.map((t,i)=>`<button class="popular-card" data-action="new-project" data-type="${t.key}"><span class="popular-thumb pt-${i%8}">${popularThumb(t.key)}</span><strong>${esc(t.name)}</strong></button>`).join('')}
              </div>
            </section>
            <section class="home-section local-capabilities">
              <div class="home-section-head"><h2>Design, edit and export</h2></div>
              <div class="capability-grid">
                ${[
                  ['image','Editable photos','Free local stock and uploads'],
                  ['text','Text and brand','Fonts, styles and color kits'],
                  ['elements','Elements','Shapes, charts, frames and grids'],
                  ['download','Exports','PNG, JPG, SVG, PDF and project files'],
                  ['pages','Multi-page','Duplicate, reorder and present pages'],
                  ['save','Autosave','Private local browser storage']
                ].map(([ic,t,d])=>`<button class="capability-card" data-action="new-project" data-type="presentation">${icon(ic)}<strong>${t}</strong><span>${d}</span></button>`).join('')}
              </div>
            </section>
          </div>
        </main>
        </div>
      </div>`;
    bindHome();
    const wavesHost = $('.home-hero-waves');
    if (wavesHost && window.mountSlicedWaves) {
      state.cleanupSlicedWaves = window.mountSlicedWaves(wavesHost, {
        color1: '#ffd9a8',
        color2: '#ff5fa2',
        color3: '#5b8cff',
        ribbons: 3,
        spacing: 28,
        perspective: 0.45,
        blur: 0.6,
        glow: 1,
        position: 0.32,
        mouseInteraction: true,
        opacity: 0.72,
        lightMode: true
      });
    }
    requestAnimationFrame(() => document.documentElement.classList.add('m-enter-done'));
  }

  function homeRailItem(ic,label,active) {
    const action = {home:'nav-home',folder:'nav-projects',templates:'nav-templates',brand:'nav-brand',card:'nav-print',magic:'nav-magic',more:'nav-more'}[ic] || 'nav-more';
    return `<button class="home-rail-item ${active?'active':''}" data-action="${action}">${icon(ic)}<span>${label}</span></button>`;
  }

  function quickIcon(label) {
    const q = label.toLowerCase();
    if (q.includes('business')) return icon('idCard');
    if (q.includes('presentation')) return icon('presentationScreen');
    if (q.includes('social')) return icon('heart');
    if (q.includes('video')) return icon('play');
    if (q === 'print') return icon('print');
    if (q === 'doc') return icon('fileText');
    if (q.includes('whiteboard')) return icon('squarePen');
    if (q === 'sheet') return icon('sheetGrid');
    if (q === 'code') return icon('codeBrackets');
    if (q.includes('website')) return icon('appWindow');
    if (q === 'email') return icon('mail');
    if (q.includes('magic')) return icon('layers');
    if (q.includes('custom')) return icon('crop');
    if (q === 'upload') return icon('cloudUpload');
    if (q === 'more') return icon('more');
    return icon('layoutGrid');
  }

  function categoryThumb(type,i) {
    const colors = ['#eadcff','#dff5ff','#ffe6ef','#fff3c9','#e4ffe8','#e8e9ff','#ffe9db','#e6f0ff'];
    const photo = {presentation:'meeting',doc:'workspace',youtube:'portrait',story:'fashion',logo:'designer',instagram:'fashion',resume:'portrait',whiteboard:'team',flyer:'food',website:'designer',invitation:'wedding',poster:'music',card:'coffee'}[type] || 'workspace';
    const vector = type === 'logo' ? 'color-wheel' : type === 'whiteboard' ? 'creator-tools' : type === 'doc' || type === 'website' ? 'editor-scene' : '';
    return `<span class="cat-thumb" style="background:${colors[i%colors.length]}"><img src="assets/stock/${photo}.jpg" alt="">${vector ? `<img class="cat-vector" src="assets/illustrations/${vector}.svg" alt="">` : ''}<b></b><i></i></span>`;
  }

  function popularThumb(type) {
    if (type === 'instagram') return '<span class="brand-thumb brand-thumb-post"><img src="assets/brands/instagram-official.svg" alt="Instagram"></span>';
    if (type === 'story') return '<span class="brand-thumb brand-thumb-story"><img src="assets/brands/instagram-official.svg" alt="Instagram"></span>';
    if (type === 'youtube') return '<span class="brand-thumb brand-thumb-youtube"><img src="assets/brands/youtube-official.svg" alt="YouTube"></span>';
    const [a, b, c] = getType(type).colors;
    const common = `<rect width="132" height="84" rx="8" fill="#f0f1f4"/>`;
    const shadow = 'filter="drop-shadow(0 2px 4px rgba(15,16,21,.16))"';
    const art = {
      presentation: `${common}<g ${shadow}><rect x="22" y="15" width="88" height="54" rx="5" fill="#fff"/><rect x="30" y="24" width="34" height="5" rx="2.5" fill="${b}"/><rect x="30" y="34" width="24" height="20" rx="3" fill="${a}" opacity=".88"/><rect x="60" y="42" width="36" height="4" rx="2" fill="#d7dce3"/><rect x="60" y="50" width="28" height="4" rx="2" fill="#e5e8ed"/><circle cx="98" cy="28" r="8" fill="${c}" opacity=".82"/></g>`,
      instagram: `${common}<g ${shadow}><rect x="43" y="8" width="46" height="68" rx="8" fill="#fff"/><rect x="49" y="15" width="34" height="34" rx="5" fill="${a}"/><circle cx="60" cy="30" r="7" fill="${b}" opacity=".82"/><path d="M49 43l10-9 8 7 7-5 9 13H49z" fill="${c}" opacity=".8"/><path d="M66 60c-4-3-7-5.4-7-8.2 0-2 1.5-3.5 3.4-3.5 1.5 0 2.8.8 3.6 2 .8-1.2 2.1-2 3.6-2 1.9 0 3.4 1.5 3.4 3.5 0 2.8-3 5.2-7 8.2z" fill="${b}"/></g>`,
      story: `${common}<g ${shadow}><rect x="49" y="4" width="34" height="76" rx="8" fill="#111827"/><rect x="53" y="9" width="26" height="66" rx="5" fill="${a}"/><circle cx="66" cy="29" r="10" fill="${b}" opacity=".86"/><path d="M53 61c8-15 17-18 26-28v42H53z" fill="${c}" opacity=".72"/><rect x="60" y="14" width="12" height="3" rx="1.5" fill="#fff" opacity=".82"/></g>`,
      poster: `${common}<g ${shadow}><rect x="45" y="7" width="42" height="70" rx="4" fill="${a}"/><circle cx="66" cy="30" r="15" fill="${b}"/><path d="M45 54c12-13 25-6 42-20v43H45z" fill="${c}" opacity=".9"/><rect x="52" y="59" width="28" height="4" rx="2" fill="#fff"/><rect x="56" y="66" width="20" height="3" rx="1.5" fill="#fff" opacity=".72"/></g>`,
      youtube: `${common}<g ${shadow}><rect x="18" y="18" width="96" height="50" rx="8" fill="${a}"/><rect x="18" y="18" width="96" height="50" rx="8" fill="#111827" opacity=".28"/><path d="M61 32v22l20-11z" fill="#fff"/><rect x="27" y="25" width="24" height="5" rx="2.5" fill="#fff" opacity=".8"/><rect x="87" y="56" width="18" height="5" rx="2.5" fill="${b}"/></g>`,
      logo: `${common}<g ${shadow}><rect x="38" y="10" width="56" height="56" rx="12" fill="#fff"/><circle cx="66" cy="38" r="18" fill="${b}"/><path d="M66 20a18 18 0 0 1 0 36c6-5 10-11 10-18s-4-13-10-18z" fill="${c}" opacity=".9"/><circle cx="60" cy="32" r="5" fill="#fff"/><rect x="49" y="69" width="34" height="4" rx="2" fill="#c9ced7"/></g>`,
      flyer: `${common}<g ${shadow}><rect x="42" y="7" width="48" height="70" rx="4" fill="#fff"/><rect x="48" y="13" width="36" height="24" rx="3" fill="${a}"/><path d="M48 33l12-10 9 7 8-5 7 12H48z" fill="${b}"/><rect x="49" y="44" width="28" height="5" rx="2.5" fill="${b}"/><rect x="49" y="54" width="34" height="3" rx="1.5" fill="#d7dce3"/><rect x="49" y="61" width="26" height="3" rx="1.5" fill="#e3e6eb"/><circle cx="83" cy="70" r="4" fill="${c}"/></g>`,
      card: `${common}<g ${shadow}><rect x="18" y="23" width="96" height="42" rx="6" fill="#fff"/><rect x="18" y="23" width="96" height="42" rx="6" fill="${a}" opacity=".08"/><rect x="29" y="34" width="29" height="6" rx="3" fill="${b}"/><rect x="29" y="46" width="38" height="3" rx="1.5" fill="#cfd5dd"/><rect x="29" y="53" width="30" height="3" rx="1.5" fill="#e0e4ea"/><circle cx="94" cy="39" r="9" fill="${c}" opacity=".9"/><path d="M82 63h32v2H18v-2z" fill="${b}" opacity=".55"/></g>`,
      invitation: `${common}<g ${shadow}><rect x="43" y="7" width="46" height="70" rx="5" fill="${a}"/><rect x="48" y="12" width="36" height="60" rx="4" fill="none" stroke="${b}" stroke-width="1.5" opacity=".7"/><circle cx="66" cy="29" r="9" fill="${c}"/><path d="M58 29c4-8 12-8 16 0-4 8-12 8-16 0z" fill="${b}" opacity=".75"/><rect x="55" y="46" width="22" height="4" rx="2" fill="${b}"/><rect x="52" y="55" width="28" height="3" rx="1.5" fill="#b98f62" opacity=".7"/></g>`,
      resume: `${common}<g ${shadow}><rect x="42" y="7" width="48" height="70" rx="4" fill="#fff"/><circle cx="56" cy="22" r="8" fill="${b}"/><rect x="68" y="16" width="15" height="4" rx="2" fill="${a}"/><rect x="68" y="24" width="12" height="3" rx="1.5" fill="#cfd5dd"/><rect x="49" y="38" width="34" height="4" rx="2" fill="${c}" opacity=".78"/><rect x="49" y="48" width="15" height="22" rx="2" fill="#e5e8ed"/><rect x="69" y="48" width="14" height="3" rx="1.5" fill="#cfd5dd"/><rect x="69" y="56" width="14" height="3" rx="1.5" fill="#dfe3e9"/><rect x="69" y="64" width="10" height="3" rx="1.5" fill="#e5e8ed"/></g>`,
      doc: `${common}<g ${shadow}><rect x="42" y="7" width="48" height="70" rx="4" fill="#fff"/><rect x="50" y="15" width="22" height="5" rx="2.5" fill="${b}"/><rect x="50" y="27" width="32" height="3" rx="1.5" fill="#d7dce3"/><rect x="50" y="34" width="32" height="3" rx="1.5" fill="#e0e4ea"/><rect x="50" y="41" width="25" height="3" rx="1.5" fill="#d7dce3"/><rect x="50" y="52" width="32" height="3" rx="1.5" fill="#e5e8ed"/><rect x="50" y="59" width="29" height="3" rx="1.5" fill="#e0e4ea"/><rect x="50" y="66" width="20" height="3" rx="1.5" fill="${c}" opacity=".55"/></g>`,
      whiteboard: `${common}<g ${shadow}><rect x="14" y="14" width="104" height="56" rx="7" fill="#fff"/><rect x="23" y="24" width="22" height="16" rx="3" fill="${c}" opacity=".9"/><rect x="55" y="22" width="24" height="18" rx="3" fill="${b}" opacity=".86"/><rect x="87" y="31" width="20" height="16" rx="3" fill="#facc15" opacity=".9"/><path d="M45 32h10M79 32l8 4M34 40v12h28v-12" fill="none" stroke="#64748b" stroke-width="1.5" stroke-linecap="round"/><circle cx="67" cy="58" r="4" fill="${b}"/><path d="M22 65h88" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round"/></g>`
    };
    return `<svg class="popular-art popular-art-${type}" viewBox="0 0 132 84" aria-hidden="true">${art[type] || art.presentation}</svg>`;
  }

  function sideNavItem(ic, label, active) {
    return `<button class="side-nav-item ${active ? 'active' : ''}" data-action="nav-${ic}" aria-label="${esc(label)}" title="${esc(label)}">${icon(ic)}<span class="label">${label}</span></button>`;
  }

  function projectCard(p) {
    const thumb = p.preview ? `<img src="${p.preview}" alt="" style="width:100%;height:100%;object-fit:cover">` : makeArt(getType(p.type).colors, p.title || 'Design', 1);
    const date = new Date(p.modified || p.created || Date.now());
    return `<button class="recent-card" data-action="open-project" data-id="${p.id}">
      <div class="recent-thumb">${thumb}<span class="card-badge">${esc(getType(p.type).name)}</span></div>
      <div class="card-title">${esc(p.title || 'Untitled design')}</div>
      <div class="card-meta">Edited ${date.toLocaleDateString()}</div>
    </button>`;
  }

  function templateCard(t) {
    return `<button class="template-card" data-action="use-template" data-id="${t.id}" data-type="${t.type}">
      <div class="template-thumb">${makeArt(t.colors, t.name.replace(/^(Bold|Modern|Clean|Elegant)\s*/, ''), t.variant)}<span class="card-badge">${esc(t.cat)}</span></div>
      <div class="card-title">${esc(t.name)}</div>
      <div class="card-meta">${esc(getType(t.type).size)}</div>
    </button>`;
  }

  function bindHome() {
    const root = $('#app');
    root.onclick = e => {
      const toolBtn = e.target.closest('[data-tool]');
      if (toolBtn) {
        handleCanvasTool(toolBtn.dataset.tool);
        return;
      }
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      if (action === 'new-project') createProject(btn.dataset.type || 'presentation');
      if (action === 'use-template') createProject(btn.dataset.type || 'presentation', btn.dataset.id);
      if (action === 'open-project') openEditor(btn.dataset.id);
      if (action === 'show-templates') $('#templatesSection').scrollIntoView({ behavior: 'smooth' });
      if (action === 'show-projects') toast('Recent designs are already shown here');
      if (action === 'import-project') $('#projectImportInput').click();
      if (action === 'custom-size') openCustomSizeModal();
      if (action === 'filter-cat') {
        $$('.pill', root).forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        const cat = btn.dataset.cat;
        $('#homeTemplateRow').innerHTML = templates.filter(t => cat === 'All' || t.cat === cat).map(templateCard).join('');
      }
      if (action.startsWith('nav-')) {
        const key = action.slice(4);
        if (key === 'templates') $('#templatesSection').scrollIntoView({ behavior: 'smooth' });
        else if (key === 'projects') toast('Your projects appear in Recent designs');
        else if (key === 'magic') {
          createProject('presentation');
          state.activePanel = 'magic';
          state.panelOpen = true;
          syncEditorChrome();
          renderPanel();
        }
        else toast(`${key[0].toUpperCase() + key.slice(1)} is available inside the editor`);
      }
    };
    const search = $('#homeSearch');
    if (search) search.oninput = e => {
      state.search = e.target.value;
      const q = state.search.trim().toLowerCase();
      const templateMatches = templates.filter(t => !q || `${t.name} ${t.cat} ${t.type}`.toLowerCase().includes(q));
      $('#homeTemplateRow').innerHTML = templateMatches.length ? templateMatches.map(templateCard).join('') : `<div class="empty-state" style="min-width:320px"><strong>No templates found</strong><p>Try a different format, style, or keyword.</p></div>`;
      const recentRow = $('#homeRecentRow');
      if (recentRow) {
        const projectMatches = state.projects.slice(0, 10).filter(p => !q || `${p.title} ${p.type}`.toLowerCase().includes(q));
        recentRow.innerHTML = projectMatches.length ? projectMatches.map(projectCard).join('') : `<div class="empty-state" style="min-width:320px"><strong>No matching designs</strong><p>Your locally saved designs will appear here.</p></div>`;
      }
    };
  }

  function openCustomSizeModal() {
    showModal('Custom size', `
      <div class="tool-row"><label>Width</label><input id="customW" type="number" value="1080" min="100" max="5000"></div>
      <div class="tool-row"><label>Height</label><input id="customH" type="number" value="1080" min="100" max="5000"></div>
      <div class="panel-note">Custom designs use pixels and are saved locally like any other Sheshat project.</div>
    `, `<button class="btn secondary" data-close-modal>Cancel</button><button class="btn primary" id="createCustom">Create design</button>`);
    $('#createCustom').onclick = () => {
      const w = clamp(parseInt($('#customW').value || '1080', 10), 100, 5000);
      const h = clamp(parseInt($('#customH').value || '1080', 10), 100, 5000);
      const project = {
        id: uid(), title: 'Custom design', type: 'custom', width: w, height: h,
        created: Date.now(), modified: Date.now(), pages: [{ id: uid(), json: null }], uploads: [], preview: ''
      };
      state.projects.unshift(project);
      persistProjects();
      closeModal();
      openEditor(project.id);
    };
  }

  function showModal(title, body, footer) {
    closeModal();
    const wrap = document.createElement('div');
    wrap.className = 'modal-backdrop';
    wrap.id = 'modalBackdrop';
    wrap.innerHTML = `<div class="modal"><div class="modal-header"><div class="modal-title">${esc(title)}</div><button class="panel-close" data-close-modal>${icon('close')}</button></div><div class="modal-body">${body}</div>${footer ? `<div class="modal-footer">${footer}</div>` : ''}</div>`;
    document.body.appendChild(wrap);
    wrap.addEventListener('click', e => {
      if (e.target === wrap || e.target.closest('[data-close-modal]')) closeModal();
    });
    const escClose = e => {
      if (e.key === 'Escape' && $('#modalBackdrop')) { closeModal(); document.removeEventListener('keydown', escClose); }
    };
    document.addEventListener('keydown', escClose);
  }
  function closeModal() { const m = $('#modalBackdrop'); if (m) m.remove(); }

  $('#projectImportInput').addEventListener('change', e => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const p = JSON.parse(reader.result);
        if (!p.width || !p.height || !Array.isArray(p.pages)) throw new Error('Invalid project');
        p.id = uid();
        p.title = (p.title || 'Imported design') + ' copy';
        p.modified = Date.now();
        state.projects.unshift(p);
        persistProjects();
        toast('Project imported');
        if (state.screen === 'home') renderHome();
      } catch (err) { toast('Could not import this project'); }
      e.target.value = '';
    };
    reader.readAsText(file);
  });

  /* ---------- Editor shell ---------- */
  function openEditor(projectId) {
    const project = state.projects.find(p => p.id === projectId) || state.project;
    if (!project) return;
    state.project = project;
    state.screen = 'editor';
    state.currentPage = 0;
    state.undoStack = [];
    state.redoStack = [];
    state.activePanel = 'templates';
    state.panelOpen = window.innerWidth > 820;
    if (!location.hash.includes(project.id)) history.replaceState(null, '', `#project/${project.id}`);
    renderEditor();
    setTimeout(initEditorCanvas, 0);
  }

  function editorTopbar() {
    return `<header class="editor-topbar">
      <div class="editor-left-cluster">
        <button class="editor-home-btn" data-action="go-home" title="Home" aria-label="Home">${icon('home')}</button>
        <div class="dropdown-wrap"><button class="editor-menu-btn" data-menu="file">File</button></div>
        <div class="dropdown-wrap"><button class="editor-menu-btn" data-menu="resize">Resize</button></div>
        <div class="dropdown-wrap"><button class="editor-menu-btn editing-btn" data-menu="view">${icon('draw')} Editing ${icon('chev')}</button></div>
        <button class="editor-icon-btn history-btn" id="undoTop" data-action="undo" title="Undo" aria-label="Undo">${icon('undo')}</button>
        <button class="editor-icon-btn history-btn" id="redoTop" data-action="redo" title="Redo" aria-label="Redo">${icon('redo')}</button>
        <button class="editor-save-cloud" title="All changes saved locally" aria-label="All changes saved locally">${icon('save')}</button>
      </div>
      <input class="design-title-input" id="designTitle" value="${esc(state.project.title || 'Untitled design')}" aria-label="Design title">
      <div class="editor-top-actions">
        <button class="topbar-pill" data-action="show-projects" title="Local-first Creative suite project">Creative suite</button>
        <span class="avatar topbar-avatar">S</span>
        <button class="editor-icon-btn" data-action="show-projects" title="Analytics" aria-label="Analytics">${icon('chart')}</button>
        <button class="editor-icon-btn" data-action="show-projects" title="Comments" aria-label="Comments">${icon('more')}</button>
        <button class="editor-present" data-action="present">Present</button>
        <button class="editor-present-caret" data-action="present" aria-label="All present modes">${icon('chev')}</button>
        <button class="share-btn" data-action="share">Share</button>
      </div>
    </header>`;
  }

  function sheshatAiMark() {
    return `<span class="sheshat-ai-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><defs><linearGradient id="sh-ai-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#00c4cc"/><stop offset="1" stop-color="#7d2ae8"/></linearGradient></defs><path d="M18.2 7.2A8 8 0 1 0 19 13" fill="none" stroke="url(#sh-ai-g)" stroke-width="3.4" stroke-linecap="round"/><circle cx="18" cy="7" r="2.5" fill="#7d2ae8"/></svg></span>`;
  }

  function railButton(key, label) {
    const glyph = key === 'magic' ? sheshatAiMark() : icon(key);
    return `<button class="rail-btn ${state.activePanel === key && state.panelOpen ? 'active' : ''}" data-panel="${key}" title="${label}">${glyph}<span>${label}</span></button>`;
  }

  function renderEditor() {
    document.title = `${state.project.title || 'Untitled design'} — Creative suite`;
    $('#app').innerHTML = `<div class="editor-shell">
      ${editorTopbar()}
      <div class="editor-body">
        <nav class="editor-rail">
          ${railButton('magic', 'Creative AI')}
          ${railButton('templates', 'Templates')}
          ${railButton('elements', 'Elements')}
          ${railButton('text', 'Text')}
          ${railButton('brand', 'Brand')}
          ${railButton('uploads', 'Uploads')}
          ${railButton('draw', 'Tools')}
          ${railButton('projects', 'Projects')}
          ${railButton('apps', 'Apps')}
        </nav>
        <aside class="side-panel ${state.panelOpen ? '' : 'closed'}" id="sidePanel"></aside>
        <button class="panel-collapse" id="panelCollapse" aria-label="Collapse side panel">‹</button>
        <main class="workspace" id="workspace">
          <div class="selection-toolbar" id="selectionToolbar"></div>
          <div class="object-toolbar" id="objectToolbar"></div>
          <div class="workspace-inner" id="workspaceInner">
            <div id="canvasLayout"><div class="canvas-stage" id="canvasStage"><canvas id="designCanvas"></canvas></div></div>
          </div>
          <div class="tools-dock" id="toolsDock">
            <button data-tool="close" title="Close tools">${icon('close')}</button>
            <button data-tool="select" title="Select" class="tool-select-cursor"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3l13 9-7 2-3 7z" fill="#fff" stroke="#7630d7" stroke-width="2" stroke-linejoin="round"/></svg></button>
            <button data-tool="draw" title="Draw" class="tool-draw-red">${icon('draw')}</button>
            <button data-tool="shapes" title="Shapes">${icon('elements')}</button>
            <button data-tool="line" title="Lines" class="tool-blue-line"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5" stroke="#1687d9" stroke-width="2.5" stroke-linecap="round"/><circle cx="5" cy="19" r="2.4" fill="#1687d9"/><circle cx="19" cy="5" r="2.4" fill="#1687d9"/></svg></button>
            <button data-tool="sticky" title="Sticky notes" class="tool-sticky-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14v11l-5 5H5z" fill="#ffd54a" stroke="#d8a900" stroke-width="1.5"/><path d="M19 15h-5v5" fill="#f0b90f"/></svg></button>
            <button data-tool="text" title="Text" class="tool-text-purple">T</button>
            <button data-tool="signature" title="Signature" class="tool-signature"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17c4-8 7-10 6-4 3-6 7-7 5-1 2-2 4-2 5 0M4 20h16" fill="none" stroke="#111" stroke-width="1.8" stroke-linecap="round"/></svg></button>
            <button data-tool="table" title="Tables">${icon('table')}</button>
          </div>
          <div class="workspace-help"><span>${icon('draw')} Notes</span><span>${icon('clock')} Timer</span></div>
          <div class="page-strip">
            <div class="page-thumbs" id="pageThumbs"></div>
            <button class="page-add" data-action="add-page" title="Add page">${icon('plus')}</button>
            <button class="page-caret" data-action="pages-menu" title="Add page type">${icon('chev')}</button>
          </div>
          <div class="zoom-controls">
            <input class="zoom-slider" type="range" min="10" max="200" value="100" aria-label="Zoom">
            <div class="zoom-value" id="zoomValue">100%</div>
            <button data-action="zoom-fit" title="Pages" class="zoom-pages">${icon('pages')} Pages</button>
            <span class="zoom-page-count" id="zoomPageCount">1 / 1</span>
            <button data-action="zoom-out" title="Zoom out">${icon('zoomout')}</button>
            <button data-action="zoom-in" title="Zoom in">${icon('zoomin')}</button>
          </div>
        </main>
      </div>
    </div>`;
    bindEditor();
    renderPanel();
  }

  function initEditorCanvas() {
    if (!state.project) return;
    fabric.Object.prototype.set({
      transparentCorners: false,
      cornerColor: '#8b3dff',
      cornerStrokeColor: '#ffffff',
      cornerStyle: 'circle',
      cornerSize: 11,
      borderColor: '#8b3dff',
      borderScaleFactor: 1.7,
      padding: 4
    });
    window.__sheshatCanvas = null;
    state.canvas = new fabric.Canvas('designCanvas', {
      width: state.project.width,
      height: state.project.height,
      preserveObjectStacking: true,
      selection: true,
      stopContextMenu: true,
      fireRightClick: false,
      backgroundColor: '#ffffff'
    });
    if (document.fonts && document.fonts.ready) {
      Promise.all([
        document.fonts.load('400 24px Inter'),
        document.fonts.load('600 24px Inter'),
        document.fonts.load('700 24px Inter'),
        document.fonts.load('800 24px Inter'),
        document.fonts.load('800 24px Montserrat'),
        document.fonts.load('700 24px "Playfair Display"'),
        document.fonts.load('400 24px "Bebas Neue"'),
        document.fonts.load('700 24px "Host Grotesk"')
      ]).catch(() => {}).then(() => { if (state.canvas) state.canvas.renderAll(); });
    }
    window.__sheshatCanvas = state.canvas;
    state.canvas.on('object:added', captureHistory);
    state.canvas.on('object:modified', captureHistory);
    state.canvas.on('object:removed', captureHistory);
    state.canvas.on('selection:created', updateSelectionAndPanel);
    state.canvas.on('selection:updated', updateSelectionAndPanel);
    state.canvas.on('selection:cleared', updateSelectionAndPanel);
    state.canvas.on('text:changed', () => scheduleSave());
    state.canvas.on('object:moving', e => { snapMovingObject(e.target); updateSelectionToolbar(); });
    state.canvas.on('object:scaling', updateSelectionToolbar);
    state.canvas.on('object:rotating', updateSelectionToolbar);
    state.canvas.on('after:render', drawSmartGuides);
    if (state.canvas.upperCanvasEl) state.canvas.upperCanvasEl.addEventListener('contextmenu', openCanvasContextMenu);
    window.addEventListener('resize', fitCanvasToViewport);

    const page = state.project.pages[0];
    if (page && page.json) restoreCanvas(page.json, initialCanvasReady);
    else initialCanvasReady();
  }

  function initialCanvasReady() {
    if (applyTemplateByIdAfterOpen) {
      const id = applyTemplateByIdAfterOpen;
      applyTemplateByIdAfterOpen = null;
      applyTemplateById(id);
    } else {
      state.undoStack = [];
      captureHistory();
    }
    fitCanvasToViewport();
    updatePageThumbs();
    updateSelectionToolbar();
  }

  function fitCanvasToViewport() {
    const inner = $('#workspaceInner');
    if (!inner || !state.project) return;
    const pad = inner.clientWidth < 520 ? 32 : 112;
    state.fit = Math.min((inner.clientWidth - pad) / state.project.width, (inner.clientHeight - pad) / state.project.height);
    state.fit = clamp(state.fit || .4, .04, 1.2);
    applyZoom();
  }

  function applyZoom() {
    const scale = clamp((state.fit || 1) * state.zoom, .03, 4);
    const layout = $('#canvasLayout');
    const stage = $('#canvasStage');
    if (!layout || !stage || !state.project) return;
    layout.style.width = `${state.project.width * scale}px`;
    layout.style.height = `${state.project.height * scale}px`;
    stage.style.width = `${state.project.width}px`;
    stage.style.height = `${state.project.height}px`;
    stage.style.transform = `scale(${scale})`;
    stage.style.transformOrigin = 'top left';
    const z = $('#zoomValue');
    const pct = Math.round(scale * 100);
    if (z) z.textContent = `${pct}%`;
    const slider = $('.zoom-slider');
    if (slider && document.activeElement !== slider) slider.value = clamp(pct, 10, 200);
  }

  function snapMovingObject(obj) {
    if (!obj || !state.project || !state.canvas || state.snapEnabled === false) return;
    const threshold = 9;
    const center = obj.getCenterPoint();
    const canvasCx = state.project.width / 2;
    const canvasCy = state.project.height / 2;
    let snapX = null, snapY = null;
    if (Math.abs(center.x - canvasCx) < threshold) snapX = canvasCx;
    if (Math.abs(center.y - canvasCy) < threshold) snapY = canvasCy;
    state.canvas.getObjects().forEach(other => {
      if (other === obj || other.isBackground) return;
      const oc = other.getCenterPoint();
      if (snapX === null && Math.abs(center.x - oc.x) < threshold) snapX = oc.x;
      if (snapY === null && Math.abs(center.y - oc.y) < threshold) snapY = oc.y;
    });
    if (snapX !== null || snapY !== null) {
      const dx = snapX === null ? 0 : snapX - center.x;
      const dy = snapY === null ? 0 : snapY - center.y;
      obj.left += dx;
      obj.top += dy;
      obj.setCoords();
    }
    state.guideX = snapX;
    state.guideY = snapY;
  }

  function drawSmartGuides() {
    if (!state.canvas || (state.guideX == null && state.guideY == null)) return;
    const ctx = state.canvas.contextTop || (state.canvas.upperCanvasEl && state.canvas.upperCanvasEl.getContext('2d'));
    if (!ctx) return;
    ctx.save();
    ctx.strokeStyle = '#ff4fd8';
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 5]);
    if (state.guideX != null) {
      ctx.beginPath();
      ctx.moveTo(state.guideX, 0);
      ctx.lineTo(state.guideX, state.project.height);
      ctx.stroke();
    }
    if (state.guideY != null) {
      ctx.beginPath();
      ctx.moveTo(0, state.guideY);
      ctx.lineTo(state.project.width, state.guideY);
      ctx.stroke();
    }
    ctx.restore();
    clearTimeout(state.guideTimer);
    state.guideTimer = setTimeout(() => { state.guideX = null; state.guideY = null; if (state.canvas) state.canvas.renderAll(); }, 260);
  }

  function bindEditor() {
    const root = $('#app');
    const collapse = $('#panelCollapse');
    if (collapse) collapse.onclick = () => {
      state.panelOpen = !state.panelOpen;
      syncEditorChrome();
    };
    root.onclick = e => {
      const menuBtn = e.target.closest('[data-menu]');
      if (menuBtn) {
        e.stopPropagation();
        toggleMenu(menuBtn.dataset.menu, menuBtn.parentElement);
        return;
      }
      const panelBtn = e.target.closest('[data-panel]');
      if (panelBtn) {
        const key = panelBtn.dataset.panel;
        if (key === 'draw') {
          state.activePanel = key;
          state.panelOpen = false;
        } else if (state.activePanel === key) state.panelOpen = !state.panelOpen;
        else { state.activePanel = key; state.panelOpen = true; }
        syncEditorChrome();
        renderPanel();
        return;
      }
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      const actions = {
        'go-home': () => { saveProject(true); history.replaceState(null, '', '#/'); renderHome(); },
        'undo': undo,
        'redo': redo,
        'add-page': addPage,
        'zoom-in': () => { state.zoom = clamp(state.zoom * 1.15, .1, 8); applyZoom(); },
        'zoom-out': () => { state.zoom = clamp(state.zoom / 1.15, .1, 8); applyZoom(); },
        'zoom-fit': () => { state.zoom = 1; fitCanvasToViewport(); },
        'share': openShareModal,
        'present': startPresentation,
        'pages-menu': () => { state.activePanel = 'pages'; state.panelOpen = true; syncEditorChrome(); renderPanel(); },
        'show-projects': () => toast('Projects are in the left panel')
      };
      if (actions[action]) actions[action]();
    };
    $('#designTitle').oninput = e => {
      state.project.title = e.target.value;
      document.title = `${e.target.value || 'Untitled design'} — Creative suite`;
      scheduleSave();
    };
    const workspace = $('#workspace');
    workspace.addEventListener('wheel', e => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      state.zoom = clamp(state.zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08), .1, 8);
      applyZoom();
    }, { passive: false });
    workspace.ondragover = e => { e.preventDefault(); workspace.style.outline = '3px solid rgba(139,61,255,.45)'; workspace.style.outlineOffset = '-3px'; };
    workspace.ondragleave = () => { workspace.style.outline = ''; };
    workspace.ondrop = e => {
      e.preventDefault();
      workspace.style.outline = '';
      const files = Array.from(e.dataTransfer.files || []).filter(f => f.type.startsWith('image/'));
      if (!files.length) return;
      files.forEach(file => {
        const reader = new FileReader();
        reader.onload = () => {
          state.project.uploads = state.project.uploads || [];
          state.project.uploads.unshift({ id: uid(), name: file.name, src: reader.result });
          addPhoto(reader.result);
          scheduleSave();
        };
        reader.readAsDataURL(file);
      });
    };
    const zoomSlider = $('.zoom-slider');
    if (zoomSlider) zoomSlider.oninput = e => {
      const wanted = (+e.target.value || 100) / 100;
      state.zoom = clamp(wanted / (state.fit || 1), .1, 8);
      applyZoom();
    };
    document.addEventListener('click', closeMenusOnOutsideClick);
  }

  function syncEditorChrome() {
    $$('.rail-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.panel === state.activePanel && (state.panelOpen || state.activePanel === 'draw')));
    const dock = $('#toolsDock');
    if (dock) dock.classList.toggle('visible', state.activePanel === 'draw');
    const collapseBtn = $('#panelCollapse');
    if (collapseBtn) {
      collapseBtn.classList.toggle('collapsed', !state.panelOpen);
      collapseBtn.textContent = state.panelOpen ? '‹' : '›';
    }
    const panel = $('#sidePanel');
    if (panel) panel.classList.toggle('closed', !state.panelOpen);
  }

  function handleCanvasTool(tool) {
    if (!state.canvas) return;
    if (tool === 'close') { state.activePanel = 'templates'; state.panelOpen = true; syncEditorChrome(); renderPanel(); return; }
    if (tool === 'select') { state.canvas.isDrawingMode = false; toast('Select tool'); return; }
    if (tool === 'draw') { toggleDrawing(); return; }
    if (tool === 'shapes') { state.activePanel = 'elements'; state.panelOpen = true; syncEditorChrome(); renderPanel(); return; }
    if (tool === 'line') { addShape('line'); return; }
    if (tool === 'sticky') { addStickyNote(); return; }
    if (tool === 'text') { addTextPreset('plain'); return; }
    if (tool === 'signature') { setDrawingPreset('#111111', 2); if (!state.canvas.isDrawingMode) toggleDrawing(); toast('Signature pen active'); return; }
    if (tool === 'table') { addTable(); return; }
  }

  function addStickyNote() {
    const w = state.project.width, h = state.project.height;
    const note = new fabric.Group([
      rect({ left: 0, top: 0, width: 220, height: 220, fill: '#ffd54a', rx: 8, ry: 8 }),
      textbox('Sticky note', { left: 24, top: 28, width: 172, fontSize: 28, fontWeight: 650, fill: '#2f2500', textAlign: 'left' })
    ], { left: w / 2 - 110, top: h / 2 - 110 });
    addObject(note);
  }

  function closeMenusOnOutsideClick(e) {
    if (!e.target.closest('.dropdown-wrap') && !e.target.closest('.menu')) closeMenus();
  }
  function closeMenus() {
    $$('.menu').forEach(m => m.remove());
    state.openMenu = null;
  }

  function toggleMenu(kind, wrap) {
    if (state.openMenu === kind) { closeMenus(); return; }
    closeMenus();
    state.openMenu = kind;
    const menu = document.createElement('div');
    menu.className = `menu ${kind === 'download' ? 'right' : ''}`;
    if (kind === 'file') {
      menu.innerHTML = `
        <div class="menu-file-head"><strong>${esc(state.project.title || 'Untitled design')}</strong><span>Your projects</span><small>${esc(getType(state.project.type).name)} · ${state.project.width}px × ${state.project.height}px</small></div>
        <button class="menu-item" data-menu-action="go-home">${icon('folder')}Your projects</button>
        <button class="menu-item" data-menu-action="create-new-design">${icon('plus')}Create new design</button>
        <button class="menu-item" data-menu-action="upload-files">${icon('uploads')}Upload files</button>
        <button class="menu-item" data-menu-action="duplicate-project">${icon('duplicate')}Make a copy</button>
        <div class="menu-separator"></div>
        <button class="menu-item" data-menu-action="toggle-page-view">${icon('pages')}Page view<span class="shortcut">Thumbnails</span></button>
        <button class="menu-item" data-menu-action="toggle-rulers">${icon('align')}Rulers and guides</button>
        <div class="menu-separator"></div>
        <button class="menu-item" data-menu-action="save">${icon('save')}Save<span class="shortcut">All changes saved</span></button>
        <button class="menu-item" data-menu-action="offline">${icon('save')}Make available offline</button>
        <button class="menu-item" data-menu-action="star-project">${icon('sparkle')}Star</button>
        <button class="menu-item" data-menu-action="move-project">${icon('folder')}Move</button>
        <button class="menu-item" data-menu-action="download-menu">${icon('download')}Download</button>
        <button class="menu-item" data-menu-action="print-design">${icon('pages')}Print</button>
        <button class="menu-item" data-menu-action="version-history">${icon('clock')}Version history</button>
        <button class="menu-item danger" data-menu-action="delete-project">${icon('trash')}Move to Trash</button>
        <div class="menu-separator"></div>
        <button class="menu-item" data-menu-action="settings">${icon('settings')}Settings</button>
        <button class="menu-item" data-menu-action="accessibility">${icon('brand')}Accessibility</button>
        <button class="menu-item" data-menu-action="find-replace">${icon('search')}Find and replace text<span class="shortcut">Ctrl F</span></button>
        <button class="menu-item" data-menu-action="help">${icon('help')}Help</button>`;
    } else if (kind === 'resize') {
      menu.innerHTML = `
        <button class="menu-item resize-pro-item" data-menu-action="resize-expand"><span>${icon('resize')}<span><strong>Resize</strong><small>Resize your design into whatever format you need</small></span></span>${icon('chev')}</button>
        <button class="menu-item resize-pro-item" data-menu-action="translate-design"><span>${icon('magic')}<span><strong>Translate</strong><small>Translate your design into another language</small></span></span>${icon('chev')}</button>
        <button class="menu-item resize-pro-item" data-menu-action="transform-doc"><span>${icon('elements')}<span><strong>Transform into Doc</strong><small>Transform the content in your design into a Doc</small></span></span>${icon('chev')}</button>
        <div class="menu-separator"></div>
        <button class="resize-upgrade" data-menu-action="resize-upgrade">♛ Upgrade</button>`;
    } else if (kind === 'resize-formats') {
      menu.innerHTML = `<div class="menu-heading">Resize this design</div>` + designTypes.slice(0, 8).map(t => `<button class="menu-item" data-menu-action="resize-type" data-type="${t.key}">${icon('resize')}${t.name}<span class="shortcut">${t.w}×${t.h}</span></button>`).join('');
    } else if (kind === 'view') {
      menu.innerHTML = `
        <button class="menu-item mode-item ${state.editorMode==='editing'?'active':''}" data-menu-action="mode-editing"><strong>Editing</strong><span>Make changes</span></button>
        <button class="menu-item mode-item ${state.editorMode==='commenting'?'active':''}" data-menu-action="mode-commenting"><strong>Commenting</strong><span>Add feedback</span></button>
        <button class="menu-item mode-item ${state.editorMode==='viewing'?'active':''}" data-menu-action="mode-viewing"><strong>Viewing</strong><span>Read-only</span></button>`;
    } else if (kind === 'download') {
      menu.innerHTML = `
        <button class="menu-item" data-menu-action="download-png">${icon('image')}PNG image<span class="shortcut">Best quality</span></button>
        <button class="menu-item" data-menu-action="download-jpg">${icon('image')}JPG image</button>
        <button class="menu-item" data-menu-action="download-svg">${icon('elements')}SVG vector</button>
        <button class="menu-item" data-menu-action="download-pdf">${icon('pages')}PDF print<span class="shortcut">Browser print</span></button>
        <div class="menu-separator"></div>
        <button class="menu-item" data-menu-action="export-project">${icon('save')}Sheshat project</button>`;
    }
    wrap.appendChild(menu);
    menu.onclick = e => {
      const item = e.target.closest('[data-menu-action]');
      if (!item) return;
      handleMenuAction(item.dataset.menuAction, item.dataset);
      closeMenus();
    };
  }

  function openTranslateModal() {
    showModal('Translate design', `
      <div class="tool-row"><label>Language</label><select id="translateLanguage"><option value="es">Spanish</option><option value="fr">French</option><option value="hi">Hindi</option></select></div>
      <p class="panel-note">Uses a small local phrase dictionary for common design copy. Proper machine translation requires an external service.</p>`, `<button class="btn secondary" id="cancelTranslate">Cancel</button><button class="btn primary" id="applyTranslate">Translate</button>`);
    $('#cancelTranslate').onclick = closeModal;
    $('#applyTranslate').onclick = () => { translateDesignText($('#translateLanguage').value); closeModal(); };
  }
  function translateDesignText(language) {
    const dicts={es:{hello:'hola',welcome:'bienvenido',sale:'venta',new:'nuevo',design:'diseño',text:'texto',your:'tu',paragraph:'párrafo',launch:'lanzamiento',modern:'moderno',report:'informe',announcement:'anuncio'},fr:{hello:'bonjour',welcome:'bienvenue',sale:'vente',new:'nouveau',design:'conception',text:'texte',your:'votre',paragraph:'paragraphe',launch:'lancement',modern:'moderne',report:'rapport',announcement:'annonce'},hi:{hello:'नमस्ते',welcome:'स्वागत',sale:'बिक्री',new:'नया',design:'डिज़ाइन',text:'पाठ',your:'आपका',paragraph:'अनुच्छेद',launch:'लॉन्च',modern:'आधुनिक',report:'रिपोर्ट',announcement:'घोषणा'}};
    const dict=dicts[language]||dicts.es;let count=0;
    state.canvas?.getObjects().forEach(o=>{if(typeof o.text!=='string')return;o.set('text',o.text.replace(/\b[A-Za-z]+\b/g,w=>{const t=dict[w.toLowerCase()];return t?(w[0]===w[0].toUpperCase()?t[0].toUpperCase()+t.slice(1):t):w}));count++});
    state.canvas?.renderAll();captureHistory();toast(`Translated ${count} text object${count===1?'':'s'}`);
  }

  function handleMenuAction(action, data) {
    if (action === 'save') saveProject(true);
    if (action === 'go-home') renderHome();
    if (action === 'create-new-design') renderHome();
    if (action === 'upload-files') $('#imageUploadInput').click();
    if (action === 'toggle-page-view') {
      state.pageThumbnailsHidden = !state.pageThumbnailsHidden;
      const strip = $('.page-strip'); if (strip) strip.style.display = state.pageThumbnailsHidden ? 'none' : '';
      toast(state.pageThumbnailsHidden ? 'Page thumbnails hidden' : 'Page thumbnails shown');
    }
    if (action === 'toggle-rulers') {
      state.showGrid = !state.showGrid;
      state.snapEnabled = state.showGrid;
      const stage = $('#canvasStage'); if (stage) stage.classList.toggle('show-grid', state.showGrid);
      toast(state.showGrid ? 'Rulers and guides on' : 'Rulers and guides off');
    }
    if (action === 'offline') toast('Already available offline in this local browser');
    if (action === 'star-project') {
      state.project.starred = !state.project.starred;
      saveProject(true); toast(state.project.starred ? 'Design starred' : 'Design unstarred');
    }
    if (action === 'move-project') toast('Local projects can be moved by exporting a .sheshat file');
    if (action === 'download-menu') openShareModal();
    if (action === 'print-design') exportPdfViaPrint();
    if (action === 'version-history') toast('Undo history is available in this editing session; export project files for permanent versions');
    if (action === 'settings' || action === 'accessibility') { state.activePanel='apps'; state.panelOpen=true; syncEditorChrome(); renderPanel(); }
    if (action === 'find-replace') findAndReplaceText();
    if (action === 'help') toast('Press Ctrl+Z for undo, T for text, R for rectangle, Ctrl+0 for fit');
    if (action === 'mode-editing' || action === 'mode-commenting' || action === 'mode-viewing') setEditorMode(action.replace('mode-',''));
    if (action === 'new-blank') addPage();
    if (action === 'import-project') $('#projectImportInput').click();
    if (action === 'export-project') exportProjectFile();
    if (action === 'duplicate-project') duplicateProject();
    if (action === 'delete-project') deleteProject();
    if (action === 'resize-expand') {
      closeMenus();
      const wrap = $('.dropdown-wrap');
      if (wrap) toggleMenu('resize-formats', wrap);
      return;
    }
    if (action === 'translate-design') { openTranslateModal(); return; }
    if (action === 'transform-doc') { resizeProject('doc'); toast('Transformed into Doc'); return; }
    if (action === 'resize-upgrade') { toast('All resize features are unlocked locally'); return; }
    if (action === 'resize-type') resizeProject(data.type);
    if (action === 'toggle-grid') {
      state.showGrid = !state.showGrid;
      const stage = $('#canvasStage');
      if (stage) stage.classList.toggle('show-grid', state.showGrid);
      toast(state.showGrid ? 'Grid shown' : 'Grid hidden');
    }
    if (action === 'toggle-snapping') {
      state.snapEnabled = state.snapEnabled === false;
      toast(state.snapEnabled === false ? 'Snapping off' : 'Snapping on');
    }
    if (action === 'zoom-fit') { state.zoom = 1; fitCanvasToViewport(); }
    if (action === 'download-png') exportImage('png');
    if (action === 'download-jpg') exportImage('jpeg');
    if (action === 'download-svg') exportSvg();
    if (action === 'download-pdf') exportPdfViaPrint();
  }

  function setEditorMode(mode) {
    state.editorMode = mode;
    if (state.canvas) {
      const readOnly = mode === 'viewing';
      state.canvas.selection = !readOnly;
      state.canvas.skipTargetFind = readOnly;
      state.canvas.getObjects().forEach(o => { o.selectable = !readOnly; o.evented = !readOnly; });
      state.canvas.discardActiveObject();
      state.canvas.renderAll();
    }
    const btn = $('.editing-btn');
    if (btn) btn.innerHTML = `${icon('draw')} ${mode === 'editing' ? 'Editing' : mode === 'commenting' ? 'Commenting' : 'Viewing'} ${icon('chev')}`;
    toast(mode === 'editing' ? 'Editing mode' : mode === 'commenting' ? 'Commenting mode' : 'Read-only viewing mode');
  }

  function findAndReplaceText() {
    if (!state.canvas) return;
    const find = prompt('Find text');
    if (!find) return;
    const replace = prompt('Replace with', find) ?? find;
    let count = 0;
    state.canvas.getObjects().forEach(o => {
      if ((o.type === 'textbox' || o.type === 'i-text' || o.type === 'text') && typeof o.text === 'string' && o.text.includes(find)) {
        o.set('text', o.text.split(find).join(replace));
        count++;
      }
    });
    state.canvas.renderAll();
    if (count) { captureHistory(); scheduleSave(); }
    toast(count ? `Replaced text in ${count} object${count === 1 ? '' : 's'}` : 'No matching text found');
  }

  function duplicateProject() {
    saveProject(true);
    const copy = JSON.parse(JSON.stringify(state.project));
    copy.id = uid();
    copy.title += ' copy';
    copy.modified = Date.now();
    copy.pages.forEach(p => p.id = uid());
    state.projects.unshift(copy);
    persistProjects();
    toast('Copy created');
  }

  function deleteProject() {
    if (!confirm('Delete this design from local storage?')) return;
    state.projects = state.projects.filter(p => p.id !== state.project.id);
    persistProjects();
    renderHome();
  }

  function resizeProject(typeKey) {
    const type = getType(typeKey);
    saveCurrentPageJson();
    state.project.type = type.key;
    state.project.width = type.w;
    state.project.height = type.h;
    const scale = Math.min(type.w / state.canvas.width, type.h / state.canvas.height);
    state.suppressHistory = true;
    state.canvas.setWidth(type.w);
    state.canvas.setHeight(type.h);
    state.canvas.getObjects().forEach(o => {
      o.left *= scale; o.top *= scale;
      o.scaleX *= scale; o.scaleY *= scale;
      o.setCoords();
    });
    if (state.canvas.backgroundImage) {
      state.canvas.backgroundImage.width = type.w;
      state.canvas.backgroundImage.height = type.h;
      state.canvas.backgroundImage.scaleX = 1;
      state.canvas.backgroundImage.scaleY = 1;
    }
    state.suppressHistory = false;
    state.canvas.renderAll();
    state.undoStack = [];
    captureHistory();
    fitCanvasToViewport();
    toast(`Resized to ${type.name}`);
  }

  /* ---------- Editor panels ---------- */
  function renderPanel() {
    const panel = $('#sidePanel');
    if (!panel || !state.project) return;
    const labels = {
      magic: 'Creative AI', templates: 'Templates', elements: 'Elements', background: 'Background', text: 'Text', brand: 'Brand', uploads: 'Uploads', draw: 'Tools', projects: 'Projects', apps: 'Apps', pages: 'Pages', position: 'Position', effects: 'Effects'
    };
    const searchable = ['templates', 'elements', 'background', 'text', 'uploads', 'apps', 'projects'].includes(state.activePanel);
    const searchLabels = { templates: 'templates', elements: 'elements', background: 'backgrounds', text: 'fonts and combinations', uploads: 'keywords, tags, color', apps: 'Sheshat apps', projects: 'your content' };
    const templateSearchLabel = state.activePanel === 'templates' ? `${getType(state.project?.type || 'presentation').name} templates` : (searchLabels[state.activePanel] || (labels[state.activePanel] || 'items').toLowerCase());
    const search = searchable ? `<div class="panel-search"><div class="searchbox ${state.activePanel === 'templates' ? 'template-searchbox' : ''}">${icon('search')}<input id="panelSearch" placeholder="Search ${esc(templateSearchLabel)}" aria-label="Search panel">${state.activePanel === 'templates' ? `<button class="template-filter-btn" data-panel-action="template-filter" aria-label="Template filters">${icon('sliders')}</button>` : ''}</div></div>` : '';
    panel.innerHTML = `<div class="panel-header"><div class="panel-title">${labels[state.activePanel] || 'Panel'}</div><button class="panel-close" data-panel-close>${icon('close')}</button></div>${search}<div class="panel-body" id="panelBody">${panelContent(state.activePanel)}</div>`;
    panel.querySelector('[data-panel-close]').onclick = () => { state.panelOpen = false; syncEditorChrome(); };
    const panelSearch = panel.querySelector('#panelSearch');
    if (panelSearch) panelSearch.oninput = e => {
      const q = e.target.value.trim().toLowerCase();
      panel.querySelectorAll('.panel-item').forEach(item => { item.style.display = !q || item.textContent.toLowerCase().includes(q) ? '' : 'none'; });
    };
    const magicPrompt = panel.querySelector('#magicPrompt');
    if (magicPrompt) magicPrompt.onkeydown = e => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        runMagicPrompt();
      }
    };
    bindPanel(panel);
  }

  function panelContent(key) {
    if (key === 'magic') return magicAiPanel();
    if (key === 'templates') return templatesPanel();
    if (key === 'elements') return elementsPanel();
    if (key === 'background') return backgroundPanel();
    if (key === 'text') return textPanel();
    if (key === 'brand') return brandPanel();
    if (key === 'uploads') return uploadsPanel();
    if (key === 'draw') return drawPanel();
    if (key === 'projects') return projectsPanel();
    if (key === 'apps') return appsPanel();
    if (key === 'pages') return pagesPanel();
    if (key === 'position') return positionPanel();
    if (key === 'effects') return effectsPanel();
    if (key === 'animate') return animatePanel();
    return '';
  }

  function magicAiPanel() {
    const selected = selectedObjects()[0];
    const chip = selected && typeof selected.text === 'string' ? `<div class="ai-context-chip"><span>T</span>${esc(selected.text.slice(0, 28))}<button data-panel-action="ai-remove-context">${icon('close')}</button></div>` : '';
    return `<div class="ai-panel-stage">
      <div class="ai-question">What shall we do<br>with this design?</div>
      <div class="ai-composer-wrap">${chip}<div class="ai-composer"><textarea id="magicPrompt" placeholder="Describe your idea" rows="3" aria-label="Describe your idea"></textarea><button class="ai-plus" data-panel-action="ai-plus">${icon('plus')}</button><button class="ai-mic" data-panel-action="ai-mic">◉</button></div></div>
    </div>`;
  }

  function runMagicPrompt() {
    const input = $('#magicPrompt');
    const promptText = (input?.value || '').trim();
    if (!promptText) { toast('Describe your idea first'); return; }
    const obj = selectedObjects()[0];
    const lower = promptText.toLowerCase();
    if (obj && typeof obj.text === 'string') {
      if (lower.includes('shorter') || lower.includes('concise')) {
        mutateSelection(o => o.set('text', o.text.split(/[.!?\n]/)[0] || o.text));
        return;
      }
      if (lower.includes('uppercase')) { toggleUppercaseSelection(); return; }
      if (lower.includes('bold')) { mutateSelection(o => o.set('fontWeight', 800)); return; }
      const color = lower.match(/(?:color|colour|make it|make text)\s+([a-z]+)/)?.[1];
      if (color && {red:'#e03131',blue:'#1971c2',green:'#2f9e44',purple:'#7630d7',black:'#111111',white:'#ffffff',orange:'#f76707',pink:'#d6336c'}[color]) {
        mutateSelection(o => o.set('fill', {red:'#e03131',blue:'#1971c2',green:'#2f9e44',purple:'#7630d7',black:'#111111',white:'#ffffff',orange:'#f76707',pink:'#d6336c'}[color]));
        return;
      }
    }
    const topic = promptText.replace(/^(write|create|generate|make)\s*/i, '').slice(0, 90) || 'your next big idea';
    const x = state.project.width / 2 - 300, y = state.project.height / 2 - 110;
    const group = new fabric.Group([
      fitText(topic.charAt(0).toUpperCase() + topic.slice(1), x, y, 600, 58, '#111111', 800, 'center'),
      fitText(`A clear, polished design direction for ${topic}.`, x + 50, y + 96, 500, 25, '#555555', 500, 'center', { lineHeight: 1.35 })
    ], { left: x, top: y });
    addObject(group);
    if (input) input.value = '';
    toast('Creative AI added editable copy');
  }

  function templatesPanel() {
    const ordered = state.templateReversed ? [...templates].reverse() : templates;
    return `<div class="panel-grid exact-template-grid">${ordered.map(t => `<button class="panel-item template-item exact-template-item" data-panel-action="apply-template" data-id="${t.id}" title="${esc(t.name)}">${makeArt(t.colors, t.name, t.variant)}</button>`).join('')}</div>`;
  }

  function elementsPanel() {
    if (!state.elementCategory) {
      const cats = [
        ['shapes','Shapes'],['graphics','Graphics'],['photos','Photos'],['videos','Videos'],['three','3D'],['forms','Forms'],['animations','Animations'],['audio','Audio'],['sheets','Sheets'],['tables','Tables'],['charts','Charts'],['frames','Frames'],['grids','Grids'],['mockups','Mockups']
      ];
      return `<div class="panel-label elements-browse-label">Browse categories</div>
        <div class="element-category-grid exact-element-cats">${cats.map(([kind,label])=>`<button class="element-category exact-cat" data-panel-action="element-category" data-kind="${label}" data-cat="${kind}">${elementCategoryArt(kind)}<span>${label}</span></button>`).join('')}</div>`;
    }
    return elementCategoryPanel(state.elementCategory);
  }

  function elementCategoryPanel(cat) {
    const shapes = [
      ['rect', 'Rectangle'], ['square', 'Square'], ['circle', 'Circle'], ['triangle', 'Triangle'], ['star', 'Star'], ['heart', 'Heart'], ['arrow', 'Arrow'], ['line', 'Line'], ['blob', 'Blob']
    ];
    const back = `<button class="element-back" data-panel-action="element-back">${icon('back')} Back</button>`;
    if (cat === 'shapes') return `${back}<div class="panel-label">Shapes and lines</div><div class="panel-grid three">${shapes.map(([k, n]) => `<button class="panel-item element-item" data-panel-action="shape" data-kind="${k}">${shapePreview(k)}<span class="item-caption">${n}</span></button>`).join('')}</div>`;
    if (cat === 'graphics') return `${back}<div class="panel-label">Graphics</div><div class="panel-grid three">${['sparkle', 'badge', 'card'].map(k => `<button class="panel-item element-item" data-panel-action="sticker" data-kind="${k}">${stickerPreview(k)}<span class="item-caption">${k}</span></button>`).join('')}</div><div class="panel-label">Illustrations</div><div class="panel-grid two">${['color-wheel','editor-scene','creator-tools','phone-social'].map(k => `<button class="panel-item image-item" data-panel-action="illustration" data-src="assets/illustrations/${k}.svg"><img src="assets/illustrations/${k}.svg" style="width:100%;height:100%;object-fit:cover" alt=""><span class="item-caption">${k.replace('-', ' ')}</span></button>`).join('')}</div>`;
    if (cat === 'photos') return `${back}<div class="panel-label">Free stock photos</div><div class="panel-grid two">${photoLibrary.map(p => `<button class="panel-item image-item" data-panel-action="photo" data-src="${p.src}"><img src="${p.src}" style="width:100%;height:100%;object-fit:cover" alt=""><span class="item-caption">${esc(p.label)}</span></button>`).join('')}</div>`;
    if (cat === 'charts') return `${back}<div class="panel-label">Charts</div><div class="panel-grid two"><button class="panel-item element-item" data-panel-action="chart" data-kind="bar">${icon('chart')}<span class="item-caption">Bar chart</span></button><button class="panel-item element-item" data-panel-action="chart" data-kind="line">${icon('chart')}<span class="item-caption">Line chart</span></button></div>`;
    if (cat === 'tables' || cat === 'sheets' || cat === 'grids') return `${back}<div class="panel-label">${cat === 'grids' ? 'Grids' : cat === 'sheets' ? 'Sheets' : 'Tables'}</div><div class="panel-grid two"><button class="panel-item element-item" data-panel-action="table">${icon('table')}<span class="item-caption">Editable table</span></button></div>`;
    if (cat === 'forms') return `${back}<div class="panel-label">Forms</div><div class="panel-grid two"><button class="panel-item element-item" data-panel-action="shape" data-kind="rect">${shapePreview('rect')}<span class="item-caption">Input field</span></button><button class="panel-item element-item" data-panel-action="shape" data-kind="circle">${shapePreview('circle')}<span class="item-caption">Radio control</span></button></div>`;
    if (cat === 'frames' || cat === 'mockups') return `${back}<div class="panel-label">${cat === 'frames' ? 'Frames' : 'Mockups'}</div><div class="panel-grid two">${photoLibrary.slice(0,4).map(p => `<button class="panel-item image-item" data-panel-action="photo" data-src="${p.src}"><img src="${p.src}" style="width:100%;height:100%;object-fit:cover" alt=""><span class="item-caption">Editable ${cat.slice(0,-1)}</span></button>`).join('')}</div>`;
    if (cat === 'animations') return `${back}<div class="panel-note">Select an object, then use Animate in the selection toolbar. Sheshat previews local fade-and-rise motion on the canvas.</div><button class="btn primary wide" data-panel-action="insert-animation-sample">Insert animated text sample</button>`;
    return `${back}<div class="panel-note">${esc(cat[0].toUpperCase()+cat.slice(1))} in Sheshat is represented by editable local shapes, images, text and drawing objects rather than hosted Canva media.</div><div class="panel-grid three">${shapes.slice(0,6).map(([k, n]) => `<button class="panel-item element-item" data-panel-action="shape" data-kind="${k}">${shapePreview(k)}<span class="item-caption">${n}</span></button>`).join('')}</div>`;
  }

  function elementCategoryArt(kind) {
    const common = 'viewBox="0 0 52 52" aria-hidden="true"';
    const svgs = {
      shapes: `<rect width="52" height="52" rx="12" fill="#8fe7e4"/><circle cx="31" cy="17" r="9" fill="#138a9c"/><path d="M13 39 22 17l12 22z" fill="#7048e8"/><rect x="12" y="35" width="29" height="4" rx="2" fill="#263238" opacity=".7"/>`,
      graphics: `<rect width="52" height="52" rx="12" fill="#ff9f2f"/><circle cx="27" cy="24" r="12" fill="#ffe156"/><path d="M15 38c8-16 17-16 25-2" stroke="#f06400" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="34" cy="14" r="4" fill="#2eb67d"/>`,
      photos: `<rect width="52" height="52" rx="12" fill="#82c7ff"/><rect x="10" y="12" width="32" height="29" rx="5" fill="#fff"/><path d="M13 37l9-12 7 8 5-6 6 10z" fill="#4a76c8"/><circle cx="32" cy="19" r="4" fill="#ffcf54"/>`,
      videos: `<rect width="52" height="52" rx="12" fill="#b526d7"/><rect x="12" y="13" width="28" height="26" rx="5" fill="#7d16a8"/><path d="M23 19v14l12-7z" fill="#fff"/>`,
      three: `<rect width="52" height="52" rx="12" fill="#b476e8"/><path d="M26 9 41 18v17L26 43 11 35V18z" fill="#7930bd"/><path d="M26 9v17l15 9" fill="none" stroke="#c8a2ef" stroke-width="3"/><path d="M11 18l15 8" stroke="#c8a2ef" stroke-width="3" fill="none"/>`,
      forms: `<rect width="52" height="52" rx="12" fill="#a9e95e"/><rect x="12" y="10" width="28" height="32" rx="5" fill="#fff"/><rect x="16" y="16" width="20" height="4" rx="2" fill="#cdd5df"/><circle cx="19" cy="28" r="5" fill="#42a832"/><path d="m17 28 2 2 4-5" stroke="#fff" stroke-width="2" fill="none"/><rect x="27" y="26" width="10" height="4" rx="2" fill="#cdd5df"/>`,
      animations: `<rect width="52" height="52" rx="12" fill="#7edeea"/><circle cx="28" cy="25" r="14" fill="#ffce32"/><circle cx="23" cy="22" r="2" fill="#263238"/><circle cx="33" cy="22" r="2" fill="#263238"/><path d="M22 30c4 4 9 4 13 0" stroke="#263238" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M8 15c5-5 9-7 14-7M7 25h7" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
      audio: `<rect width="52" height="52" rx="12" fill="#e73462"/><path d="M20 35V15l17-4v20" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><circle cx="16" cy="36" r="6" fill="#fff"/><circle cx="33" cy="32" r="6" fill="#fff"/>`,
      sheets: `<rect width="52" height="52" rx="12" fill="#79c8ff"/><rect x="12" y="9" width="28" height="35" rx="4" fill="#fff"/><rect x="16" y="14" width="20" height="5" fill="#4b8edb"/><path d="M16 23h20M16 29h20M16 35h20M23 20v20M31 20v20" stroke="#9fc9ef" stroke-width="2"/>`,
      tables: `<rect width="52" height="52" rx="12" fill="#ff9d45"/><rect x="10" y="12" width="32" height="27" rx="5" fill="#fff"/><path d="M10 20h32M21 20v19M31 20v19" stroke="#e06d1f" stroke-width="3"/><rect x="10" y="12" width="32" height="8" rx="5" fill="#ef7c24"/>`,
      charts: `<rect width="52" height="52" rx="12" fill="#9a69dc"/><path d="M13 39h29" stroke="#fff" stroke-width="3"/><rect x="16" y="25" width="5" height="14" fill="#ffd25f"/><rect x="25" y="18" width="5" height="21" fill="#69d5f8"/><rect x="34" y="12" width="5" height="27" fill="#ff7aa2"/><path d="M14 23c8-9 16-5 25-13" stroke="#fff" stroke-width="2" fill="none"/>`,
      frames: `<rect width="52" height="52" rx="12" fill="#7cc96d"/><rect x="12" y="12" width="29" height="29" rx="5" fill="#fff"/><rect x="16" y="16" width="21" height="21" fill="#bce7ff"/><path d="M17 34l7-9 5 6 4-4 5 7z" fill="#3a9c54"/>`,
      grids: `<rect width="52" height="52" rx="12" fill="#bb6be8"/><rect x="12" y="12" width="12" height="12" fill="#fff"/><rect x="28" y="12" width="12" height="12" fill="#e5c8ff"/><rect x="12" y="28" width="12" height="12" fill="#e5c8ff"/><rect x="28" y="28" width="12" height="12" fill="#fff"/>`,
      mockups: `<rect width="52" height="52" rx="12" fill="#82d5d6"/><path d="M18 11 26 15l8-4 8 8-5 5-3-3v20H18V21l-3 3-5-5z" fill="#fff"/><circle cx="26" cy="28" r="6" fill="#4aa3a5"/>`
    };
    return `<svg class="element-cat-art" ${common}>${svgs[kind] || svgs.shapes}</svg>`;
  }

  function shapePreview(kind) {
    const color = { rect: '#8b3dff', square: '#00c4cc', circle: '#f43f5e', triangle: '#f59e0b', star: '#facc15', heart: '#f43f5e', arrow: '#111827', line: '#111827', blob: '#22c55e' }[kind] || '#8b3dff';
    const inner = {
      rect: `<div style="width:58px;height:38px;border-radius:7px;background:${color}"></div>`,
      square: `<div style="width:42px;height:42px;border-radius:8px;background:${color}"></div>`,
      circle: `<div style="width:46px;height:46px;border-radius:50%;background:${color}"></div>`,
      triangle: `<div style="width:0;height:0;border-left:28px solid transparent;border-right:28px solid transparent;border-bottom:46px solid ${color}"></div>`,
      star: `<div style="font-size:42px;line-height:1;color:${color};font-family:serif">★</div>`,
      heart: `<div style="font-size:42px;line-height:1;color:${color};font-family:serif">♥</div>`,
      arrow: `<div style="font-size:42px;line-height:1;color:${color}">→</div>`,
      line: `<div style="width:70px;height:7px;border-radius:99px;background:${color}"></div>`,
      blob: `<div style="width:48px;height:42px;border-radius:55% 45% 60% 40%/45% 60% 40% 55%;background:${color}"></div>`
    }[kind];
    return inner;
  }
  function stickerPreview(kind) {
    if (kind === 'sparkle') return `<div style="font-size:38px;color:#facc15;line-height:1">✦</div>`;
    if (kind === 'badge') return `<div style="width:46px;height:46px;border-radius:50%;background:#8b3dff;color:white;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800">NEW</div>`;
    return `<div style="width:62px;height:38px;border-radius:9px;background:#111827;position:relative"><i style="position:absolute;left:9px;top:13px;width:14px;height:14px;border-radius:50%;background:#00c4cc"></i><i style="position:absolute;left:29px;top:11px;width:24px;height:5px;border-radius:9px;background:white"></i><i style="position:absolute;left:29px;top:22px;width:17px;height:5px;border-radius:9px;background:#8b3dff"></i></div>`;
  }

  function backgroundPanel() {
    const solids = ['#ffffff', '#f8fafc', '#111827', '#8b3dff', '#00c4cc', '#f43f5e', '#f59e0b', '#22c55e', '#2563eb', '#fff7ed', '#fdf2f8', '#ecfeff'];
    return `<div class="panel-note">Set a solid color, gradient, or texture as the page background.</div>
      <div class="panel-label">Solid colors</div>
      <div class="tool-row"><label>Custom</label><input id="customBgColor" type="color" value="#ffffff"></div>
      <div class="swatch-grid">${solids.map(c => `<button class="color-swatch large" data-panel-action="bg-solid" data-color="${c}" style="background:${c}" title="${c}"></button>`).join('')}</div>
      <div class="panel-label">Gradients</div>
      <div class="panel-grid two">${palettes.map((p, i) => `<button class="panel-item" style="height:68px" data-panel-action="bg-gradient" data-index="${i}"><div style="width:100%;height:100%;background:linear-gradient(135deg,${p[0]},${p[1]},${p[2]})"></div></button>`).join('')}</div>
      <div class="panel-label">Textures</div>
      <div class="panel-grid two">
        ${['dots', 'grid', 'waves', 'noise'].map(k => `<button class="panel-item image-item" data-panel-action="bg-pattern" data-kind="${k}">${patternPreview(k)}<span class="item-caption">${k}</span></button>`).join('')}
      </div>`;
  }

  function patternSvg(kind) {
    const common = 'width="400" height="400" xmlns="http://www.w3.org/2000/svg"';
    if (kind === 'dots') return svgData(`<svg ${common}><rect width="400" height="400" fill="#f8fafc"/><g fill="#8b3dff" opacity=".22">${Array.from({ length: 100 }, (_, i) => `<circle cx="${(i % 10) * 40 + 20}" cy="${Math.floor(i / 10) * 40 + 20}" r="4"/>`).join('')}</g></svg>`);
    if (kind === 'grid') return svgData(`<svg ${common}><rect width="400" height="400" fill="#ffffff"/><path d="M0 40h400M0 80h400M0 120h400M0 160h400M0 200h400M0 240h400M0 280h400M0 320h400M0 360h400M40 0v400M80 0v400M120 0v400M160 0v400M200 0v400M240 0v400M280 0v400M320 0v400M360 0v400" stroke="#cbd5e1" stroke-width="2"/></svg>`);
    if (kind === 'waves') return svgData(`<svg ${common}><rect width="400" height="400" fill="#ecfeff"/><path d="M-20 80c60-50 120 50 180 0s120 50 180 0 120 50 180 0M-20 190c60-50 120 50 180 0s120 50 180 0 120 50 180 0M-20 300c60-50 120 50 180 0s120 50 180 0 120 50 180 0" fill="none" stroke="#0891b2" stroke-width="12" opacity=".35"/></svg>`);
    return svgData(`<svg ${common}><rect width="400" height="400" fill="#111827"/><g opacity=".16">${Array.from({ length: 180 }, (_, i) => `<circle cx="${(i * 73) % 400}" cy="${(i * 139) % 400}" r="${(i % 4) + 1}" fill="${['#8b3dff','#00c4cc','#ffffff'][i%3]}"/>`).join('')}</g></svg>`);
  }
  function patternPreview(kind) {
    return `<img src="${patternSvg(kind)}" style="width:100%;height:100%;object-fit:cover" alt="">`;
  }
  function setPatternBackground(kind) {
    fabric.Image.fromURL(patternSvg(kind), img => {
      img.set({ left: 0, top: 0, scaleX: state.project.width / img.width, scaleY: state.project.height / img.height });
      state.canvas.backgroundColor = '#ffffff';
      state.canvas.setBackgroundImage(img, state.canvas.renderAll.bind(state.canvas));
      captureHistory();
    });
  }

  function textPanel() {
    const combos = [
      ['Fire away','Archivo Black','Dancing Script','linear-gradient(135deg,#ff5a1f,#f6c344)','italic'],
      ['Tattoo studio','Bebas Neue','Dancing Script','#111111','normal'],
      ['Coffee Break','DM Serif Display','Pacifico','#15803d','normal'],
      ['Glow','Archivo Black','Pacifico','#ec4899','normal'],
      ['Custom paint','Oswald','Bebas Neue','#f97316','normal'],
      ['Love and joy','Playfair Display','Dancing Script','#111111','italic'],
      ['Golden hour','DM Serif Display','Raleway','#c58d1a','normal'],
      ['New drop!','Archivo Black','Space Mono','#111111','normal'],
      ['Elegant evening','Playfair Display','Lato','#b08b45','italic'],
      ['Modern mono','Space Mono','Inter','#111111','normal']
    ];
    return `<button class="btn primary wide add-text-box exact-add-text" data-panel-action="text" data-kind="plain"><span class="textbox-glyph">T</span> Add a text box</button>
      <button class="btn secondary wide magic-write-entry exact-magic-entry" data-panel-action="magic-write">${icon('magic')} Magic Write</button>
      <button class="brand-kit-row" data-panel-action="brand-kit">${icon('brand')} <strong>Brand Kit</strong>${icon('chev')}<span class="brand-edit">Edit <i>♛</i></span></button>
      <button class="brand-fonts-card" data-panel-action="brand-fonts">Add your brand fonts</button>
      <div class="panel-label default-styles-label">Default text styles</div>
      <div class="default-text-styles">
        <button class="default-text-row heading-row" data-panel-action="text" data-kind="heading">Add a heading</button>
        <button class="default-text-row subheading-row" data-panel-action="text" data-kind="subheading">Add a subheading</button>
        <button class="default-text-row body-row" data-panel-action="text" data-kind="body">Add a little bit of body text</button>
      </div>
      <div class="panel-label dynamic-text-label">Dynamic text</div>
      <button class="page-number-card" data-panel-action="page-number"><span class="page-number-art"><b>1</b><i>2</i></span><strong>Page numbers</strong></button>
      <div class="panel-label text-apps-label">Apps <button class="see-all-inline" data-panel-action="text-apps">See all</button></div>
      <div class="text-app-grid">${[
        ['TypeStudio','TS','linear-gradient(135deg,#ff8a00,#00c4cc)'],
        ['TypeCraft','TC','linear-gradient(135deg,#7c3aed,#facc15)'],
        ['MotionText','M','linear-gradient(135deg,#facc15,#fb7185)'],
        ['TypeExtrude','TE','linear-gradient(135deg,#334155,#8b5cf6)'],
        ['TypeCutOut','CO','linear-gradient(135deg,#f43f5e,#f97316)']
      ].map(([name,abbr,bg])=>`<button class="text-app" data-panel-action="text-app" data-kind="${name}"><span class="text-app-icon" style="background:${bg}">${abbr}</span><span>${name}</span></button>`).join('')}</div>
      <div class="panel-label font-combos-label">Font combinations</div>
      <div class="font-combo-grid">${combos.map(([title,display,script,color,style],i)=>fontComboTile(title,display,script,color,style,i)).join('')}</div>`;
  }

  function fontComboTile(title, display, script, color, style, index) {
    const words = title.split(' ');
    const light = ['#fde68a', '#f8fafc', '#ffffff', '#e0f2fe'].includes(color);
    const ink = light ? '#111111' : '#ffffff';
    return `<button class="font-combo-tile" data-panel-action="font-combo" data-family="${display}" title="Insert ${esc(title)} text style" style="background:linear-gradient(135deg,${color},${hexAlpha(color, .72)}),linear-gradient(160deg,rgba(255,255,255,.18),rgba(0,0,0,.18));color:${ink}">
      <span class="combo-display" style="font-family:'${display}';color:${ink};font-style:${style}">${esc(words[0] || title)}</span>
      <span class="combo-script" style="font-family:'${script}';color:${ink}">${esc(words.slice(1).join(' ') || 'style')}</span>
      ${index < 6 ? '<span class="pro-dot">♛</span>' : ''}
    </button>`;
  }

  function fontCombo(title, family, desc) {
    return `<button class="panel-item text-item" data-panel-action="font-combo" data-family="${family}"><span style="font-family:${family};font-size:20px;font-weight:750">${title}</span><small style="display:block;color:#667085;margin-top:4px">${desc}</small></button>`;
  }

  function brandPanel() {
    const section = state.brandSection || 'All assets';
    const sections = ['All assets','Guidelines','Brand Templates','Logos','Colors','Fonts','Brand voice','Photos','Components','Graphics','Icons','Charts'];
    const nav = sections.map(x => `<button class="brand-nav-item ${x === section ? 'active' : ''}" data-panel-action="brand-section" data-kind="${x}">${x}</button>`).join('');
    let content = '';
    if (section === 'Colors' || section === 'All assets') {
      content += `<div class="brand-hero-card"><svg viewBox="0 0 210 122" aria-hidden="true"><rect width="210" height="122" rx="10" fill="#00a9b7"/><text x="24" y="76" font-size="66" fill="#9ff7ff" font-family="Georgia,serif">Ag</text><circle cx="160" cy="58" r="34" fill="#f024c8"/><circle cx="160" cy="58" r="22" fill="#6830c9"/><path d="M145 82c13-24 30-24 43 0" fill="#ff7a45"/><rect x="22" y="91" width="105" height="13" rx="4" fill="#2437c9"/><rect x="68" y="91" width="34" height="13" fill="#ef5de8"/><rect x="102" y="91" width="34" height="13" fill="#ffc900"/></svg><p>Apply your brand colors, fonts, logo, and much more effortlessly to every design</p><button class="brand-upgrade" data-panel-action="brand-free-colors">Apply brand kit</button><button class="brand-free-colors" data-panel-action="brand-free-colors">${icon('plus')} Start with 3 free colors</button></div>`;
      content += `<div class="panel-label">Color palettes</div>${palettes.map((p, i) => `<button class="panel-item brand-palette" data-panel-action="palette" data-index="${i}"><div>${p.map(c => `<span style="background:${c}"></span>`).join('')}</div></button>`).join('')}`;
    }
    if (section === 'Fonts' || section === 'All assets') {
      content += `<div class="panel-label">Brand fonts</div><div class="brand-font-list">${fonts.slice(0, 10).map(f => `<button class="font-row compact-font-row" data-panel-action="font" data-font="${f}"><span style="font-family:'${f}'">${f}</span><small>Font</small></button>`).join('')}</div>`;
    }
    if (!['Colors','Fonts','All assets'].includes(section)) {
      content += `<div class="panel-note">${esc(section)} uses Sheshat's editable local assets. Choose matching graphics, photos, tables, charts and templates from the relevant panel.</div>`;
    }
    content += `<div class="panel-label manage-brand-label">Manage Brand Kit</div><div class="brand-manage-row"><button data-panel-action="brand-rename">${icon('draw')} Rename</button><button data-panel-action="brand-clear">${icon('trash')} Delete</button></div>`;
    return `<div class="brand-split"><nav>${nav}</nav><div class="brand-content">${content}</div></div>`;
  }

  function uploadsPanel() {
    const uploads = state.project.uploads || [];
    return `<div class="upload-actions-row"><button class="btn primary upload-files-exact" data-panel-action="upload-image">Upload files</button><button class="upload-more" data-panel-action="upload-options">${icon('more')}</button></div>
      <button class="record-yourself" data-panel-action="record-yourself">Record yourself</button>
      ${uploads.length ? `<div class="panel-label">Your uploads</div><div class="panel-grid two">${uploads.map((u, i) => `<button class="panel-item image-item" data-panel-action="uploaded-image" data-index="${i}"><img src="${u.src}" style="width:100%;height:100%;object-fit:cover" alt=""><span class="item-caption">${esc(u.name || 'Upload')}</span></button>`).join('')}</div>` : `<div class="upload-hero-art">${uploadHeroArt()}</div>
      <div class="upload-copy"><strong>Upload, store and organize</strong><p>Upload any file and organize them into folders for easy access when designing</p></div>
      <div class="upload-connect-box"><p>Drop content here or connect an app...</p><div class="upload-app-grid">${uploadAppIcons().map(x=>`<button data-panel-action="connect-upload-app" data-kind="${x[0]}" title="${x[0]}">${x[1]}</button>`).join('')}</div></div>`}`;
  }

  function uploadHeroArt() {
    return `<svg viewBox="0 0 150 105" aria-hidden="true"><rect x="42" y="25" width="73" height="52" rx="7" fill="#eefcff" stroke="#6fd4dc" stroke-width="3"/><rect x="53" y="15" width="55" height="12" rx="6" fill="#fff"/><path d="M53 70l20-25 15 17 11-11 15 19z" fill="#35aab5"/><circle cx="61" cy="39" r="7" fill="#7ee4ef"/><path d="M34 82c7-13 16-13 21-4 8-16 21-13 22-2 9-11 21-7 22 5" fill="#78d6c5"/><path d="M23 72c10-2 14 2 16 10M113 30c10-10 18-9 25-3" stroke="#2279c9" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M126 21l7 6-8 4" fill="#2279c9"/><path d="M15 50c7-14 15-15 22-9" stroke="#39a795" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M111 76l19-13 3 19z" fill="#4a9ce8"/><path d="M115 72l10 17" stroke="#2c6cb0" stroke-width="3"/><circle cx="125" cy="20" r="7" fill="#5bb8f5"/><path d="m122 20 3 3 5-7" stroke="#fff" stroke-width="2" fill="none"/></svg>`;
  }
  function uploadAppIcons() {
    return [
      ['Google Drive','<span class="ua-icon" style="background:#fff;border:1px solid #dfe3e8;color:#23a55a">▲</span>'],
      ['Google Photos','<span class="ua-icon" style="background:#fff;border:1px solid #dfe3e8;color:#f9c22b">✣</span>'],
      ['Dropbox','<span class="ua-icon" style="background:#2667df;color:#fff">◆</span>'],
      ['Klaviyo','<span class="ua-icon" style="background:#111;color:#fff">K</span>'],
      ['Instagram','<span class="ua-icon" style="background:linear-gradient(135deg,#ffcc35,#e93475,#8134d9);color:#fff">◎</span>'],
      ['Shopify','<span class="ua-icon" style="background:#96bf48;color:#fff">S</span>']
    ];
  }

  function drawPanel() {
    return `<div class="panel-note">Draw freehand directly on the canvas. Choose a color and stroke width, then enable drawing mode.</div>
      <div class="tool-row"><label>Color</label><input id="drawColor" type="color" value="#8b3dff"></div>
      <div class="tool-row"><label>Width</label><input id="drawWidth" type="range" min="2" max="48" value="8"><span id="drawWidthVal" style="width:28px;text-align:right;font-size:12px">8</span></div>
      <button class="btn primary wide" data-panel-action="toggle-draw">Start drawing</button>
      <div class="panel-label">Drawing tools</div>
      <div class="panel-grid two">
        <button class="panel-item text-item" data-panel-action="draw-preset" data-color="#8b3dff" data-width="8">Marker</button>
        <button class="panel-item text-item" data-panel-action="draw-preset" data-color="#111827" data-width="3">Pen</button>
        <button class="panel-item text-item" data-panel-action="draw-preset" data-color="#f43f5e" data-width="22">Highlighter</button>
        <button class="panel-item text-item" data-panel-action="erase-drawings">Erase drawings</button>
      </div>`;
  }

  function projectsPanel() {
    const others = state.projects.filter(p => p.id !== state.project.id).slice(0, 8);
    return `<button class="projects-account-row"><span class="avatar">S</span><strong>Your projects</strong>${icon('chev')}</button>
      <div class="projects-tabs"><button class="active">All</button><button>Designs</button><button>Folders</button></div>
      <div class="panel-label">Designs</div>
      <div class="projects-grid">${others.length ? others.map(p => `<button class="project-card" data-panel-action="open-project" data-id="${p.id}"><span class="project-thumb">${p.preview ? `<img src="${p.preview}" alt="">` : makeArt(getType(p.type).colors, '', 1)}</span><strong>${esc(p.title || 'Untitled design')}</strong><small>${esc(getType(p.type).name)}</small></button>`).join('') : `<button class="project-card current-project-card"><span class="project-thumb">${makeArt(getType(state.project.type).colors, '', 1)}</span><strong>${esc(state.project.title || 'Untitled design')}</strong><small>${esc(getType(state.project.type).name)}</small></button>`}</div>
      <div class="panel-label">Folders</div>
      <button class="folder-row" data-panel-action="create-folder"><span class="folder-icon create">${icon('plus')}</span><strong>Create folder</strong></button>
      <button class="folder-row" data-panel-action="starred-folder"><span class="folder-icon starred">☆</span><strong>Starred</strong></button>`;
  }

  function handleMoreApp(kind) {
    if (kind === 'charts') { state.activePanel = 'elements'; state.elementCategory = 'charts'; renderPanel(); return; }
    if (kind === 'photos') { state.activePanel = 'elements'; state.elementCategory = 'photos'; renderPanel(); return; }
    if (kind === 'background') { state.activePanel = 'background'; renderPanel(); return; }
    if (kind === 'mockups') { state.activePanel = 'elements'; state.elementCategory = 'mockups'; renderPanel(); return; }
    if (kind === 'bulk') { duplicatePage(); return; }
    if (kind === 'data') { addTable(); return; }
    const label = kind.replace(/-/g, ' ').replace(/^./, c => c.toUpperCase());
    addObject(textbox(label, { left: state.project.width / 2 - 180, top: state.project.height / 2 - 35, width: 360, fontSize: 42, fontWeight: 750, fill: '#111111', textAlign: 'center' }));
  }

  function appsPanel() {
    const chips = ['For you','AI generation','Audio and video','Photos','Productivity'];
    const more = [
      ['qr','Dynamic QR codes','templates'],['components','Components','elements'],['magic','Magic Media','magic'],['voice','AI Voice','audio'],
      ['charts','Charts','chart'],['photos','Photos','image'],['bulk','Bulk create','duplicate'],['data','Data autofill','table'],
      ['audio','Audio','audio'],['background','Background','background'],['videos','Videos','video'],['translate','Translate','text'],
      ['mockups','Mockups','frames'],['captions','Captions','comment']
    ];
    return `<div class="apps-tabs"><button class="active">Discover</button><button data-panel-action="apps-your">Your apps</button></div>
      <div class="apps-chip-row">${chips.map((c,i)=>`<button class="${i===0?'active':''}" data-panel-action="apps-chip" data-kind="${c}">${c}</button>`).join('')}</div>
      <div class="panel-label">Collections</div>
      <button class="apps-collection" data-panel-action="apps-collection"><strong>Your go-to apps, in Creative AI</strong><span>Connect your workflows. Bring your favorite tools into Creative AI.</span><span class="apps-collection-icons"><i>M</i><i>A</i><i>31</i><i>⌂</i></span></button>
      <div class="panel-label">Made for presentations</div>
      ${appRow('Figma to Canva','Import editable project files','import-project','#9b35e8')}
      ${appRow('Simplebooklet','Present and share flipbook-style designs','app-present','#ff8a00')}
      ${appRow('GIPHY','Add animated-looking graphics to designs','app-graphics','#111111')}
      <div class="panel-label">Trending</div>
      <div class="trend-card-row"><button class="trend-card" data-panel-action="app-effects"><strong>Get perfect photo lighting with Light Lab</strong><span>Try local image effects</span></button><button class="trend-card second" data-panel-action="app-textures"><strong>Customize Textures</strong><span>Add artistic backgrounds</span></button></div>
      <div class="panel-label">More from Sheshat</div>
      <p class="apps-subcopy">Access even more content to create amazing designs</p>
      <div class="more-apps-grid">${more.map(([k,label,ic])=>`<button data-panel-action="more-app" data-kind="${k}"><span>${icon(ic)}</span><em>${label}</em></button>`).join('')}</div>
      <div class="panel-label">Recommended for you</div>
      <div class="recommended-row">${['Frame Maker','3D Maker','Video Embed','AI Music'].map((x,i)=>`<button data-panel-action="more-app" data-kind="${x.toLowerCase().replace(/\s+/g,'-')}"><span class="rec-icon ri-${i}">${x[0]}</span><em>${x}</em></button>`).join('')}</div>`;
  }
  function appRow(title,desc,action,color) {
    return `<button class="app-row" data-panel-action="${action}"><span class="app-row-icon" style="background:${color}">${title[0]}</span><span><strong>${title}</strong><small>${desc}</small></span>${icon('chev')}</button>`;
  }

  function pagesPanel() {
    return `<button class="btn primary wide" data-panel-action="add-page">${icon('plus')} Add page</button>
      <div class="panel-label">Page actions</div>
      <button class="btn secondary wide" data-panel-action="duplicate-page">Duplicate page</button>
      <button class="btn secondary wide" style="margin-top:8px" data-panel-action="delete-page">Delete current page</button>
      <div class="panel-grid two" style="margin-top:8px">
        <button class="btn secondary" data-panel-action="move-page-left">Move left</button>
        <button class="btn secondary" data-panel-action="move-page-right">Move right</button>
      </div>
      <div class="panel-label">Page size</div>
      <div class="tool-row"><label>Width</label><input id="pageW" type="number" value="${state.project.width}"></div>
      <div class="tool-row"><label>Height</label><input id="pageH" type="number" value="${state.project.height}"></div>
      <button class="btn secondary wide" data-panel-action="custom-resize">Apply custom size</button>`;
  }

  function layerListHtml() {
    if (!state.canvas) return '';
    const objects = state.canvas.getObjects().map((o, index) => ({ o, index })).filter(({ o }) => o.evented !== false && o.selectable !== false).reverse();
    if (!objects.length) return `<div class="panel-label">Layers</div><div class="empty-state"><strong>No layers yet</strong><p>Add text, shapes, photos, or graphics.</p></div>`;
    return `<div class="panel-label">Layers</div><div style="display:flex;flex-direction:column;gap:6px">${objects.map(({ o, index }) => {
      const active = state.canvas.getActiveObject() === o;
      const type = o.type === 'textbox' ? 'Text' : o.type === 'image' ? 'Image' : o.type === 'group' ? 'Group' : o.type === 'path' ? 'Drawing' : o.type ? o.type[0].toUpperCase() + o.type.slice(1) : 'Object';
      const label = (o.text || o.name || type).toString().split('\n')[0].slice(0, 28);
      return `<button class="menu-item" style="border:1px solid ${active ? '#8b3dff' : '#e4e7ec'};background:${active ? '#f3ebff' : '#fff'}" data-panel-action="select-layer" data-index="${index}">${icon(o.type === 'image' ? 'image' : o.type === 'textbox' ? 'text' : 'elements')}<span style="overflow:hidden;text-overflow:ellipsis">${esc(label)}</span><span class="shortcut">${type}</span></button>`;
    }).join('')}</div>`;
  }

  function positionPanel() {
    const obj = state.canvas && state.canvas.getActiveObject();
    const tab = state.positionTab || 'arrange';
    const head = `${subpanelHead('Position')}<div class="position-tabs"><button class="${tab === 'arrange' ? 'active' : ''}" data-panel-action="position-tab" data-kind="arrange">Arrange</button><button class="${tab === 'layers' ? 'active' : ''}" data-panel-action="position-tab" data-kind="layers">Layers</button></div>`;
    if (tab === 'layers') return `${head}${layerListHtml()}`;
    if (!obj) return `${head}<div class="empty-state compact-empty"><strong>No object selected</strong><p>Select an object to arrange it.</p></div>`;
    const w = Math.round((obj.width || 0) * (obj.scaleX || 1));
    const h = Math.round((obj.height || 0) * (obj.scaleY || 1));
    const arrangeBtn = (action, label, ic) => `<button class="position-action" data-panel-action="${action}">${icon(ic)}<span>${label}</span></button>`;
    return `${head}
      <div class="position-grid">
        ${arrangeBtn('arrange-forward','Forward','forward')}
        ${arrangeBtn('arrange-backward','Backward','backward')}
        ${arrangeBtn('arrange-front','To front','forward')}
        ${arrangeBtn('arrange-back','To back','backward')}
      </div>
      <div class="panel-label position-align-label">Align to page</div>
      <div class="position-grid">
        ${arrangeBtn('align-top','Top','align')}
        ${arrangeBtn('align-left','Left','align')}
        ${arrangeBtn('align-middle','Middle','align')}
        ${arrangeBtn('align-center','Center','align')}
        ${arrangeBtn('align-bottom','Bottom','align')}
        ${arrangeBtn('align-right','Right','align')}
      </div>
      <div class="panel-label position-advanced-label">Advanced</div>
      <div class="position-input-labels"><span>Width</span><span>Height</span><span>Ratio</span></div>
      <div class="position-input-row three"><label><input id="posW" type="number" value="${w}"><em>px</em></label><label><input id="posH" type="number" value="${h}"><em>px</em></label><button class="ratio-lock" data-panel-action="ratio-lock">${icon('lock')}</button></div>
      <div class="position-input-labels"><span>X</span><span>Y</span><span>Rotate</span></div>
      <div class="position-input-row three"><label><input id="posX" type="number" value="${Math.round(obj.left || 0)}"><em>px</em></label><label><input id="posY" type="number" value="${Math.round(obj.top || 0)}"><em>px</em></label><label><input id="posAngle" type="number" value="${Math.round(obj.angle || 0)}"><em>°</em></label></div>
      <div class="panel-label">Flip</div>
      <div class="position-grid"><button class="position-action" data-panel-action="flip-horizontal">${icon('align')}<span>Flip horizontal</span></button><button class="position-action" data-panel-action="flip-vertical">${icon('align')}<span>Flip vertical</span></button></div>`;
  }
  function subpanelHead(title) {
    return `<div class="subpanel-head"><strong>${title}</strong><button data-panel-action="close-subpanel" aria-label="Close panel">${icon('close')}</button></div>`;
  }

  function effectsPanel() {
    const basics = ['Drop','Glow','Echo','Outline','Background','Splice','Hollow','Neon','Glitch'];
    const advanced = ['Neon Lights','TV Static','70s','Sci-fi','Screenprint','Western','Graffiti','Bubble','Aerobics','Arcade','Cosmic','Pixel'];
    return `${subpanelHead('Effects')}<div class="effects-grid">${basics.map(x => effectTile(x)).join('')}</div>
      <div class="panel-label effects-shape-label">Shape</div>
      <button class="effect-tile curve-tile" data-panel-action="text-effect" data-kind="Curve"><span class="curve-letters"><i>A</i><i>B</i><i>C</i><i>D</i></span><em>Curve</em></button>
      <div class="panel-label effects-advanced-label">Advanced</div>
      <div class="effects-grid">${advanced.map(x => effectTile(x)).join('')}</div>
      <div class="panel-label effects-apps-label">Apps</div>
      <div class="effects-app-row">${['TypeStudio','TypeCraft','DepthText'].map((x,i)=>`<button data-panel-action="text-app" data-kind="${x === 'DepthText' ? 'TypeExtrude' : x}"><span class="effect-app-icon ea-${i}">${x === 'TypeCraft' ? 'TC' : x === 'TypeStudio' ? 'TS' : 'D'}</span><em>${x}</em></button>`).join('')}</div>
      ${state.canvas && state.canvas.getActiveObject() && state.canvas.getActiveObject().type === 'image' ? `<div class="panel-label">Image treatment</div><button class="btn secondary wide" data-panel-action="enhance-image">Enhance image</button><button class="btn secondary wide" style="margin-top:8px" data-panel-action="smart-crop">Crop to circle</button>` : ''}`;
  }
  function effectTile(name) {
    const cls = name.toLowerCase().replace(/\s+/g, '-');
    return `<button class="effect-tile effect-${cls}" data-panel-action="text-effect" data-kind="${esc(name)}"><span>Ag</span><em>${esc(name)}</em></button>`;
  }

  function applyTextEffect(kind) {
    let obj = selectedObjects()[0];
    if (!obj) {
      addTextPreset('plain');
      obj = selectedObjects()[0];
    }
    if (!obj) return;
    if (kind === 'Curve') { curveSelectedText(obj); return; }
    const presets = {
      Drop: { shadow: ['rgba(90,30,180,.35)', 0, 7, 12], strokeWidth: 0 },
      Glow: { shadow: ['rgba(139,61,255,.85)', 0, 0, 24], fill: '#8b3dff' },
      Echo: { shadow: ['rgba(139,61,255,.55)', 7, 7, 0], fill: '#8b3dff' },
      Outline: { fill: '#111111', stroke: '#8b3dff', strokeWidth: 2, shadow: null },
      Background: { textBackgroundColor: '#d8b4fe', fill: '#7630d7', shadow: null },
      Splice: { fill: '#111111', stroke: '#8b3dff', strokeWidth: 1.2, skewX: -7, shadow: ['rgba(34,211,238,.65)', 4, 0, 0] },
      Hollow: { fill: 'rgba(0,0,0,0)', stroke: '#8b3dff', strokeWidth: 2.4, shadow: null },
      Neon: { fill: '#ffffff', stroke: '#8b3dff', strokeWidth: 1.5, shadow: ['rgba(139,61,255,.95)', 0, 0, 28] },
      Glitch: { fill: '#111111', stroke: '#22d3ee', strokeWidth: 1, skewX: -4, shadow: ['rgba(236,72,153,.8)', 5, 0, 0] },
      'Neon Lights': { fill: '#ff9fd8', stroke: '#ffffff', strokeWidth: 1, shadow: ['rgba(236,72,153,1)', 0, 0, 30] },
      'TV Static': { fill: '#111111', stroke: '#22d3ee', strokeWidth: 2, shadow: ['rgba(236,72,153,.8)', -4, 0, 0] },
      '70s': { fill: '#f59e0b', stroke: '#b45309', strokeWidth: 2, shadow: ['rgba(120,53,15,.45)', 5, 5, 0] },
      'Sci-fi': { fill: '#d9f99d', stroke: '#65a30d', strokeWidth: 1.5, shadow: ['rgba(132,204,22,.8)', 0, 0, 20] },
      Screenprint: { fill: '#ec4899', stroke: '#111111', strokeWidth: 1, shadow: ['rgba(17,17,17,.35)', 4, 4, 0] },
      Western: { fill: '#b45309', stroke: '#78350f', strokeWidth: 2, fontFamily: 'Rye' },
      Graffiti: { fill: '#111111', stroke: '#111111', strokeWidth: 2, fontFamily: 'Lobster', shadow: ['rgba(17,17,17,.25)', 3, 5, 0] },
      Bubble: { fill: '#35c7d0', stroke: '#087f8c', strokeWidth: 4, shadow: ['rgba(8,127,140,.25)', 0, 6, 0] },
      Aerobics: { fill: '#f9a8d4', stroke: '#e879f9', strokeWidth: 1.5, fontFamily: 'Dancing Script' },
      Arcade: { fill: '#22c55e', stroke: '#052e16', strokeWidth: 2, fontFamily: 'Space Mono' },
      Cosmic: { fill: '#c4b5fd', stroke: '#7c3aed', strokeWidth: 1, shadow: ['rgba(124,58,237,.8)', 0, 0, 22] },
      Pixel: { fill: '#111111', stroke: '#8b3dff', strokeWidth: 1, fontFamily: 'Space Mono' }
    };
    const p = presets[kind] || presets.Drop;
    mutateSelection(o => {
      const shadow = p.shadow ? new fabric.Shadow({ color: p.shadow[0], offsetX: p.shadow[1], offsetY: p.shadow[2], blur: p.shadow[3] }) : null;
      o.set({
        shadow,
        fill: p.fill !== undefined ? p.fill : o.fill,
        stroke: p.stroke !== undefined ? p.stroke : o.stroke,
        strokeWidth: p.strokeWidth !== undefined ? p.strokeWidth : o.strokeWidth,
        textBackgroundColor: p.textBackgroundColor || '',
        skewX: p.skewX || 0,
        fontFamily: p.fontFamily || o.fontFamily
      });
    });
    toast(`${kind} effect applied`);
  }

  function curveSelectedText(obj) {
    if (!obj || typeof obj.text !== 'string') { toast('Select a text object to curve'); return; }
    const text = obj.text;
    if (!text.trim()) return;
    const chars = [...text];
    const radius = Math.max(170, chars.length * 18);
    const spread = Math.min(135, chars.length * 10);
    const start = -spread / 2;
    const cx = obj.left + (obj.width || 300) / 2;
    const cy = obj.top + 130;
    const parts = chars.map((ch, i) => {
      const angle = (start + spread * (chars.length === 1 ? .5 : i / (chars.length - 1))) * Math.PI / 180;
      const x = cx + Math.sin(angle) * radius - 12;
      const y = cy - Math.cos(angle) * radius;
      return textbox(ch, { left: x, top: y, width: 28, fontSize: obj.fontSize || 40, fontFamily: obj.fontFamily || 'Inter', fontWeight: obj.fontWeight || 500, fill: obj.fill || '#111111', angle: (start + spread * (chars.length === 1 ? .5 : i / (chars.length - 1))), textAlign: 'center' });
    });
    const group = new fabric.Group(parts, { left: cx - radius, top: cy - radius, width: radius * 2, height: radius });
    state.canvas.remove(obj);
    addObject(group);
    toast('Curve effect applied as editable grouped letters');
  }

  function animatePanel() {
    const tab = state.animationTab || 'text';
    const suggested = ['Typewriter','Ascend','Shift','Merge','Block','Burst','Bounce','Roll','Skate','Spread','Clarify'];
    const general = ['Rise','Pan','Fade','Pop','Wipe','Blur','Succession','Breathe','Baseline','Drift','Tectonic','Tumble','Neon','Scrapbook','Stomp'];
    return `${subpanelHead('Animate')}<div class="position-tabs animate-tabs"><button class="${tab === 'page' ? 'active' : ''}" data-panel-action="animation-tab" data-kind="page">Page</button><button class="${tab === 'text' ? 'active' : ''}" data-panel-action="animation-tab" data-kind="text">Text</button></div>
      <div class="panel-label">Presentation settings</div>
      <div class="animate-setting-row"><span>Appear on click</span><button class="switch ${state.appearOnClick ? 'on' : ''}" data-panel-action="appear-click" aria-label="Appear on click"></button></div>
      <div class="panel-label">Custom</div>
      <button class="create-animation-card" data-panel-action="custom-animation"><span>✨</span><strong>Create an Animation</strong><small>Drag elements around the canvas to create your own animations.</small></button>
      <div class="panel-label">Suggested</div>
      <div class="animation-grid">${suggested.map(x => animationTile(x, 'text')).join('')}</div>
      <div class="panel-label">General</div>
      <div class="animation-grid">${general.map(x => animationTile(x, 'shape')).join('')}</div>`;
  }
  function animationTile(name, type) {
    const cls = name.toLowerCase().replace(/\s+/g, '-');
    const glyph = type === 'text' ? `<b>A</b><b>B</b><b>C</b>` : `<i></i><i></i>`;
    return `<button class="animation-tile anim-${cls}" data-panel-action="animation-preset" data-kind="${esc(name)}"><span>${glyph}</span><em>${esc(name)}</em></button>`;
  }
  function applyAnimationPreset(kind) {
    let obj = selectedObjects()[0];
    if (!obj) { addTextPreset('plain'); obj = selectedObjects()[0]; }
    if (!obj || !state.canvas) return;
    obj.animation = kind;
    const final = { left: obj.left, top: obj.top, opacity: obj.opacity == null ? 1 : obj.opacity, angle: obj.angle || 0, scaleX: obj.scaleX || 1, scaleY: obj.scaleY || 1 };
    const lower = kind.toLowerCase();
    const start = { left: final.left, top: final.top, opacity: final.opacity, angle: final.angle, scaleX: final.scaleX, scaleY: final.scaleY };
    if (['rise','ascend'].includes(lower)) { start.top += 46; start.opacity = 0; }
    if (['pan','skate'].includes(lower)) { start.left -= 64; start.opacity = 0; }
    if (['shift','merge'].includes(lower)) { start.left += 42; start.opacity = 0; }
    if (['pop','bounce','burst'].includes(lower)) { start.scaleX *= .55; start.scaleY *= .55; start.opacity = 0; }
    if (['roll','tumble'].includes(lower)) { start.angle -= 22; start.left -= 35; start.opacity = 0; }
    if (['drift','tectonic'].includes(lower)) { start.left -= 28; start.top += 18; start.opacity = 0; }
    if (['fade','clarify','blur','baseline','breathe','wipe','succession','neon','scrapbook','stomp','block','spread','typewriter'].includes(lower)) start.opacity = 0;
    obj.set(start);
    obj.setCoords();
    const duration = lower === 'typewriter' ? 700 : 520;
    fabric.util.animate({
      startValue: 0, endValue: 1, duration,
      onChange: v => {
        const ease = 1 - Math.pow(1 - v, 3);
        obj.set({
          left: start.left + (final.left - start.left) * ease,
          top: start.top + (final.top - start.top) * ease,
          opacity: start.opacity + (final.opacity - start.opacity) * ease,
          angle: start.angle + (final.angle - start.angle) * ease,
          scaleX: start.scaleX + (final.scaleX - start.scaleX) * ease,
          scaleY: start.scaleY + (final.scaleY - start.scaleY) * ease
        });
        obj.setCoords();
        state.canvas.renderAll();
      },
      onComplete: () => {
        obj.set(final);
        obj.setCoords();
        state.canvas.renderAll();
        captureHistory();
      }
    });
    toast(`${kind} animation applied`);
  }

  function bindPanel(panel) {
    panel.onclick = e => {
      const el = e.target.closest('[data-panel-action]');
      if (!el) return;
      const a = el.dataset.panelAction;
      const d = el.dataset;
      if (a === 'apply-template') applyTemplateById(d.id);
      if (a === 'template-filter') {
        state.templateReversed = !state.templateReversed;
        renderPanel();
        toast('Template order changed');
      }
      if (a === 'bg-solid') setCanvasBackground([d.color], true);
      if (a === 'bg-gradient') setCanvasBackground(palettes[+d.index], false);
      if (a === 'bg-pattern') setPatternBackground(d.kind);
      if (a === 'shape') addShape(d.kind);
      if (a === 'sticker') addSticker(d.kind);
      if (a === 'chart') addChart(d.kind);
      if (a === 'table') addTable();
      if (a === 'photo') addPhoto(d.src);
      if (a === 'illustration') addPhoto(d.src);
      if (a === 'text') addTextPreset(d.kind);
      if (a === 'font-combo') addFontCombo(d.family);
      if (a === 'brand-kit' || a === 'brand-fonts') { state.activePanel = 'brand'; renderPanel(); syncEditorChrome(); }
      if (a === 'page-number') addPageNumber();
      if (a === 'text-app') applyTextAppEffect(d.kind);
      if (a === 'text-apps') toast('Text apps are represented by local editable effects');
      if (a === 'magic-write') magicWrite();
      if (a === 'ai-remove-context') state.canvas.discardActiveObject();
      if (a === 'ai-plus') { state.activePanel = 'elements'; state.elementCategory = null; renderPanel(); }
      if (a === 'ai-mic') toast('Voice input is unavailable in this local browser build');
      if (a === 'brand-section') {
        state.brandSection = d.kind;
        renderPanel();
      }
      if (a === 'brand-free-colors') {
        applyPalette(palettes[0]);
        toast('Three brand colors added');
      }
      if (a === 'brand-rename') {
        const name = prompt('Brand kit name', 'Sheshat Brand Kit');
        if (name) toast(`Brand kit renamed to ${name}`);
      }
      if (a === 'brand-clear') toast('Local brand kit reset');
      if (a === 'brand-color') applyBrandColor(d.color);
      if (a === 'palette') applyPalette(palettes[+d.index]);
      if (a === 'font') applyFont(d.font);
      if (a === 'upload-image') $('#imageUploadInput').click();
      if (a === 'upload-options') toast('Upload images, then click them to place on canvas');
      if (a === 'record-yourself') toast('Recording is not stored in a static local design; upload an image instead');
      if (a === 'connect-upload-app') toast(`${d.kind} import is represented locally by file upload`);
      if (a === 'apps-your' || a === 'apps-chip' || a === 'apps-collection') toast('Local app collection updated');
      if (a === 'app-present') startPresentation();
      if (a === 'app-graphics') { state.activePanel = 'elements'; state.elementCategory = 'graphics'; renderPanel(); }
      if (a === 'app-effects') { state.activePanel = 'effects'; renderPanel(); }
      if (a === 'app-textures') { state.activePanel = 'background'; renderPanel(); }
      if (a === 'more-app') handleMoreApp(d.kind);
      if (a === 'uploaded-image') addPhoto(state.project.uploads[+d.index].src);
      if (a === 'toggle-draw') toggleDrawing();
      if (a === 'draw-preset') setDrawingPreset(d.color, +d.width);
      if (a === 'erase-drawings') eraseDrawings();
      if (a === 'create-folder') {
        const name = prompt('Folder name', 'New folder');
        if (name) toast(`Folder “${name}” created locally`);
      }
      if (a === 'starred-folder') toast('Starred projects appear here after starring designs');
      if (a === 'open-project') openEditor(d.id);
      if (a === 'add-page') addPage();
      if (a === 'duplicate-page') duplicatePage();
      if (a === 'delete-page') deletePage();
      if (a === 'move-page-left') movePage(-1);
      if (a === 'move-page-right') movePage(1);
      if (a === 'custom-resize') customResizeFromPanel();
      if (a === 'select-layer') selectLayerByIndex(+d.index);
      if (a === 'close-subpanel') { state.panelOpen = false; syncEditorChrome(); }
      if (a === 'position-tab') { state.positionTab = d.kind; renderPanel(); }
      if (a === 'ratio-lock') toast('Aspect ratio locked locally');
      if (a === 'arrange-front') arrangeSelection('front');
      if (a === 'arrange-back') arrangeSelection('back');
      if (a === 'arrange-forward') arrangeSelection('forward');
      if (a === 'arrange-backward') arrangeSelection('backward');
      if (a === 'flip-horizontal') mutateSelection(o => o.set('flipX', !o.flipX));
      if (a === 'flip-vertical') mutateSelection(o => o.set('flipY', !o.flipY));
      if (a.startsWith('align-')) alignSelection(a.slice(6));
      if (a === 'duplicate-selection') duplicateSelection();
      if (a === 'delete-selection') deleteSelection();
      if (a === 'toggle-shadow') toggleShadowSelection();
      if (a === 'text-effect') applyTextEffect(d.kind);
      if (a === 'animation-tab') { state.animationTab = d.kind; renderPanel(); }
      if (a === 'appear-click') { state.appearOnClick = !state.appearOnClick; renderPanel(); }
      if (a === 'custom-animation') toast('Drag the selected object while watching its motion preview');
      if (a === 'animation-preset') applyAnimationPreset(d.kind);
      if (a === 'remove-bg') removeBackgroundApproximation();
      if (a === 'enhance-image') enhanceSelectedImage();
      if (a === 'smart-crop') smartCropSelectedImage();
      if (a === 'crop-ratio') cropSelectedImage(+d.ratio);
      if (a === 'crop-reset') resetCropSelectedImage();
      if (a === 'element-category') {
        state.elementCategory = d.cat || d.kind.toLowerCase();
        renderPanel();
      }
      if (a === 'element-back') {
        state.elementCategory = null;
        renderPanel();
      }
      if (a === 'insert-animation-sample') {
        addTextPreset('plain');
        setTimeout(animateSelection, 80);
      }
      if (a.startsWith('app-')) handleAppTile(a.slice(4));
    };
    const width = $('#drawWidth', panel);
    if (width) width.oninput = e => {
      $('#drawWidthVal').textContent = e.target.value;
      if (state.canvas && state.canvas.freeDrawingBrush) state.canvas.freeDrawingBrush.width = +e.target.value;
    };
    const color = $('#drawColor', panel);
    if (color) color.oninput = e => {
      if (state.canvas && state.canvas.freeDrawingBrush) state.canvas.freeDrawingBrush.color = e.target.value;
    };

    const active = () => state.canvas && state.canvas.getActiveObject();
    const commitTransform = () => {
      const obj = active();
      if (!obj) return;
      const x = parseFloat(($('#posX') || {}).value || obj.left);
      const y = parseFloat(($('#posY') || {}).value || obj.top);
      const angle = parseFloat(($('#posAngle') || {}).value || obj.angle || 0);
      const targetW = parseFloat(($('#posW') || {}).value || 0);
      const targetH = parseFloat(($('#posH') || {}).value || 0);
      if (targetW > 0 && obj.width) obj.scaleX = targetW / obj.width;
      if (targetH > 0 && obj.height) obj.scaleY = targetH / obj.height;
      obj.set({ left: x, top: y, angle });
      obj.setCoords();
      state.canvas.renderAll();
      captureHistory();
      updateSelectionToolbar();
    };
    ['posX', 'posY', 'posW', 'posH', 'posAngle'].forEach(id => {
      const input = $('#' + id, panel);
      if (input) input.onchange = commitTransform;
    });
    const customBg = $('#customBgColor', panel);
    if (customBg) customBg.oninput = e => setCanvasBackground([e.target.value], true);
    const opacity = $('#effectOpacity', panel);
    if (opacity) opacity.oninput = e => mutateSelection(o => o.set('opacity', clamp(+e.target.value / 100, 0, 1)));
    const sw = $('#effectStrokeWidth', panel);
    if (sw) sw.oninput = e => mutateSelection(o => o.set('strokeWidth', +e.target.value));
    const sc = $('#effectStrokeColor', panel);
    if (sc) sc.oninput = e => mutateSelection(o => { o.set('stroke', e.target.value); if (!o.strokeWidth) o.set('strokeWidth', 3); });
  }

  function addFontCombo(family) {
    const x = state.project.width / 2 - 280, y = state.project.height / 2 - 110;
    const group = new fabric.Group([
      fitText('A strong headline', x, y, 560, 62, '#111827', 800, 'center', { fontFamily: family }),
      fitText('Supporting copy with a calm readable rhythm and plenty of space.', x + 40, y + 105, 480, 24, '#5f6875', 450, 'center', { fontFamily: family, lineHeight: 1.4 })
    ], { left: x, top: y });
    addObject(group);
  }

  function addPageNumber() {
    const n = state.currentPage + 1;
    const obj = textbox(String(n), {
      left: state.project.width - 150,
      top: state.project.height - 100,
      width: 70,
      fontSize: 32,
      fontWeight: 700,
      fill: '#111111',
      textAlign: 'center'
    });
    addObject(obj);
  }

  function applyTextAppEffect(kind) {
    const cx = state.project.width / 2, cy = state.project.height / 2;
    const settings = {
      TypeStudio: { text: 'TYPE STUDIO', fontFamily: 'Archivo Black', fill: '#111111', fontSize: 90 },
      TypeCraft: { text: 'TypeCraft', fontFamily: 'Lobster', fill: '#7c3aed', fontSize: 96 },
      MotionText: { text: 'MOTION', fontFamily: 'Montserrat', fill: '#f59e0b', fontSize: 100, skewX: -10 },
      TypeExtrude: { text: 'EXTRUDE', fontFamily: 'Bebas Neue', fill: '#111111', fontSize: 120, stroke: '#8b5cf6', strokeWidth: 3 },
      TypeCutOut: { text: 'CUT OUT', fontFamily: 'Oswald', fill: '#f43f5e', fontSize: 100 }
    }[kind] || { text: kind, fontFamily: 'Inter', fill: '#111111', fontSize: 80 };
    addObject(textbox(settings.text, Object.assign({ left: cx - 300, top: cy - 70, width: 600, textAlign: 'center', fontWeight: 800 }, settings)));
  }

  function magicWrite() {
    const input = $('#magicTopic');
    const topic = (input && input.value.trim()) || 'your next big idea';
    const lines = [
      `Introducing ${topic}`,
      `A fresh way to experience ${topic}.`,
      'Designed with care. Built for the moments that matter.',
      'Join us and be part of what comes next.'
    ];
    const x = state.project.width / 2 - 310, y = state.project.height / 2 - 130;
    const group = new fabric.Group([
      fitText(lines[0], x, y, 620, 58, '#111827', 850, 'center'),
      fitText(lines.slice(1).join('\n'), x + 50, y + 100, 520, 24, '#5f6875', 500, 'center', { lineHeight: 1.45 })
    ], { left: x, top: y });
    addObject(group);
    toast('Copy added');
  }

  function selectLayerByIndex(index) {
    if (!state.canvas) return;
    const obj = state.canvas.getObjects()[index];
    if (!obj) return;
    state.canvas.setActiveObject(obj);
    state.canvas.renderAll();
    updateSelectionToolbar();
    if (state.activePanel === 'position') renderPanel();
  }

  function arrangeSelection(mode) {
    if (!state.canvas) return;
    selectedObjects().forEach(o => {
      if (mode === 'front') state.canvas.bringToFront(o);
      if (mode === 'back') state.canvas.sendToBack(o);
      if (mode === 'forward') state.canvas.bringForward(o);
      if (mode === 'backward') state.canvas.sendBackwards(o);
    });
    state.canvas.renderAll();
    captureHistory();
  }

  function alignSelection(mode) {
    if (!state.canvas || !state.project) return;
    selectedObjects().forEach(o => {
      const w = (o.width || 0) * (o.scaleX || 1);
      const h = (o.height || 0) * (o.scaleY || 1);
      if (mode === 'left') o.left = 0;
      if (mode === 'center') o.left = (state.project.width - w) / 2;
      if (mode === 'right') o.left = state.project.width - w;
      if (mode === 'top') o.top = 0;
      if (mode === 'middle') o.top = (state.project.height - h) / 2;
      if (mode === 'bottom') o.top = state.project.height - h;
      o.setCoords();
    });
    state.canvas.renderAll();
    captureHistory();
  }

  function toggleShadowSelection() {
    mutateSelection(o => o.set('shadow', o.shadow ? null : new fabric.Shadow({ color: 'rgba(15,23,42,.28)', blur: 18, offsetX: 0, offsetY: 8 })));
    if (state.activePanel === 'effects') renderPanel();
  }

  function openCanvasContextMenu(e) {
    e.preventDefault();
    closeContextMenu();
    const hasSelection = selectedObjects().length > 0;
    const menu = document.createElement('div');
    menu.className = 'menu';
    menu.id = 'canvasContextMenu';
    menu.style.position = 'fixed';
    menu.style.left = `${e.clientX}px`;
    menu.style.top = `${e.clientY}px`;
    menu.style.zIndex = 220;
    menu.innerHTML = hasSelection ? `
      <button class="menu-item" data-context="copy">${icon('copy')}Copy<span class="shortcut">Ctrl C</span></button>
      <button class="menu-item" data-context="duplicate">${icon('duplicate')}Duplicate<span class="shortcut">Ctrl D</span></button>
      <button class="menu-item" data-context="forward">${icon('forward')}Bring forward</button>
      <button class="menu-item" data-context="backward">${icon('backward')}Send backward</button>
      <div class="menu-separator"></div>
      <button class="menu-item danger" data-context="delete">${icon('trash')}Delete<span class="shortcut">Del</span></button>` : `
      <button class="menu-item" data-context="paste">${icon('paste')}Paste<span class="shortcut">Ctrl V</span></button>
      <button class="menu-item" data-context="add-text">${icon('text')}Add text</button>
      <button class="menu-item" data-context="add-page">${icon('plus')}Add page</button>`;
    document.body.appendChild(menu);
    menu.onclick = ev => {
      const item = ev.target.closest('[data-context]');
      if (!item) return;
      const a = item.dataset.context;
      if (a === 'copy') copySelection();
      if (a === 'duplicate') duplicateSelection();
      if (a === 'forward') selectedObjects().forEach(o => state.canvas.bringForward(o));
      if (a === 'backward') selectedObjects().forEach(o => state.canvas.sendBackwards(o));
      if (a === 'delete') deleteSelection();
      if (a === 'paste') pasteSelection();
      if (a === 'add-text') addTextPreset('plain');
      if (a === 'add-page') addPage();
      if (a === 'forward' || a === 'backward') { state.canvas.renderAll(); captureHistory(); }
      closeContextMenu();
    };
    setTimeout(() => document.addEventListener('click', closeContextMenu, { once: true }), 0);
  }
  function closeContextMenu() { const m = $('#canvasContextMenu'); if (m) m.remove(); }

  function selectedObjects() {
    if (!state.canvas) return [];
    const active = state.canvas.getActiveObjects ? state.canvas.getActiveObjects() : [];
    return active.length ? active : [];
  }

  function applyBrandColor(color) {
    const objs = selectedObjects();
    if (!objs.length) {
      setCanvasBackground([color], true);
      toast('Background color applied');
      return;
    }
    objs.forEach(o => {
      if (o.type === 'textbox' || o.type === 'text' || o.type === 'i-text') o.set('fill', color);
      else if (o.type === 'line') o.set('stroke', color);
      else if ('fill' in o) o.set('fill', color);
    });
    state.canvas.renderAll();
    captureHistory();
  }

  function applyPalette(palette) {
    if (!palette) return;
    setCanvasBackground(palette, false);
    const objs = state.canvas.getObjects();
    objs.slice(0, 7).forEach((o, i) => {
      const color = palette[(i + 1) % palette.length];
      if (o.type === 'textbox' || o.type === 'text' || o.type === 'i-text') o.set('fill', i === 0 ? '#ffffff' : color);
      else if ('fill' in o && o.fill && o.fill !== 'transparent') o.set('fill', color);
    });
    state.canvas.renderAll();
    captureHistory();
    toast('Palette applied');
  }

  function applyFont(font) {
    const objs = selectedObjects().filter(o => o.type === 'textbox' || o.type === 'text' || o.type === 'i-text');
    if (!objs.length) { toast('Select a text object first'); return; }
    objs.forEach(o => o.set('fontFamily', font));
    state.canvas.renderAll();
    captureHistory();
    updateSelectionToolbar();
  }

  function toggleDrawing() {
    if (!state.canvas) return;
    state.canvas.isDrawingMode = !state.canvas.isDrawingMode;
    if (state.canvas.isDrawingMode) {
      state.canvas.freeDrawingBrush = new fabric.PencilBrush(state.canvas);
      state.canvas.freeDrawingBrush.color = ($('#drawColor') || {}).value || '#8b3dff';
      state.canvas.freeDrawingBrush.width = +(($('#drawWidth') || {}).value || 8);
      toast('Drawing mode on');
    } else toast('Drawing mode off');
  }
  function setDrawingPreset(color, width) {
    if (!state.canvas) return;
    state.canvas.isDrawingMode = true;
    state.canvas.freeDrawingBrush = new fabric.PencilBrush(state.canvas);
    state.canvas.freeDrawingBrush.color = color;
    state.canvas.freeDrawingBrush.width = width;
    toast('Drawing tool ready');
  }
  function eraseDrawings() {
    if (!state.canvas) return;
    const paths = state.canvas.getObjects('path').filter(o => !o.isBackground);
    paths.forEach(o => state.canvas.remove(o));
    state.canvas.renderAll();
    captureHistory();
  }

  function handleAppTile(key) {
    if (key === 'chart') { state.activePanel = 'elements'; renderPanel(); toast('Charts are in Elements'); return; }
    if (key === 'table') addTable();
    if (key === 'pages') { state.activePanel = 'pages'; syncEditorChrome(); renderPanel(); return; }
    if (key === 'image') smartCropSelectedImage();
    if (key === 'magic') { state.activePanel = 'text'; syncEditorChrome(); renderPanel(); return; }
    if (key === 'settings') toast('Canvas helpers are enabled automatically');
  }

  function removeBackgroundApproximation() {
    const obj = state.canvas && state.canvas.getActiveObject();
    if (!obj || obj.type !== 'image') { toast('Select an image first'); return; }
    obj.filters.push(new fabric.Image.filters.BlendColor({ color: '#ffffff', mode: 'screen', alpha: .72 }));
    obj.applyFilters();
    state.canvas.renderAll();
    captureHistory();
    toast('Applied light background removal effect');
  }
  function enhanceSelectedImage() {
    const obj = state.canvas && state.canvas.getActiveObject();
    if (!obj || obj.type !== 'image') { toast('Select an image first'); return; }
    obj.filters.push(new fabric.Image.filters.Brightness({ brightness: .08 }));
    obj.filters.push(new fabric.Image.filters.Contrast({ contrast: .08 }));
    obj.applyFilters();
    state.canvas.renderAll();
    captureHistory();
    toast('Image enhanced');
  }
  function cropSelectedImage(ratio) {
    const obj = state.canvas && state.canvas.getActiveObject();
    if (!obj || obj.type !== 'image' || !ratio) return;
    const cropX = obj.cropX || 0;
    const cropY = obj.cropY || 0;
    const cw = obj.width;
    const ch = obj.height;
    const current = cw / ch;
    if (current > ratio) {
      const nextW = ch * ratio;
      obj.set({ cropX: cropX + (cw - nextW) / 2, cropY, width: nextW });
    } else {
      const nextH = cw / ratio;
      obj.set({ cropX, cropY: cropY + (ch - nextH) / 2, height: nextH });
    }
    obj.setCoords();
    state.canvas.renderAll();
    captureHistory();
    toast('Image cropped');
  }

  function resetCropSelectedImage() {
    const obj = state.canvas && state.canvas.getActiveObject();
    if (!obj || obj.type !== 'image') return;
    const el = obj.getElement ? obj.getElement() : obj._element;
    if (!el) return;
    obj.set({ cropX: 0, cropY: 0, width: el.naturalWidth || el.width, height: el.naturalHeight || el.height });
    obj.setCoords();
    state.canvas.renderAll();
    captureHistory();
    toast('Crop reset');
  }

  function smartCropSelectedImage() {
    const obj = state.canvas && state.canvas.getActiveObject();
    if (!obj || obj.type !== 'image') { toast('Select an image first'); return; }
    obj.set({ clipPath: new fabric.Circle({ radius: Math.min(obj.width, obj.height) / 2, originX: 'center', originY: 'center' }) });
    state.canvas.renderAll();
    captureHistory();
    toast('Image cropped to circle');
  }

  /* ---------- Selection toolbar ---------- */
  function updateSelectionAndPanel() {
    updateSelectionToolbar();
    if (state.activePanel === 'position' || state.activePanel === 'effects') renderPanel();
  }

  function updateSelectionToolbar() {
    const bar = $('#selectionToolbar');
    if (!bar || !state.canvas) return;
    const objs = selectedObjects();
    const objectBar = $('#objectToolbar');
    if (!objs.length) {
      bar.classList.remove('visible');
      bar.innerHTML = '';
      if (objectBar) { objectBar.classList.remove('visible'); objectBar.innerHTML = ''; }
      return;
    }
    const obj = objs[0];
    const isText = obj.type === 'textbox' || obj.type === 'text' || obj.type === 'i-text';
    const isImage = obj.type === 'image';
    const fill = typeof obj.fill === 'string' && /^#/.test(obj.fill) ? obj.fill : '#8b3dff';
    const stroke = typeof obj.stroke === 'string' && /^#/.test(obj.stroke) ? obj.stroke : '#111827';
    bar.innerHTML = `
      ${isText ? `<button class="tool-button font-picker-btn" id="tbFontButton" title="Font"><span style="font-family:'${esc(obj.fontFamily || 'Inter')}'">${esc(obj.fontFamily || 'Inter')}</span>${icon('chev')}</button>
      <div class="font-size-stepper" title="Font size"><button id="tbFontMinus" aria-label="Decrease font size">−</button><input id="tbFontSize" type="number" min="4" max="500" value="${Math.round(obj.fontSize || 34)}"><button id="tbFontPlus" aria-label="Increase font size">+</button></div>
      <label class="tb-text-color" title="Text color"><span>A</span><i style="background:${fill}"></i><input id="tbFill" type="color" value="${fill}"></label>
      <div class="segmented exact-text-format">
        <button id="tbBold" class="${String(obj.fontWeight) >= 700 ? 'active' : ''}" title="Bold"><strong>B</strong></button>
        <button id="tbItalic" class="${obj.fontStyle === 'italic' ? 'active' : ''}" title="Italics"><em>I</em></button>
        <button id="tbUnderline" class="${obj.underline ? 'active' : ''}" title="Underline"><u>U</u></button>
        <button id="tbStrike" class="${obj.linethrough ? 'active' : ''}" title="Strikethrough"><s>S</s></button>
      </div>
      <button class="tool-button text-glyph" id="tbUppercase" title="Uppercase">aA</button>
      <button class="tool-button text-glyph" id="tbTextAlign" title="Alignment">${obj.textAlign === 'left' ? '≡' : obj.textAlign === 'right' ? '≣' : obj.textAlign === 'justify' ? '☰' : '≡'}</button>
      <button class="tool-button" id="tbList" title="List">${icon('list')}</button>
      <button class="tool-button" id="tbAdvanced" title="Advanced settings">${icon('sliders')}</button>` : `${!isImage ? `<label class="tb-text-color shape-fill" title="Fill color"><span style="background:${fill}"></span><input id="tbFill" type="color" value="${fill}"></label>` : ''}
      <button class="tool-button" title="Stroke color"><input id="tbStroke" type="color" value="${stroke}"></button>`}
      <div class="toolbar-divider"></div>
      <button class="tool-button" id="tbOpacity" title="Transparency">${icon('opacity')}</button>
      <button class="tool-button" id="tbEffects" title="Effects"><span>Effects</span></button>
      <button class="tool-button" id="tbAnimate" title="Animate"><span>Animate</span></button>
      <button class="tool-button" id="tbPosition" title="Position"><span>Position</span></button>
`;
    if (objectBar) {
      objectBar.innerHTML = `
        <button class="tool-button ask-ai" id="tbAsk" title="Ask Creative"><span>Ask Creative</span></button>
        <button class="tool-button" id="tbLink" title="Link">${icon('link')}</button>
        <button class="tool-button" id="tbComment" title="Comment">${icon('comment')}</button>
        <button class="tool-button" id="tbRotate" title="Rotate">${icon('refresh')}</button>
        <button class="tool-button" id="tbDuplicate" title="Duplicate">${icon('duplicate')}</button>
        ${obj.type === 'group' ? `<button class="tool-button" id="tbUngroup" title="Ungroup">${icon('templates')}</button>` : (objs.length > 1 ? `<button class="tool-button" id="tbGroup" title="Group">${icon('templates')}</button>` : '')}
        <button class="tool-button" id="tbLock" title="Lock">${icon(obj.lockMovementX ? 'unlock' : 'lock')}</button>
        <button class="tool-button" id="tbMore" title="More">${icon('more')}</button>
        <button class="tool-button" id="tbDelete" title="Delete">${icon('trash')}</button>`;
      objectBar.classList.add('visible');
      positionObjectToolbar(obj, objectBar);
    }
    bar.classList.add('visible');
    bindSelectionToolbar(bar, obj, isText);
    if (objectBar) bindSelectionToolbar(objectBar, obj, isText);
  }

  function positionObjectToolbar(obj, objectBar) {
    const stage = $('#canvasStage'), workspace = $('#workspace');
    if (!stage || !workspace || !obj) return;
    const scale = clamp((state.fit || 1) * state.zoom, .03, 4);
    const sr = stage.getBoundingClientRect(), wr = workspace.getBoundingClientRect();
    const center = obj.getCenterPoint ? obj.getCenterPoint() : { x: obj.left || 0, y: obj.top || 0 };
    const x = sr.left - wr.left + center.x * scale;
    const objectTop = (obj.top || 0) * scale;
    const y = sr.top - wr.top + objectTop - 44;
    objectBar.style.left = `${clamp(x, 145, Math.max(145, wr.width - 145))}px`;
    objectBar.style.top = `${clamp(y, 58, Math.max(58, wr.height - 90))}px`;
  }

  function mutateSelection(fn) {
    const objs = selectedObjects();
    if (!objs.length) return;
    objs.forEach(fn);
    state.canvas.renderAll();
    captureHistory();
    updateSelectionToolbar();
  }

  function openColorPicker(anchor, obj, mode) {
    $('.color-picker-popover')?.remove();
    const r = anchor.getBoundingClientRect();
    const pop = document.createElement('div');
    pop.className = 'color-picker-popover';
    const docColors = [...new Set((state.canvas?.getObjects() || []).flatMap(o => [o.fill, o.stroke]).filter(c => typeof c === 'string' && c.startsWith('#')))].slice(0, 8);
    const defaults = ['#111111','#ffffff','#7630d7','#00c4cc','#f43f5e','#f59e0b','#22c55e','#2563eb','#f8fafc','#64748b','#fbbf24','#ec4899'];
    pop.innerHTML = `<div class="color-pop-head"><strong>${mode === 'stroke' ? 'Stroke color' : 'Text color'}</strong><button>${icon('close')}</button></div>
      <label class="custom-color-row"><span>Custom</span><input type="color" value="${typeof obj.fill === 'string' && obj.fill.startsWith('#') ? obj.fill : '#111111'}"></label>
      ${docColors.length ? `<div class="font-section">Document colors</div><div class="color-swatch-pop-grid">${docColors.map(c => `<button style="background:${c}" data-color="${c}"></button>`).join('')}</div>` : ''}
      <div class="font-section">Default colors</div><div class="color-swatch-pop-grid">${defaults.map(c => `<button style="background:${c}" data-color="${c}"></button>`).join('')}</div>`;
    document.body.appendChild(pop);
    pop.style.left = `${clamp(r.left - 120, 8, innerWidth - 290)}px`;
    pop.style.top = `${r.bottom + 8}px`;
    pop.querySelector('.color-pop-head button').onclick = () => pop.remove();
    pop.querySelector('input').oninput = e => apply(e.target.value);
    pop.querySelectorAll('[data-color]').forEach(btn => btn.onclick = () => { apply(btn.dataset.color); pop.remove(); });
    function apply(color) {
      mutateSelection(o => {
        if (mode === 'stroke' || o.type === 'line') o.set('stroke', color);
        else o.set('fill', color);
      });
    }
  }

  function openFontPicker(anchor, obj) {
    $('.font-picker-popover')?.remove();
    const pop = document.createElement('div');
    pop.className = 'font-picker-popover';
    pop.innerHTML = `<div class="font-picker-search">${icon('search')}<input placeholder="Search fonts" aria-label="Search fonts"></div>
      <div class="font-section">Document fonts</div>
      ${[...new Set([obj.fontFamily || 'Inter', 'Inter'])].map(f => fontRow(f, true)).join('')}
      <div class="font-section">Popular fonts</div>
      ${fonts.map(f => fontRow(f)).join('')}`;
    anchor.parentElement.appendChild(pop);
    const input = pop.querySelector('input');
    input.oninput = () => {
      const q = input.value.trim().toLowerCase();
      pop.querySelectorAll('.font-row').forEach(row => row.style.display = !q || row.textContent.toLowerCase().includes(q) ? '' : 'none');
    };
    pop.querySelectorAll('.font-row').forEach(row => row.onclick = () => {
      mutateSelection(o => o.set('fontFamily', row.dataset.font));
      pop.remove();
    });
    setTimeout(() => document.addEventListener('click', function close(ev) {
      if (!pop.contains(ev.target) && ev.target !== anchor) { pop.remove(); document.removeEventListener('click', close); }
    }), 0);
    input.focus();
  }
  function fontRow(f, documentFont) {
    return `<button class="font-row" data-font="${esc(f)}"><span style="font-family:'${esc(f)}'">${esc(f)}</span><small>${documentFont ? 'Document' : 'Font'}</small></button>`;
  }
  function cycleTextAlignment() {
    const order = ['left', 'center', 'right', 'justify'];
    mutateSelection(o => o.set('textAlign', order[(order.indexOf(o.textAlign || 'center') + 1) % order.length]));
  }
  function toggleUppercaseSelection() {
    mutateSelection(o => {
      if (typeof o.text !== 'string') return;
      if (!o.originalText) o.originalText = o.text;
      o.uppercaseEnabled = !o.uppercaseEnabled;
      o.set('text', o.uppercaseEnabled ? o.originalText.toUpperCase() : o.originalText);
    });
  }
  function toggleListSelection() {
    mutateSelection(o => {
      if (typeof o.text !== 'string') return;
      const lines = o.text.split('\n');
      const listed = lines.every(line => !line.trim() || line.startsWith('• '));
      o.set('text', lines.map(line => listed ? line.replace(/^• /, '') : (line.trim() ? `• ${line}` : line)).join('\n'));
    });
  }
  function openAdvancedTextModal(obj) {
    showModal('Advanced text settings', `
      <div class="tool-row"><label>Line spacing</label><input id="advLineHeight" type="number" min="0.7" max="2.5" step="0.05" value="${obj.lineHeight || 1.16}"></div>
      <div class="tool-row"><label>Letter spacing</label><input id="advCharSpacing" type="number" min="-100" max="800" step="10" value="${obj.charSpacing || 0}"></div>
      <div class="panel-note">Letter spacing uses Fabric units; 0 is normal, positive values spread letters apart.</div>`, `<button class="btn secondary" data-close-modal>Cancel</button><button class="btn primary" id="applyAdvancedText">Apply</button>`);
    $('#applyAdvancedText').onclick = () => {
      const lh = clamp(parseFloat($('#advLineHeight').value || 1.16), .7, 2.5);
      const cs = clamp(parseFloat($('#advCharSpacing').value || 0), -100, 800);
      mutateSelection(o => o.set({ lineHeight: lh, charSpacing: cs }));
      closeModal();
    };
  }
  function animateSelection() {
    const objs = selectedObjects();
    if (!objs.length || !state.canvas) return;
    objs.forEach((obj, index) => {
      const finalOpacity = obj.opacity == null ? 1 : obj.opacity;
      const finalLeft = obj.left;
      obj.set({ opacity: 0, left: finalLeft - 36 });
      fabric.util.animate({
        startValue: 0, endValue: 1, duration: 420 + index * 80,
        onChange: v => { obj.set({ opacity: finalOpacity * v, left: finalLeft - 36 * (1 - v) }); obj.setCoords(); state.canvas.renderAll(); },
        onComplete: () => { obj.set({ opacity: finalOpacity, left: finalLeft }); obj.setCoords(); state.canvas.renderAll(); captureHistory(); }
      });
    });
    toast('Fade and rise animation previewed');
  }
  function linkSelection() {
    const url = prompt('Link URL');
    if (!url) return;
    mutateSelection(o => o.set('link', url));
    toast('Link stored on selection');
  }
  function commentSelection() {
    const text = prompt('Add a local comment');
    if (!text) return;
    state.project.comments = state.project.comments || [];
    state.project.comments.push({ id: uid(), text, page: state.currentPage, created: Date.now() });
    scheduleSave();
    toast('Comment saved locally');
  }

  function openToolbarMoreMenu(anchor) {
    closeMenus();
    const r = anchor.getBoundingClientRect();
    const menu = document.createElement('div');
    menu.className = 'menu toolbar-more-menu';
    menu.innerHTML = `
      <button class="menu-item" data-more="duplicate">${icon('duplicate')}Duplicate</button>
      <div class="menu-separator"></div>
      <button class="menu-item" data-more="front">${icon('layers')}Bring to front</button>
      <button class="menu-item" data-more="forward">${icon('layers')}Bring forward</button>
      <button class="menu-item" data-more="backward">${icon('layers')}Send backward</button>
      <button class="menu-item" data-more="back">${icon('layers')}Send to back</button>
      <div class="menu-separator"></div>
      <button class="menu-item" data-more="center">${icon('align')}Center horizontally</button>
      <button class="menu-item" data-more="middle">${icon('align')}Center vertically</button>
      <div class="menu-separator"></div>
      <button class="menu-item danger" data-more="delete">${icon('trash')}Delete</button>`;
    document.body.appendChild(menu);
    menu.style.left = `${Math.min(r.left, innerWidth - 250)}px`;
    menu.style.top = `${r.bottom + 8}px`;
    menu.onclick = e => {
      const btn = e.target.closest('[data-more]');
      if (!btn) return;
      const a = btn.dataset.more;
      closeMenus();
      if (a === 'duplicate') duplicateSelection();
      else if (a === 'delete') deleteSelection();
      else if (['front','forward','backward','back'].includes(a)) arrangeSelection(a);
      else alignSelection(a);
    };
  }

  function bindSelectionToolbar(bar, obj, isText) {
    const on = (sel, event, fn) => { const x = $(sel, bar); if (x) x[event] = fn; };
    if (isText) {
      on('#tbFontButton', 'onclick', e => openFontPicker(e.currentTarget, obj));
      on('#tbFontSize', 'onchange', e => mutateSelection(o => o.set('fontSize', clamp(+e.target.value || 34, 4, 500))));
      on('#tbFontMinus', 'onclick', () => mutateSelection(o => o.set('fontSize', clamp((o.fontSize || 34) - 1, 4, 500))));
      on('#tbFontPlus', 'onclick', () => mutateSelection(o => o.set('fontSize', clamp((o.fontSize || 34) + 1, 4, 500))));
      on('#tbBold', 'onclick', () => mutateSelection(o => o.set('fontWeight', String(o.fontWeight) >= 700 ? 400 : 800)));
      on('#tbItalic', 'onclick', () => mutateSelection(o => o.set('fontStyle', o.fontStyle === 'italic' ? 'normal' : 'italic')));
      on('#tbUnderline', 'onclick', () => mutateSelection(o => o.set('underline', !o.underline)));
      on('#tbStrike', 'onclick', () => mutateSelection(o => o.set('linethrough', !o.linethrough)));
      on('#tbUppercase', 'onclick', toggleUppercaseSelection);
      on('#tbTextAlign', 'onclick', cycleTextAlignment);
      on('#tbList', 'onclick', toggleListSelection);
      on('#tbAdvanced', 'onclick', () => openAdvancedTextModal(obj));
    }
    on('#tbFill', 'onclick', e => { e.preventDefault(); openColorPicker(e.currentTarget.parentElement || e.currentTarget, obj, 'fill'); });
    on('#tbStroke', 'onclick', e => { e.preventDefault(); openColorPicker(e.currentTarget, obj, 'stroke'); });
    on('#tbOpacity', 'onclick', () => {
      const current = obj.opacity == null ? 1 : obj.opacity;
      const next = current > .35 ? Math.max(.2, current - .25) : 1;
      mutateSelection(o => o.set('opacity', next));
    });
    on('#tbEffects', 'onclick', () => { state.activePanel = 'effects'; state.panelOpen = true; renderPanel(); });
    on('#tbPosition', 'onclick', () => { state.activePanel = 'position'; state.panelOpen = true; renderPanel(); });
    on('#tbAlign', 'onclick', () => { state.activePanel = 'position'; state.panelOpen = true; renderPanel(); });
    on('#tbAnimate', 'onclick', () => { state.activePanel = 'animate'; state.panelOpen = true; syncEditorChrome(); renderPanel(); });
    on('#tbAsk', 'onclick', () => { state.activePanel = 'text'; state.panelOpen = true; renderPanel(); toast('Use Magic Write for local copy suggestions'); });
    on('#tbLink', 'onclick', linkSelection);
    on('#tbComment', 'onclick', commentSelection);
    on('#tbMore', 'onclick', e => openToolbarMoreMenu(e.currentTarget));
    on('#tbBackward', 'onclick', () => { selectedObjects().forEach(o => state.canvas.sendBackwards(o)); state.canvas.renderAll(); captureHistory(); });
    on('#tbForward', 'onclick', () => { selectedObjects().forEach(o => state.canvas.bringForward(o)); state.canvas.renderAll(); captureHistory(); });
    on('#tbRotate', 'onclick', () => rotateSelection(15));
    on('#tbDuplicate', 'onclick', duplicateSelection);
    on('#tbGroup', 'onclick', groupSelection);
    on('#tbUngroup', 'onclick', ungroupSelection);
    on('#tbDelete', 'onclick', deleteSelection);
    on('#tbLock', 'onclick', () => mutateSelection(o => {
      const locked = !o.lockMovementX;
      o.set({ lockMovementX: locked, lockMovementY: locked, lockScalingX: locked, lockScalingY: locked, lockRotation: locked, selectable: true });
    }));
  }

  function groupSelection() {
    if (!state.canvas) return;
    const active = state.canvas.getActiveObject();
    if (!active || active.type !== 'activeSelection') return;
    active.toGroup();
    state.canvas.renderAll();
    captureHistory();
    updateSelectionToolbar();
    toast('Grouped');
  }

  function ungroupSelection() {
    if (!state.canvas) return;
    const active = state.canvas.getActiveObject();
    if (!active || active.type !== 'group') return;
    active.toActiveSelection();
    state.canvas.renderAll();
    captureHistory();
    updateSelectionToolbar();
    toast('Ungrouped');
  }

  function rotateSelection(delta) {
    mutateSelection(o => o.set('angle', ((o.angle || 0) + delta) % 360));
  }

  function duplicateSelection() {
    const objs = selectedObjects();
    if (!objs.length) return;
    objs.forEach(obj => obj.clone(clone => {
      clone.set({ left: (obj.left || 0) + 30, top: (obj.top || 0) + 30, evented: true });
      state.canvas.add(clone);
      state.canvas.setActiveObject(clone);
    }, ['id', 'name', 'locked', 'selectable', 'isBackground']));
    state.canvas.renderAll();
    captureHistory();
  }

  function deleteSelection() {
    const objs = selectedObjects();
    if (!objs.length) return;
    objs.forEach(o => state.canvas.remove(o));
    state.canvas.discardActiveObject();
    state.canvas.renderAll();
    captureHistory();
    updateSelectionToolbar();
  }

  function copySelection() {
    const obj = state.canvas && state.canvas.getActiveObject();
    if (!obj) return;
    obj.clone(clone => { state.clipboard = clone; }, ['id', 'name', 'locked', 'selectable', 'isBackground']);
  }
  function pasteSelection() {
    if (!state.clipboard || !state.canvas) return;
    state.clipboard.clone(clone => {
      clone.set({ left: (clone.left || 0) + 35, top: (clone.top || 0) + 35, evented: true });
      state.canvas.discardActiveObject();
      state.canvas.add(clone);
      state.canvas.setActiveObject(clone);
      state.canvas.renderAll();
      captureHistory();
    }, ['id', 'name', 'locked', 'selectable', 'isBackground']);
  }

  /* ---------- History and pages ---------- */
  function undo() {
    if (state.undoStack.length < 2) return;
    const current = state.undoStack.pop();
    state.redoStack.push(current);
    restoreCanvas(state.undoStack[state.undoStack.length - 1], () => { scheduleSave(); scheduleThumbUpdate(); syncHistoryButtons(); });
    syncHistoryButtons();
    toast('Undo');
  }
  function redo() {
    if (!state.redoStack.length) return;
    const next = state.redoStack.pop();
    state.undoStack.push(next);
    restoreCanvas(next, () => { scheduleSave(); scheduleThumbUpdate(); syncHistoryButtons(); });
    syncHistoryButtons();
    toast('Redo');
  }

  function currentThumb() {
    try {
      const mult = Math.min(180 / state.project.width, 120 / state.project.height);
      return state.canvas.toDataURL({ format: 'png', multiplier: Math.max(.03, mult) });
    } catch (e) { return ''; }
  }

  function updatePageThumbs() {
    const wrap = $('#pageThumbs');
    if (!wrap || !state.project) return;
    if (state.canvas) state.project.pages[state.currentPage].thumb = currentThumb();
    const count = $('#zoomPageCount');
    if (count) count.textContent = `${state.currentPage + 1} / ${state.project.pages.length}`;
    wrap.innerHTML = state.project.pages.map((p, i) => `
      <button class="page-thumb ${i === state.currentPage ? 'active' : ''}" data-page-index="${i}" title="Page ${i + 1}">
        ${p.thumb ? `<img src="${p.thumb}" style="width:100%;height:100%;object-fit:cover" alt="">` : `<span style="display:flex;width:100%;height:100%;align-items:center;justify-content:center;color:#98a2b3;font-size:11px">Page ${i + 1}</span>`}
        <span class="page-number">${i + 1}</span>
      </button>`).join('');
    wrap.onclick = e => {
      const btn = e.target.closest('[data-page-index]');
      if (btn) switchPage(+btn.dataset.pageIndex);
    };
  }

  function switchPage(index) {
    if (!state.project || index === state.currentPage || index < 0 || index >= state.project.pages.length) return;
    saveCurrentPageJson();
    state.project.pages[state.currentPage].thumb = currentThumb();
    state.currentPage = index;
    state.undoStack = [];
    state.redoStack = [];
    restoreCanvas(state.project.pages[index].json, () => {
      captureHistory();
      updatePageThumbs();
    });
  }

  function addPage() {
    if (!state.project) return;
    saveCurrentPageJson();
    state.project.pages[state.currentPage].thumb = currentThumb();
    state.project.pages.push({ id: uid(), json: null, thumb: '' });
    state.currentPage = state.project.pages.length - 1;
    clearCanvas();
    state.canvas.backgroundColor = '#ffffff';
    state.undoStack = [];
    state.redoStack = [];
    captureHistory();
    updatePageThumbs();
    scheduleSave();
  }

  function duplicatePage() {
    if (!state.project) return;
    saveCurrentPageJson();
    const copy = JSON.parse(JSON.stringify(state.project.pages[state.currentPage]));
    copy.id = uid();
    copy.thumb = currentThumb();
    state.project.pages.splice(state.currentPage + 1, 0, copy);
    switchPage(state.currentPage + 1);
    toast('Page duplicated');
  }

  function movePage(delta) {
    const pages = state.project.pages;
    const from = state.currentPageIndex;
    const to = from + delta;
    if (to < 0 || to >= pages.length) return;
    saveCurrentPageJson();
    [pages[from], pages[to]] = [pages[to], pages[from]];
    state.currentPageIndex = to;
    restoreCanvas(pages[to].json, () => {
      fitCanvasToViewport();
      updatePageThumbs();
      scheduleSave();
      if (state.activePanel === 'pages') renderPanel();
    });
    toast('Page moved');
  }

  function deletePage() {
    if (!state.project) return;
    if (state.project.pages.length <= 1) { toast('A design needs at least one page'); return; }
    if (!confirm('Delete this page?')) return;
    state.project.pages.splice(state.currentPage, 1);
    state.currentPage = Math.max(0, state.currentPage - 1);
    state.undoStack = [];
    restoreCanvas(state.project.pages[state.currentPage].json, () => {
      captureHistory();
      updatePageThumbs();
      scheduleSave();
    });
  }

  function customResizeFromPanel() {
    const w = clamp(parseInt(($('#pageW') || {}).value || state.project.width, 10), 100, 5000);
    const h = clamp(parseInt(($('#pageH') || {}).value || state.project.height, 10), 100, 5000);
    const oldW = state.project.width, oldH = state.project.height;
    state.project.width = w;
    state.project.height = h;
    const scale = Math.min(w / oldW, h / oldH);
    state.suppressHistory = true;
    state.canvas.setWidth(w);
    state.canvas.setHeight(h);
    state.canvas.getObjects().forEach(o => {
      o.left *= scale; o.top *= scale; o.scaleX *= scale; o.scaleY *= scale; o.setCoords();
    });
    if (state.canvas.backgroundImage) {
      state.canvas.backgroundImage.width = w;
      state.canvas.backgroundImage.height = h;
    }
    state.suppressHistory = false;
    state.canvas.renderAll();
    fitCanvasToViewport();
    captureHistory();
    toast('Custom size applied');
  }

  /* ---------- Import, export, share ---------- */
  $('#imageUploadInput').addEventListener('change', e => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !state.project) return;
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        state.project.uploads = state.project.uploads || [];
        state.project.uploads.unshift({ id: uid(), name: file.name, src: reader.result });
        scheduleSave();
        if (state.activePanel === 'uploads') renderPanel();
        addPhoto(reader.result);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  });

  function download(filename, href) {
    const a = document.createElement('a');
    a.href = href;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function safeName() {
    return (state.project.title || 'sheshat-design').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'sheshat-design';
  }

  function exportImage(format) {
    if (!state.canvas) return;
    state.canvas.discardActiveObject();
    state.canvas.renderAll();
    const data = state.canvas.toDataURL({ format, quality: format === 'jpeg' ? .92 : 1, multiplier: 2 });
    download(`${safeName()}.${format === 'jpeg' ? 'jpg' : 'png'}`, data);
    toast(format === 'jpeg' ? 'JPG downloaded' : 'PNG downloaded');
  }

  function exportSvg() {
    if (!state.canvas) return;
    const svg = state.canvas.toSVG();
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    download(`${safeName()}.svg`, url);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    toast('SVG downloaded');
  }

  function exportProjectFile() {
    saveProject(true);
    const blob = new Blob([JSON.stringify(state.project, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    download(`${safeName()}.sheshat`, url);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    toast('Project file downloaded');
  }

  function exportPdfViaPrint() {
    if (!state.project) return;
    saveProject(true);
    const images = [];
    const currentJson = serializeCanvas();
    state.project.pages[state.currentPage].json = currentJson;
    const renderPage = index => {
      if (index >= state.project.pages.length) {
        const win = window.open('', '_blank');
        if (!win) { toast('Allow pop-ups to export PDF'); return; }
        win.document.write(`<html><head><title>${esc(state.project.title)}</title><style>@page{margin:0}body{margin:0}img{width:100vw;height:100vh;display:block;page-break-after:always;object-fit:contain}</style></head><body>${images.map(src => `<img src="${src}">`).join('')}<script>window.onload=()=>setTimeout(()=>print(),200)<\/script></body></html>`);
        win.document.close();
        return;
      }
      const json = state.project.pages[index].json;
      const temp = document.createElement('canvas');
      const fc = new fabric.Canvas(temp, { width: state.project.width, height: state.project.height });
      if (json) {
        fc.loadFromJSON(json, () => {
          fc.renderAll();
          images.push(fc.toDataURL({ format: 'png', multiplier: 1 }));
          fc.dispose();
          renderPage(index + 1);
        });
      } else {
        images.push(fc.toDataURL({ format: 'png', multiplier: 1 }));
        fc.dispose();
        renderPage(index + 1);
      }
    };
    renderPage(0);
    toast('Preparing print-friendly PDF');
  }

  function openShareModal() {
    saveProject(true);
    const localUrl = location.href.split('#')[0] + '#project/' + state.project.id;
    showModal('Share design', `
      <div class="share-access-label">People with access</div>
      <div class="share-people-search">${icon('search')}<input placeholder="Add people" aria-label="Add people"></div>
      <div class="share-owner-row"><span class="avatar">S</span><button class="share-add-person" aria-label="Add person">${icon('plus')}</button></div>
      <div class="share-access-level"><span>${icon('lock')} Only you can access</span>${icon('chev')}</div>
      <button class="share-copy-primary" id="copyShareLink">${icon('link')} Copy link</button>
      <button class="personalize-link" id="personalizeLink">♛ Personalize your link</button>
      <div class="share-action-grid">
        ${shareAction('download','Download','download')}
        ${shareAction('present','Present','present')}
        ${shareAction('public','Public view link','link')}
        ${shareAction('record','Present and record','video')}
        ${shareAction('website','Website','templates')}
        ${shareAction('powerpoint','Microsoft PowerPoint','present')}
        ${shareAction('drive','Google Drive','uploads')}
        ${shareAction('all','See all','more')}
      </div>
      <div class="panel-note share-local-note">Creative suite is local-first. Links open on this machine/browser; export project files to move or share editable designs.</div>`, '');
    $('#modalBackdrop').classList.add('share-backdrop');
    $('#copyShareLink').onclick = () => {
      navigator.clipboard && navigator.clipboard.writeText(localUrl);
      toast('Link copied');
    };
    $('#personalizeLink').onclick = () => toast('Local links already use the project URL');
    $$('#modalBackdrop [data-share-action]').forEach(btn => btn.onclick = () => {
      const a = btn.dataset.shareAction;
      if (a === 'download') exportImage('png');
      if (a === 'present' || a === 'record') { closeModal(); startPresentation(); if (a === 'record') toast('Presentation started; use your system screen recorder for local recording'); }
      if (a === 'public') { navigator.clipboard && navigator.clipboard.writeText(localUrl); toast('Public-view style local link copied'); }
      if (a === 'website') exportSvg();
      if (a === 'powerpoint') exportPdfViaPrint();
      if (a === 'drive') exportProjectFile();
      if (a === 'all') toast('All local export choices are shown in this panel');
    });
  }
  function shareAction(action,label,ic) {
    return `<button class="share-action" data-share-action="${action}"><span class="share-action-icon sa-${action}">${icon(ic)}</span><span>${label}</span></button>`;
  }

  /* ---------- Presentation ---------- */
  function startPresentation() {
    if (!state.project) return;
    saveProject(true);
    state.presentationPage = state.currentPage;
    const overlay = document.createElement('div');
    overlay.className = 'present-mode';
    overlay.id = 'presentMode';
    overlay.innerHTML = `<img id="presentImage" alt="Presentation page" style="max-width:92vw;max-height:82vh;background:white">
      <div class="present-controls"><button data-present="prev">${icon('back')}</button><span id="presentCount">1 / 1</span><button data-present="next" style="transform:rotate(180deg)">${icon('back')}</button><button data-present="close">${icon('close')}</button></div>`;
    document.body.appendChild(overlay);
    overlay.onclick = e => {
      const b = e.target.closest('[data-present]');
      if (!b) return;
      if (b.dataset.present === 'close') overlay.remove();
      if (b.dataset.present === 'prev') showPresentationPage(state.presentationPage - 1);
      if (b.dataset.present === 'next') showPresentationPage(state.presentationPage + 1);
    };
    document.addEventListener('keydown', presentationKeys);
    showPresentationPage(state.presentationPage);
  }

  function presentationKeys(e) {
    const overlay = $('#presentMode');
    if (!overlay) return;
    if (e.key === 'Escape') { overlay.remove(); document.removeEventListener('keydown', presentationKeys); }
    if (e.key === 'ArrowRight') showPresentationPage(state.presentationPage + 1);
    if (e.key === 'ArrowLeft') showPresentationPage(state.presentationPage - 1);
  }

  function showPresentationPage(index) {
    if (!state.project) return;
    state.presentationPage = clamp(index, 0, state.project.pages.length - 1);
    const page = state.project.pages[state.presentationPage];
    const img = $('#presentImage');
    const count = $('#presentCount');
    if (!img || !count) return;
    count.textContent = `${state.presentationPage + 1} / ${state.project.pages.length}`;
    if (state.presentationPage === state.currentPage) {
      img.src = state.canvas.toDataURL({ format: 'png', multiplier: 1 });
    } else if (page.thumb) {
      img.src = page.thumb;
    } else if (page.json) {
      const temp = document.createElement('canvas');
      const fc = new fabric.Canvas(temp, { width: state.project.width, height: state.project.height });
      fc.loadFromJSON(page.json, () => {
        fc.renderAll();
        img.src = fc.toDataURL({ format: 'png', multiplier: 1 });
        fc.dispose();
      });
    } else {
      img.src = '';
    }
  }

  /* ---------- Keyboard shortcuts ---------- */
  document.addEventListener('keydown', e => {
    if (state.screen === 'home' && e.key === '/' && !e.target.matches('input,textarea,select')) {
      e.preventDefault();
      const input = $('#homeSearch');
      if (input) input.focus();
      return;
    }
    if (state.screen === 'home' && e.ctrlKey && e.altKey && e.shiftKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      e.preventDefault();
      const target = e.key === 'ArrowRight' ? $('#templatesSection') : $('.home-content');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (state.screen !== 'editor' || !state.canvas) return;
    const editing = e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName);
    const active = state.canvas.getActiveObject();
    const editingText = active && active.isEditing;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); saveProject(true); toast('Saved'); return; }
    if (editing || editingText) return;
    if ((e.ctrlKey || e.metaKey) && ['=', '+'].includes(e.key)) { e.preventDefault(); state.zoom = clamp(state.zoom * 1.15, .1, 8); applyZoom(); return; }
    if ((e.ctrlKey || e.metaKey) && e.key === '-') { e.preventDefault(); state.zoom = clamp(state.zoom / 1.15, .1, 8); applyZoom(); return; }
    if ((e.ctrlKey || e.metaKey) && e.key === '0') { e.preventDefault(); state.zoom = 1; fitCanvasToViewport(); return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
      e.preventDefault();
      const objects = state.canvas.getObjects().filter(o => o.evented !== false && o.selectable !== false);
      if (objects.length) {
        state.canvas.setActiveObject(new fabric.ActiveSelection(objects, { canvas: state.canvas }));
        state.canvas.renderAll();
        updateSelectionToolbar();
      }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'g') { e.preventDefault(); e.shiftKey ? ungroupSelection() : groupSelection(); return; }
    if (!e.ctrlKey && !e.metaKey && !e.altKey) {
      const key = e.key.toLowerCase();
      if (key === 't') { addTextPreset('plain'); return; }
      if (key === 'r') { addShape('rect'); return; }
      if (key === 'c') { addShape('circle'); return; }
      if (key === 'l') { addShape('line'); return; }
    }
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
    else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) { e.preventDefault(); redo(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') copySelection();
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') pasteSelection();
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicateSelection(); }
    else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); deleteSelection(); }
    else if (e.key.startsWith('Arrow')) {
      const objs = selectedObjects();
      if (objs.length) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        objs.forEach(o => {
          if (e.key === 'ArrowLeft') o.left -= step;
          if (e.key === 'ArrowRight') o.left += step;
          if (e.key === 'ArrowUp') o.top -= step;
          if (e.key === 'ArrowDown') o.top += step;
          o.setCoords();
        });
        state.canvas.renderAll();
        captureHistory();
      }
    }
  });

  /* ---------- Boot ---------- */
  function boot() {
    loadStoredProjects();
    const match = location.hash.match(/#project\/([^/]+)/);
    if (match && state.projects.some(p => p.id === match[1])) openEditor(match[1]);
    else renderHome();
  }

  window.addEventListener('hashchange', boot);
  boot();
})();
