import { useRef, useState } from 'react';
import { Monitor, Smartphone, RotateCcw } from 'lucide-react';
import LogoUploader from './LogoUploader';
import SalesPreviewViewport from './SalesPreviewViewport';
import Header from '@/components/layout/Header';
import { headerParts, headerTextParts, type HeaderDevice, type HeaderPart, type HeaderPartSettings, type HeaderCustomization } from '@/lib/headerCustomization';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const colors = [
  ['background','ব্যাকগ্রাউন্ড'], ['color','লেখার রং'], ['iconColor','আইকনের রং'],
  ['borderColor','বর্ডার'], ['hoverBackground','হোভার ব্যাকগ্রাউন্ড'],
  ['hoverColor','হোভার টেক্সট'], ['hoverIconColor','হোভার আইকন'], ['shadowColor','শ্যাডোর রং'],
] as const;
const sizes = [
  ['fontSize','লেখার সাইজ',10,32], ['iconSize','আইকনের সাইজ',12,40],
  ['radius','কোণার রেডিয়াস',0,48], ['height','উচ্চতা',24,144],
] as const;
const desktopOnly = ['assurance','delivery','offer','brand','tagline','wishlist','wishlistBadge'];
const icons = ['header','topbar','assurance','delivery','menu','logo','search','searchButton','searchClose','wishlist','account','cart','dropdown'];

function readDraft(value: string): HeaderCustomization {
  // Preserve partially typed hex codes while the preview uses the validated settings.
  try {
    const saved = JSON.parse(value);
    return {desktop: saved?.desktop || {}, mobile: saved?.mobile || {}};
  } catch {
    return {desktop: {}, mobile: {}};
  }
}

interface Props {
  value: string;
  onChange: (value: string) => void;
  previewSettings: (key: string, fallback?: string) => string;
}

export default function HeaderComponentCustomizer({value, onChange, previewSettings}: Props) {
  const [device, setDevice] = useState<HeaderDevice>('desktop');
  const [part, setPart] = useState<HeaderPart>('header');
  const config = readDraft(value);
  const latest = useRef(config);
  latest.current = config;
  const parts = headerParts.filter(([key]) => device === 'desktop' ? key !== 'searchClose' : !desktopOnly.includes(key));
  const s = config[device][part] || {};
  const prefix = `header-${device}-${part}`;
  const hasIcon = icons.includes(part);
  const patch = (changes: Partial<HeaderPartSettings>) => {
    const current = latest.current;
    const next = {...current[device][part], ...changes};
    onChange(JSON.stringify({...current, [device]: {...current[device], [part]: next}}));
  };
  const resetPart = () => {
    const next = {...config[device]};
    delete next[part];
    onChange(JSON.stringify({...config, [device]: next}));
  };
  return <section className="min-w-0 space-y-4 rounded-xl border bg-card p-3 sm:p-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-semibold">হেডারের ডিজাইন</h2>
      <div className="flex rounded-lg bg-muted p-1">
        {(['desktop','mobile'] as const).map(d => {
          const Icon = d === 'desktop' ? Monitor : Smartphone;
          return <Button key={d} type="button" size="sm" variant={device === d ? 'default' : 'ghost'}
            aria-pressed={device === d} onClick={() => {
              setDevice(d);
              if (d === 'mobile' ? desktopOnly.includes(part) : part === 'searchClose') setPart('header');
            }}>
            <Icon className="mr-1.5 h-4 w-4" />{d === 'desktop' ? 'ডেস্কটপ' : 'মোবাইল'}
          </Button>;
        })}
      </div>
    </div>
    <p className="text-sm text-muted-foreground">প্রথমে ডিভাইস বেছে নিন। পরিবর্তন শুধু সেই ডিভাইসে হবে। খালি রাখলে আগের ডিজাইন থাকবে।</p>
    <div className="rounded-xl border bg-muted/40 p-2 sm:p-3">
      <p className="mb-2 flex items-center gap-2 text-sm font-medium"><span className="h-2 w-2 rounded-full bg-emerald-500" />
        {device === 'desktop' ? 'ডেস্কটপ' : 'মোবাইল'} লাইভ প্রিভিউ
      </p>
      <SalesPreviewViewport key={device} device={device} fitHeader>
        <div className="pb-7"><Header previewSettings={previewSettings} previewPart={part} /></div>
      </SalesPreviewViewport>
    </div>
    <div className="grid gap-4 lg:grid-cols-[210px_minmax(0,1fr)]">
      <div className="space-y-2">
        <Label htmlFor="header-part">যে অংশটি বদলাবেন</Label>
        <select id="header-part" className="block h-10 w-full rounded-md border bg-background px-2 lg:hidden"
          value={part} onChange={e => setPart(e.target.value as HeaderPart)}>
          {parts.map(([key,label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <div className="hidden max-h-[480px] space-y-1 overflow-y-auto pr-1 lg:block">
          {parts.map(([key,label]) => <Button type="button" key={key} size="sm" aria-pressed={part === key}
            variant={part === key ? 'secondary' : 'ghost'} className="w-full justify-start" onClick={() => setPart(key)}>
            {label}
          </Button>)}
        </div>
      </div>
      <div key={prefix} className="min-w-0 space-y-4 rounded-xl border p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold">{parts.find(([key]) => key === part)?.[1]}</h3>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.visible !== false}
            onChange={e => patch({visible:e.target.checked})} />দেখাবে</label>
        </div>
        {part === 'logo' && <>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!s.textLogo}
            onChange={e => patch({textLogo:e.target.checked})} />ছবির বদলে লেখা দেখান</label>
          {!s.textLogo && <LogoUploader currentLogoUrl={s.imageUrl || ''} onLogoChange={imageUrl => patch({imageUrl: imageUrl.startsWith(window.location.origin + "/api/media/") ? imageUrl.slice(window.location.origin.length) : imageUrl})} />}
        </>}
        {headerTextParts.has(part) && (part !== 'logo' || s.textLogo) && <div>
          <Label htmlFor={prefix+'-text'}>{part === 'searchInput' ? 'সার্চের ইঙ্গিত' : device === 'mobile' && ['cart','searchButton'].includes(part) ? 'বাটনের অ্যাক্সেসিবল নাম' : 'লেখা'}</Label>
          <Input id={prefix+'-text'} maxLength={part === 'logo' ? 12 : 300} value={s.text ?? ''} onChange={e => patch({text:e.target.value})} placeholder="ডিফল্ট লেখা" />
        </div>}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {colors.map(([key,label]) => {
            if ((!hasIcon && ['iconColor','hoverIconColor'].includes(key)) || (key === 'shadowColor' && (!s.shadow || s.shadow === 'none'))) return null;
            const current = s[key] ?? '';
            const valid = /^#[a-f0-9]{6}$/i.test(current);
            return <div key={key} className="min-w-0 space-y-1">
              <Label htmlFor={prefix+'-'+key}>{label}</Label>
              <div className="flex gap-2">
                <input aria-label={label+' কালার পিকার'} type="color" value={valid ? current : '#ffffff'}
                  onChange={e => patch({[key]:e.target.value})} className="h-10 w-10 shrink-0 cursor-pointer rounded border bg-background p-1" />
                <Input id={prefix+'-'+key} value={current} aria-invalid={!!current && !valid && current !== 'transparent'}
                  onChange={e => patch({[key]:e.target.value})} className="min-w-0 aria-invalid:border-destructive" placeholder="#ffffff" />
              </div>
            </div>;
          })}
          <div className="space-y-1"><Label htmlFor={prefix+'-shadow'}>শ্যাডো</Label>
            <select id={prefix+'-shadow'} value={s.shadow ?? ''} className="block h-10 w-full rounded-md border bg-background px-2"
              onChange={e => patch({shadow:(e.target.value || undefined) as HeaderPartSettings['shadow']})}>
              <option value="">ডিফল্ট</option><option value="none">বন্ধ</option><option value="soft">হালকা</option>
              <option value="medium">মাঝারি</option><option value="strong">গাঢ়</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 border-t pt-3">
          {sizes.map(([key,title,min,max]) => key === 'iconSize' && !hasIcon ? null : <div key={key}>
            <Label htmlFor={prefix+'-'+key}>{title} (px)</Label>
            <Input id={prefix+'-'+key} type="number" min={min} max={max} value={s[key] ?? ''} placeholder="ডিফল্ট" onChange={e => patch({[key]:e.target.value})} />
          </div>)}
        </div>
        <Button type="button" variant="outline" size="sm" onClick={resetPart}><RotateCcw className="mr-2 h-4 w-4" />এই অংশ রিসেট</Button>
      </div>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
      <p className="text-sm text-muted-foreground">প্রকাশ করতে নিচে “সেটিংস সেভ করুন” চাপুন।</p>
      <Button variant="ghost" type="button" size="sm" onClick={() => onChange(JSON.stringify({...config,[device]:{}}))}>
        {device === 'desktop' ? 'ডেস্কটপ' : 'মোবাইল'} ডিজাইন রিসেট
      </Button>
    </div>
  </section>;
}
