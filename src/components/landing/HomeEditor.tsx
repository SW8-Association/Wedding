"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Homepage } from "@/lib/homepage";
import type { Locale } from "@/components/invitation/types";
import { THEME_PRESETS } from "@/lib/theme/presets";
import { DEMO_PHOTOS } from "@/lib/demo-content";
import { publishHomepage } from "@/server/actions/homepage";
import { uploadFile } from "@/components/dashboard/upload";

export function HomeEditor({ value, defaults, update, locale, publish }: {
  value: Homepage; defaults: Homepage; update: (value: Homepage) => void; locale: Locale; publish: boolean;
}) {
  const en = locale === "en";
  const [file,setFile] = useState<File>();
  const [status,setStatus] = useState<"editing"|"saving"|"saved"|"error">("editing");
  const [open,setOpen] = useState(true);
  const [restored,setRestored] = useState(false);
  const key = "homepage-preview-" + locale;
  useEffect(() => {
    if (publish || restored) return;
    const id = requestAnimationFrame(async () => {
      try {
        const { homepageSchema } = await import("@/lib/homepage");
        const parsed = homepageSchema.safeParse(JSON.parse(sessionStorage.getItem(key) || "null"));
        if (parsed.success) update(parsed.data);
      } catch { /* Session storage is optional. */ }
      setRestored(true);
    });
    return () => cancelAnimationFrame(id);
  }, [key, publish, restored, update]);
  useEffect(() => {
    if (publish || !restored) return;
    try {
      sessionStorage.setItem(key, JSON.stringify({ ...value, photo: file ? defaults.photo : value.photo }));
    } catch { /* The live preview still works if storage is disabled. */ }
  }, [value, key, publish, restored, file, defaults.photo]);
  useEffect(() => {
    const url = value.photo;
    return () => { if (url.startsWith("blob:")) URL.revokeObjectURL(url); };
  }, [value.photo]);
  const patch = (p: Partial<Homepage>) => { setStatus("editing"); update({...value,...p}); };
  const texts = en
    ? {brand:"Brand",eyebrow:"Introduction",headline:"Headline",sub:"Description",start:"Design button",demo:"Demo button"}
    : {brand:"ឈ្មោះគេហទំព័រ",eyebrow:"សេចក្ដីផ្ដើម",headline:"ចំណងជើង",sub:"ការពិពណ៌នា",start:"ប៊ូតុងរចនា",demo:"ប៊ូតុងគំរូ"};
  async function save() {
    if (!publish) return;
    setStatus("saving");
    try {
      const settings = file ? {...value,photo:await uploadFile(file)} : value;
      if (!await publishHomepage(locale,settings)) throw new Error();
      setFile(undefined);
      update(settings);
      setStatus("saved");
    } catch { setStatus("error"); }
  }
  return (
    <aside className="owner-tools">
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn-primary min-h-11" type="button" onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? (en?"View page":"មើលទំព័រ") : (en?"Edit homepage":"កែទំព័រដើម")}
        </button>
        <Link href="/homepage-editor" locale={en?"km":"en"}>{en?"ខ្មែរ":"English"}</Link>
        <Link href="/">{en?"Exit":"ចេញ"}</Link>
      </div>
      {!publish && <p className="mt-2 text-sm">{en?"Local preview only. Publishing is locked.":"សម្រាប់មើលសាកល្បងប៉ុណ្ណោះ។ ការបោះផ្សាយត្រូវបានចាក់សោ។"}</p>}
      {open && <fieldset disabled={status==="saving"} className="mt-4 grid min-w-0 gap-3">
        {Object.entries(texts).map(([k,label]) => {
          const name = k as keyof typeof texts;
          return <label key={k}>{label}
            <textarea rows={name==="sub"?3:1} maxLength={name==="sub"?540:160} className="input" value={value[name]} onChange={e=>patch({[name]:e.target.value})} />
          </label>;
        })}
        <label>{en?"Portrait":"រូបថត"}
          <select className="input" value={value.photo} onChange={e=>{setFile(undefined);patch({photo:e.target.value});}}>
            {!DEMO_PHOTOS.includes(value.photo) && <option value={value.photo}>{en?"Custom photo":"រូបថតផ្ទាល់ខ្លួន"}</option>}
            {DEMO_PHOTOS.map((photo,i)=><option key={photo} value={photo}>{en?"Photo":"រូបថត"} {i+1}</option>)}
          </select>
        </label>
        <label>{en?"Choose an image":"ជ្រើសរូបថត"}
          <input className="input" type="file" accept="image/*" onChange={e=>{
            const image=e.target.files?.[0];
            if (image) { setFile(image); patch({photo:URL.createObjectURL(image)}); }
          }} />
        </label>
        <label>{en?"Vertical position":"ទីតាំងបញ្ឈរ"} <input className="w-full" type="range" value={value.photoY} onChange={e=>patch({photoY:Number(e.target.value)})}/></label>
        <label>{en?"Portrait placement":"ទីតាំងរូបថត"}
          <select className="input" value={value.layout} onChange={e=>patch({layout:e.target.value as Homepage["layout"]})}>
            <option value="right">{en?"After text":"ក្រោយអត្ថបទ"}</option>
            <option value="left">{en?"Before text":"មុនអត្ថបទ"}</option>
          </select>
        </label>
        <div className="flex justify-between">
          <label>{en?"Paper":"ក្រដាស"} <input type="color" value={value.paper} onChange={e=>patch({paper:e.target.value})}/></label>
          <label>{en?"Ink":"ទឹកថ្នាំ"} <input type="color" value={value.accent} onChange={e=>patch({accent:e.target.value})}/></label>
        </div>
        <label><input type="checkbox" checked={value.animated} onChange={e=>patch({animated:e.target.checked})}/> {en?"Homepage motion":"ចលនាទំព័រដើម"}</label>
        <label>{en?"Featured theme":"រចនាប័ទ្មគំរូ"}
          <select className="input" value={value.preset} onChange={e=>patch({preset:e.target.value as Homepage["preset"]})}>
            {Object.entries(THEME_PRESETS).map(([id,p])=><option key={id} value={id}>{p.name[locale]}</option>)}
          </select>
        </label>
        <details>
          <summary className="cursor-pointer">{en?"Features":"មុខងារ"}</summary>
          {value.features.map((feature,i)=>{
            const change = (p:Partial<typeof feature>)=>patch({features:value.features.map(f=>f.id===feature.id?{...f,...p}:f)});
            const move = (to:number)=>{
              const features=[...value.features];
              features.splice(i,1); features.splice(to,0,feature); patch({features});
            };
            return <div key={feature.id} className="space-y-2 border-b border-line py-3">
              <div className="flex items-center justify-between">
                <label><input type="checkbox" checked={feature.visible} onChange={e=>change({visible:e.target.checked})}/> {en?"Visible":"បង្ហាញ"}</label>
                <button type="button" aria-label={en?"Move up":"ឡើងលើ"} className="btn-ghost min-h-11" disabled={!i} onClick={()=>move(i-1)}><ArrowUp size={16}/></button>
                <button type="button" aria-label={en?"Move down":"ចុះក្រោម"} className="btn-ghost min-h-11" disabled={i===5} onClick={()=>move(i+1)}><ArrowDown size={16}/></button>
              </div>
              <input aria-label={texts.headline} className="input" maxLength={160} value={feature.title} onChange={e=>change({title:e.target.value})}/>
              <textarea aria-label={texts.sub} className="input" maxLength={300} value={feature.body} onChange={e=>change({body:e.target.value})}/>
            </div>;
          })}
        </details>
        <button className="btn-ghost min-h-11" onClick={()=>{setFile(undefined);patch(defaults);}}>{en?"Restore defaults":"ស្ដារលំនាំដើម"}</button>
        {publish && <button className="btn-primary min-h-11" onClick={save}>{en?"Publish this language":"បោះផ្សាយភាសានេះ"}</button>}
        <p role="status">{status==="error"?(en?"Could not save. Check the fields and image.":"មិនអាចរក្សាទុកបានទេ។"):status==="saved"?(en?"Published":"បានបោះផ្សាយ"):status==="saving"?"…":""}</p>
      </fieldset>}
    </aside>
  );
}
