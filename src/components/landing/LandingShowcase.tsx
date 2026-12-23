"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { CalendarHeart, Gift, LayoutGrid, QrCode, RotateCcw, Send, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { InvitationRenderer } from "@/components/invitation/InvitationRenderer";
import { PreviewFrame } from "@/components/invitation/PreviewFrame";
import type { InvitationData, Locale } from "@/components/invitation/types";
import { DesignControls } from "@/components/dashboard/DesignControls";
import { PhnhiTesDivider } from "@/components/khmer-art/PhnhiTesDivider";
import { KbachCorner } from "@/components/khmer-art/KbachCorner";
import { THEME_PRESETS } from "@/lib/theme/presets";
import { readable } from "@/lib/theme/tokens";
import type { Homepage } from "@/lib/homepage";
import { traditionalKhmerSchedule } from "@/lib/khmer/ceremony-presets";
import { HomeEditor } from "./HomeEditor";

const icons = [CalendarHeart,Send,Users,LayoutGrid,QrCode,Gift];

export function LandingShowcase({ data, locale, initial, defaults, editor }: {
  data: InvitationData; locale: Locale; initial: Homepage; defaults: Homepage; editor?: "preview" | "publish";
}) {
  const t = useTranslations("landing");
  const [site, setSite] = useState(initial);
  const en = locale === "en";
  const style = {
    "--home-paper":site.paper, "--home-ink":readable(site.accent,site.paper),
    "--home-contrast":readable(site.paper,readable(site.accent,site.paper)),
    "--home-muted":readable("#675246",site.paper),
  } as CSSProperties;
  return (
    <div className={editor ? "editing-site" : undefined}>
      {editor && <HomeEditor value={site} defaults={defaults} update={setSite} locale={locale} publish={editor==="publish"} />}
      <div className="home-page" style={style} data-motion={site.animated} data-layout={site.layout}>
        <header className="home-nav">
          <Link className="home-brand" href="/">{site.brand}</Link>
          <nav>
            <Link href={editor?"/homepage-editor":"/"} locale={en?"km":"en"}>{en?"ខ្មែរ":"English"}</Link>
            <Link className="home-button" href="/dashboard">{t("studio")}</Link>
          </nav>
        </header>
        <main>
          <section className="home-hero">
            <div className="home-copy">
              <PhnhiTesDivider />
              <p className="home-overline">{site.eyebrow}</p>
              <h1>{site.headline}</h1>
              <p className="home-description">{site.sub}</p>
              <div className="home-links">
                <a className="home-button" href="#designer">{site.start}</a>
                <Link className="home-button secondary" href={`/w/${data.slug}`}>{site.demo}</Link>
              </div>
            </div>
            <div className="home-photo" aria-hidden>
              <div className="arch">
                {/* eslint-disable-next-line @next/next/no-img-element -- local owner preview and uploaded images */}
                <img alt="" src={site.photo} style={{objectPosition:`50% ${site.photoY}%`}} fetchPriority="high" />
              </div>
              <KbachCorner position="bl" className="home-corner left-0" />
              <KbachCorner position="br" className="home-corner right-0" />
              <div className="home-lotus" />
              {[1,2,3,4].map(i=><span className="home-blossom" key={i}><i className="floret"/></span>)}
            </div>
          </section>
          <Designer key={site.preset} data={data} locale={locale} preset={site.preset} />
          {site.features.some(f=>f.visible) && <section className="home-services">
            <PhnhiTesDivider />
            <h2>{en?"From the first invitation to the reception":"ពីការអញ្ជើញ រហូតដល់ថ្ងៃពិធី"}</h2>
            <ul>{site.features.filter(f=>f.visible).map(f=>{
              const Icon=icons[f.id];
              return <li key={f.id}><Icon size={23} strokeWidth={1.45} aria-hidden/>
                <div><h3>{f.title}</h3><p>{f.body}</p></div>
              </li>;
            })}</ul>
          </section>}
        </main>
      </div>
    </div>
  );
}

function Designer({ data, locale, preset }: { data: InvitationData; locale: Locale; preset: Homepage["preset"] }) {
  const en = locale === "en";
  const t = useTranslations("landing");
  const w = useTranslations("dash.weddings");
  const [theme,setTheme] = useState(THEME_PRESETS[preset].theme);
  const [sections,setSections] = useState(data.sections);
  const [previewLocale,setPreviewLocale] = useState(locale);
  const [replay,setReplay] = useState(0);
  const [photo,setPhoto] = useState("");
  const [date,setDate] = useState("");
  const [names,setNames] = useState({groomKm:"",groomEn:"",brideKm:"",brideEn:""});
  const [ready,setReady] = useState(false);
  const [stored,setStored] = useState(false);
  const invalidate = useCallback(() => setStored(false), []);
  useEffect(() => () => { if(photo) URL.revokeObjectURL(photo); }, [photo]);
  const weddingDate = date || data.weddingDate;
  function person(key:"groom"|"bride") {
    const km=names[`${key}Km`].trim(), latin=names[`${key}En`].trim();
    if (!km && !latin) return data.content[key];
    const name={km:km || latin,en:latin || km};
    return {name,initial:{km:[...name.km][0],en:[...name.en][0].toUpperCase()}};
  }
  const preview = { ...data, theme, sections, weddingDate, content: {
    ...data.content, groom:person("groom"), bride:person("bride"),
    heroPhotoUrl:photo || data.content.heroPhotoUrl, schedule:traditionalKhmerSchedule(weddingDate),
  }};
  function keepDesign() {
    try {
      sessionStorage.setItem("invitation-design",JSON.stringify({theme,sections,names,date}));
      setStored(true);
    } catch { setReady(true); }
  }
  return (
    <section id="designer" className="home-designer">
      <div className="studio-layout">
        <div className="studio-options" onChange={invalidate}>
          <h2>{en?"Make it yours":"រចនាធៀបការរបស់អ្នក"}</h2>
          <p>{en?"Try a theme and open the seal to see your invitation.":"ជ្រើសរើសរចនាប័ទ្ម រួចចុចលើត្រាដើម្បីមើលធៀបការ។"}</p>
          <div className="home-swatches" role="radiogroup" aria-label={en?"Theme":"រចនាប័ទ្ម"}>
            {Object.entries(THEME_PRESETS).map(([id,p])=>(
              <button key={id} type="button" role="radio" aria-checked={theme.presetId===id} aria-label={p.name[locale]}
                title={p.name[locale]} onClick={()=>{setTheme(p.theme);setReplay(r=>r+1);invalidate();}}>
                <span style={{background:`linear-gradient(135deg,${p.theme.colors.accent} 46%,${p.theme.colors.gold} 46% 56%,${p.theme.colors.paper} 56%)`}}/>
              </button>
            ))}
          </div>
          <p className="theme-name">{THEME_PRESETS[theme.presetId].name[locale]}</p>
          <details className="design-panel mb-2 rounded-lg border border-line bg-white px-4">
            <summary className="cursor-pointer py-3 font-medium">{en?"Names, date & portrait":"ឈ្មោះ ថ្ងៃពិធី និងរូបថត"}</summary>
            <div className="grid grid-cols-2 gap-3 pb-4">
              {(["groomKm","brideKm","groomEn","brideEn"] as const).map(k=>(
                <label key={k}>{w(k)}<input className="input" value={names[k]} maxLength={120} placeholder={data.content[k.startsWith("groom")?"groom":"bride"].name[k.endsWith("Km")?"km":"en"]} onChange={e=>setNames({...names,[k]:e.target.value})}/></label>
              ))}
              <label className="col-span-2">{w("date")}<input type="date" className="input" min="1900-01-01" max="2199-12-31" value={date}
                onChange={e=>{if(e.target.validity.valid)setDate(e.target.value);}} /></label>
              <label className="col-span-2">{en?"Preview a portrait on this device":"មើលរូបថតលើឧបករណ៍នេះ"}
                <input type="file" className="input" accept="image/*" onChange={e=>{
                  const image=e.target.files?.[0]; setPhoto(image?URL.createObjectURL(image):"");
                }}/>
              </label>
            </div>
          </details>
          <DesignControls theme={theme} sections={sections} setTheme={setTheme} setSections={setSections} showPresets={false} />
          <div className="home-links">
            <button className="home-button" onClick={keepDesign}>{en?"Use this design":"ប្រើរចនាប័ទ្មនេះ"}</button>
            <a className="home-button secondary" href="#home-preview">{en?"Preview":"មើលគំរូ"}</a>
          </div>
          {ready && <p role="alert">{en?"This browser blocks tab storage.":"កម្មវិធីនេះមិនអនុញ្ញាតឱ្យរក្សាទុកទេ។"}</p>}
          {stored && <p role="status" className="mt-4 text-sm">
            {en?"Your design is ready in this tab. Upload your own photos in Studio. ":"រចនាប័ទ្មបានរក្សាទុកក្នុងផ្ទាំងនេះ។ សូមបញ្ចូលរូបថតរបស់អ្នកក្នុងស្ទូឌីយោ។ "}
            <Link className="underline" href="/dashboard">{t("studio")}</Link>
          </p>}
        </div>
        <div className="studio-sample" id="home-preview">
          <button type="button" className="mx-auto flex min-h-11 items-center justify-center gap-2" onClick={()=>setReplay(r=>r+1)}>
            <RotateCcw size={15} /> {t("replay")}
          </button>
          <PreviewFrame>
            <InvitationRenderer key={`${replay}-${theme.entranceStyle}`} data={preview} locale={previewLocale} preview
              onLocaleToggle={()=>setPreviewLocale(l=>l==="km"?"en":"km")} />
          </PreviewFrame>
        </div>
      </div>
    </section>
  );
}
