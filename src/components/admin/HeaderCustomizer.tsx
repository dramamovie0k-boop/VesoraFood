import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import LogoUploader from "@/components/admin/LogoUploader";
import Header from "@/components/layout/Header";
import SalesPreviewViewport from "./SalesPreviewViewport";

interface HeaderCustomizerProps {
  headerBgColor: string;
  headerTextColor: string;
  topbarBgColor: string;
  topbarTextColor: string;
  topbarGradientFrom: string;
  topbarGradientTo: string;
  topbarGradientDirection: string;
  catnavBgColor: string;
  catnavTextColor: string;
  searchBgColor: string;
  searchTextColor: string;
  badgeBgColor: string;
  badgeTextColor: string;
  hoverBgColor: string;
  hotdealColor: string;
  topbarEnabled: boolean;
  previewSettings: (key: string, fallback?: string) => string;
  siteLogoUrl?: string;
  siteLogoText?: string;
  logoSize?: string;
  onHeaderBgChange: (color: string) => void;
  onHeaderTextChange: (color: string) => void;
  onTopbarBgChange: (color: string) => void;
  onTopbarTextChange: (color: string) => void;
  onTopbarGradientFromChange: (color: string) => void;
  onTopbarGradientToChange: (color: string) => void;
  onTopbarGradientDirectionChange: (dir: string) => void;
  onCatnavBgChange: (color: string) => void;
  onCatnavTextChange: (color: string) => void;
  onSearchBgChange: (color: string) => void;
  onSearchTextChange: (color: string) => void;
  onBadgeBgChange: (color: string) => void;
  onBadgeTextChange: (color: string) => void;
  onHoverBgChange: (color: string) => void;
  onHotdealColorChange: (color: string) => void;
  onTopbarEnabledChange: (enabled: boolean) => void;
  onLogoUrlChange: (url: string) => void;
  onLogoTextChange: (text: string) => void;
  onLogoSizeChange: (size: string) => void;
}

const ColorInput = ({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) => (
  <div className="space-y-1.5">
    <Label className="text-sm">{label}</Label>
    <div className="flex gap-2">
      <input
        type="color"
        value={value || "#000000"}
        onChange={(e) => onChange(e.target.value)}
        className="w-10 h-9 rounded cursor-pointer border"
      />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || "খালি রাখলে ডিফল্ট"}
        className="h-9 text-sm"
      />
    </div>
  </div>
);

const HeaderCustomizer = ({
  headerBgColor,
  headerTextColor,
  topbarBgColor,
  topbarTextColor,
  topbarGradientFrom,
  topbarGradientTo,
  topbarGradientDirection,
  catnavBgColor,
  catnavTextColor,
  searchBgColor,
  searchTextColor,
  badgeBgColor,
  badgeTextColor,
  hoverBgColor,
  hotdealColor,
  topbarEnabled,
  previewSettings,
  siteLogoUrl,
  siteLogoText,
  logoSize,
  onHeaderBgChange,
  onHeaderTextChange,
  onTopbarBgChange,
  onTopbarTextChange,
  onTopbarGradientFromChange,
  onTopbarGradientToChange,
  onTopbarGradientDirectionChange,
  onCatnavBgChange,
  onCatnavTextChange,
  onSearchBgChange,
  onSearchTextChange,
  onBadgeBgChange,
  onBadgeTextChange,
  onHoverBgChange,
  onHotdealColorChange,
  onTopbarEnabledChange,
  onLogoUrlChange,
  onLogoTextChange,
  onLogoSizeChange,
}: HeaderCustomizerProps) => {
  const presetColors = [
    { name: "স্লেট ডার্ক", bg: "#0f172a", text: "#ffffff" },
    { name: "ইন্ডিগো", bg: "#312e81", text: "#ffffff" },
    { name: "এমেরাল্ড", bg: "#064e3b", text: "#ffffff" },
    { name: "রোজ", bg: "#9f1239", text: "#ffffff" },
    { name: "অ্যাম্বার", bg: "#78350f", text: "#ffffff" },
    { name: "সায়ান", bg: "#155e75", text: "#ffffff" },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">লোগো, মেনু ও সাধারণ সেটিংস</CardTitle>
        <CardDescription>
          লোগো ও মেনু পরিবর্তন করুন। সাধারণ রং মোবাইলের মূল থিমে প্রযোজ্য; উপরের কম্পোনেন্ট সেটিংস অগ্রাধিকার পাবে।
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Preset Colors */}
        <div className="space-y-2">
          <Label>প্রিসেট থিম</Label>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {presetColors.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => {
                  onHeaderBgChange(preset.bg);
                  onHeaderTextChange(preset.text);
                }}
                className="flex flex-col items-center gap-1 p-2 border rounded-lg hover:border-primary transition-colors"
              >
                <div
                  className="w-8 h-8 rounded-full border"
                  style={{ backgroundColor: preset.bg }}
                />
                <span className="text-xs">{preset.name}</span>
              </button>
            ))}
          </div>
        </div>

        <Separator />

        {/* Logo */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold">লোগো</h4>
          <LogoUploader currentLogoUrl={siteLogoUrl || ""} onLogoChange={onLogoUrlChange} />
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-sm">লোগো টেক্সট (ইমেজ না থাকলে)</Label>
              <Input
                value={siteLogoText || ""}
                onChange={(e) => onLogoTextChange(e.target.value)}
                placeholder="SE"
                maxLength={4}
                className="h-9 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">লোগো সাইজ (px)</Label>
              <Input
                type="number"
                value={logoSize || "44"}
                onChange={(e) => onLogoSizeChange(e.target.value)}
                min="24"
                max="120"
                className="h-9 text-sm"
              />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            লোগো আপলোড করলে হেডারে সেটাই দেখাবো; ইমেজ না থাকলে লোগো টেক্সট দেখাবে।
          </p>
        </div>

        <Separator />

        {/* Top Bar */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold">টপ বার</h4>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">{topbarEnabled ? "অন" : "অফ"}</span>
              <Switch checked={topbarEnabled} onCheckedChange={onTopbarEnabledChange} />
            </div>
          </div>
          {topbarEnabled && (
          <>
          <div className="grid sm:grid-cols-2 gap-4">
            <ColorInput label="ব্যাকগ্রাউন্ড" value={topbarBgColor} onChange={onTopbarBgChange} placeholder="খালি = প্রাইমারি" />
            <ColorInput label="টেক্সট" value={topbarTextColor} onChange={onTopbarTextChange} placeholder="#ffffff" />
          </div>
          <div className="pt-2 space-y-2">
            <Label className="text-sm font-medium">গ্রেডিয়েন্ট কালার (দুটো দিলে গ্রেডিয়েন্ট সক্রিয় হবে)</Label>
            <div className="grid sm:grid-cols-2 gap-4">
              <ColorInput label="গ্রেডিয়েন্ট ফ্রম" value={topbarGradientFrom} onChange={onTopbarGradientFromChange} placeholder="#16a34a" />
              <ColorInput label="গ্রেডিয়েন্ট টু" value={topbarGradientTo} onChange={onTopbarGradientToChange} placeholder="#15803d" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">দিক (direction)</Label>
              <select
                value={topbarGradientDirection || "to right"}
                onChange={(e) => onTopbarGradientDirectionChange(e.target.value)}
                className="w-full h-9 px-2 border rounded text-sm bg-background"
              >
                <option value="to right">বাম → ডান</option>
                <option value="to left">ডান → বাম</option>
                <option value="to bottom">উপর → নিচ</option>
                <option value="to top">নিচ → উপর</option>
                <option value="135deg">কোণাকুণি (135°)</option>
                <option value="45deg">কোণাকুণি (45°)</option>
              </select>
            </div>
          </div>
          </>
          )}
        </div>

        <Separator />

        {/* Main Header */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold">মূল হেডার</h4>
          <div className="grid sm:grid-cols-2 gap-4">
            <ColorInput label="ব্যাকগ্রাউন্ড" value={headerBgColor} onChange={onHeaderBgChange} placeholder="#0f172a" />
            <ColorInput label="টেক্সট" value={headerTextColor} onChange={onHeaderTextChange} placeholder="#ffffff" />
            <ColorInput label="হোভার ব্যাকগ্রাউন্ড" value={hoverBgColor} onChange={onHoverBgChange} placeholder="খালি = white/10" />
          </div>
        </div>

        <Separator />

        {/* Search Bar */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold">সার্চ বার</h4>
          <div className="grid sm:grid-cols-2 gap-4">
            <ColorInput label="ব্যাকগ্রাউন্ড" value={searchBgColor} onChange={onSearchBgChange} placeholder="খালি = white/10" />
            <ColorInput label="টেক্সট / প্লেসহোল্ডার" value={searchTextColor} onChange={onSearchTextChange} placeholder="খালি = white/50" />
          </div>
        </div>

        <Separator />

        {/* Category Nav */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold">ক্যাটাগরি নেভিগেশন</h4>
          <div className="grid sm:grid-cols-2 gap-4">
            <ColorInput label="ব্যাকগ্রাউন্ড" value={catnavBgColor} onChange={onCatnavBgChange} placeholder="খালি = হেডার BG" />
            <ColorInput label="টেক্সট" value={catnavTextColor} onChange={onCatnavTextChange} placeholder="খালি = white/85" />
          </div>
        </div>

        <Separator />

        {/* Cart Badge & Hot Deal */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold">কার্ট ব্যাজ ও হট ডিল</h4>
          <div className="grid sm:grid-cols-2 gap-4">
            <ColorInput label="ব্যাজ ব্যাকগ্রাউন্ড" value={badgeBgColor} onChange={onBadgeBgChange} placeholder="খালি = প্রাইমারি" />
            <ColorInput label="ব্যাজ টেক্সট" value={badgeTextColor} onChange={onBadgeTextChange} placeholder="খালি = সাদা" />
            <ColorInput label="হট ডিল টেক্সট" value={hotdealColor} onChange={onHotdealColorChange} placeholder="খালি = কমলা" />
          </div>
        </div>

        <Separator />

        {(["desktop", "mobile"] as const).map(device => (
          <section key={device} className="min-w-0 space-y-2">
            <h4 className="text-sm font-semibold">
              {device === "desktop" ? "ডেস্কটপ" : "মোবাইল"} হেডার লাইভ প্রিভিউ
            </h4>
            <SalesPreviewViewport device={device} fitHeader>
              <Header previewSettings={previewSettings} />
            </SalesPreviewViewport>
          </section>
        ))}
      </CardContent>
    </Card>
  );
};

export default HeaderCustomizer;