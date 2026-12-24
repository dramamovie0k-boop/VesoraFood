export const headerParts = [
  ['header', 'মূল হেডার'], ['topbar', 'টপবার'], ['assurance', 'মানের বার্তা'], ['delivery', 'ডেলিভারি বার্তা'], ['offer', 'অফার ব্যাজ'], ['message', 'টপবারের মেসেজ'],
  ['menu', 'হ্যামবার্গার মেনু'], ['logo', 'লোগো'], ['brand', 'সাইটের নাম'], ['tagline', 'ট্যাগলাইন'], ['search', 'সার্চ বক্স'], ['searchInput', 'সার্চের ইনপুট'], ['searchButton', 'সার্চ বাটন'],
  ['searchClose', 'সার্চ বন্ধের বাটন'], ['wishlist', 'উইশলিস্ট'], ['account', 'অ্যাকাউন্ট'], ['cart', 'কার্ট'], ['badge', 'কার্ট ব্যাজ'], ['wishlistBadge', 'উইশলিস্ট ব্যাজ'], ['dropdown', 'মেনু / অ্যাকাউন্ট প্যানেল'],
] as const;
export type HeaderPart = typeof headerParts[number][0];
export type HeaderDevice = 'desktop' | 'mobile';
export type HeaderPartSettings = { visible?: boolean; textLogo?: boolean; shadow?: 'none' | 'soft' | 'medium' | 'strong'; shadowColor?: string; hoverColor?: string; hoverIconColor?: string; imageUrl?: string; background?: string; color?: string; borderColor?: string; iconColor?: string; hoverBackground?: string; fontSize?: string; iconSize?: string; radius?: string; height?: string; text?: string };
export type HeaderCustomization = Record<HeaderDevice, Partial<Record<HeaderPart, HeaderPartSettings>>>;
export const headerTextParts = new Set<HeaderPart>(['logo','assurance','delivery','offer','message','brand','tagline','searchInput','searchButton','cart']);
const colors = ['background','color','borderColor','iconColor','hoverBackground','hoverColor','hoverIconColor','shadowColor'] as const;
const numbers = { fontSize: [10,32], iconSize: [12,40], radius: [0,48], height: [24,144] } as const;
export function parseHeaderCustomization(raw: string | undefined): HeaderCustomization {
  const out: HeaderCustomization = { desktop: {}, mobile: {} };
  let data: HeaderCustomization; try { data = JSON.parse(raw || '{}'); } catch { return out; }
  if (!data || typeof data !== 'object') return out;
  for (const device of ['desktop','mobile'] as const) for (const [part] of headerParts) {
    const saved = data[device]?.[part]; if (!saved || typeof saved !== 'object') continue;
    const next: HeaderPartSettings = {};
    if (part === 'logo' && typeof saved.textLogo === 'boolean') next.textLogo = saved.textLogo;
    if (saved.shadow === 'none' || saved.shadow === 'soft' || saved.shadow === 'medium' || saved.shadow === 'strong') next.shadow = saved.shadow;
    if (typeof saved.visible === 'boolean') next.visible = saved.visible;
    for (const key of colors) if (typeof saved[key] === 'string' && /^(#[\da-f]{6}|transparent)$/i.test(saved[key])) next[key] = saved[key];
    for (const key of Object.keys(numbers) as (keyof typeof numbers)[]) {
      const value = saved[key]; const [min,max] = numbers[key];
      if (typeof value === 'string' && value.trim() && Number.isFinite(Number(value))) next[key] = String(Math.max(min,Math.min(max,Number(value))));
    }
    if (part === 'logo' && typeof saved.imageUrl === 'string' && /^(https:\/\/|\/api\/media\/)/.test(saved.imageUrl)) next.imageUrl = saved.imageUrl.slice(0,2000);
    if (headerTextParts.has(part) && typeof saved.text === 'string') next.text = saved.text.slice(0,300);
    out[device][part] = next;
  }
  return out;
}
export function headerCustomizationCss(config: HeaderCustomization): string {
  config = parseHeaderCustomization(JSON.stringify(config));
  return (['desktop','mobile'] as const).map(device => {
    const css = headerParts.map(([part]) => {
      const s = config[device][part];
      if (!s) return '';
      const selector = `[data-header-device="${device}"][data-header-part="${part}"]`;
      // Descendant rules must yield to the more specific part's own settings.
      const rule = (target: string, declarations: Record<string,string | undefined>) => {
        const body = Object.entries(declarations).filter(([,value]) => value)
          .map(([key,value]) => `${key}:${value}!important`).join(';');
        return body ? `${target}{${body}}` : '';
      };
      const px = (value?: string) => value ? value + 'px' : undefined;
      const height = px(s.height);
      const icon = px(s.iconSize);
      const color = s.shadowColor || '#0f172a';
      const shadows = {
        none: 'none',
        soft: '0 2px 5px ' + color + '26',
        medium: '0 4px 12px ' + color + '40',
        strong: '0 8px 20px ' + color + '59',
      };
      const shadow = s.shadow && (color === 'transparent' ? 'none' : shadows[s.shadow]);
      const text = {color:s.color, 'font-size':px(s.fontSize)};
      const box = {background:s.background, border:s.borderColor && '1px solid '+s.borderColor, 'border-radius':px(s.radius)};
      const rules = [
        rule(selector, {...box, ...text, display:s.visible === false ? 'none' : undefined, height, 'min-height':height,
          'box-shadow':part === 'header' ? undefined : shadow}),
        rule(selector+' :where(span, strong, p, div, button, input, a)', text),
        rule(selector+' :where(svg)', {color:s.iconColor, width:icon, height:icon, opacity:s.iconColor && '1'}),
        rule(selector+':hover', {background:s.hoverBackground, color:s.hoverColor}),
        rule(selector+':hover :where(span, strong, p)', {color:s.hoverColor}),
        rule(selector+':hover :where(svg)', {color:s.hoverIconColor}),
      ];
      if (part === 'header') {
        rules.push(rule('[data-store-header]', {'box-shadow':shadow}));
        rules.push(rule(selector+' [data-header-row]',{height,'min-height':height}));
      }
      if (part === 'topbar') rules.push(rule(selector+'>div',{height,'min-height':height}));
      if (part === 'searchInput') rules.push(rule(selector+'::placeholder',{color:s.color,opacity:s.color && '.75'}));
      if (part === 'logo') {
        rules.push(rule(selector+'>img',{height,'border-radius':px(s.radius)}));
        rules.push(rule(selector+'>:where(div,span:first-child)',{height,width:height,background:s.background,'border-radius':px(s.radius)}));
      }
      if (part === 'dropdown') rules.push(rule(selector+'>div',{background:s.background}));
      return rules.join('');
    }).join('');
    return `@media ${device === 'desktop' ? '(min-width:1024px)' : '(max-width:1023px)'}{${css}}`;
  }).join('');
}
