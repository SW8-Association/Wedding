"use client";

import { useActionState, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { sampleDesignSchema, type SampleDesign } from "@/lib/validators/wedding";
import { createWedding } from "@/server/actions/wedding";

export function CreateWeddingForm() {
  const t = useTranslations("dash.weddings");
  const [state, action, pending] = useActionState(createWedding, null);
  const [design,setDesign] = useState<SampleDesign>();
  const en = useLocale() === "en";
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const result = sampleDesignSchema.safeParse(JSON.parse(sessionStorage.getItem("invitation-design") || "null"));
        if (result.success) setDesign(result.data);
      } catch { /* The blank form also works without session storage. */ }
    });
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <form key={design ? "sample" : "blank"} action={action} className="card grid gap-3 sm:grid-cols-2">
      <h2 className="font-semibold sm:col-span-2">{t("createTitle")}</h2>
      {design && <div className="flex items-center justify-between gap-3 sm:col-span-2">
        <input type="hidden" name="sampleDesign" value={JSON.stringify(design)} />
        <span>{en?"Using your homepage design":"ប្រើរចនាប័ទ្មពីទំព័រដើម"}</span>
        <button type="button" className="btn-ghost" onClick={()=>{
          sessionStorage.removeItem("invitation-design"); setDesign(undefined);
        }}>{en?"Start fresh":"ចាប់ផ្ដើមថ្មី"}</button>
      </div>}
      <div>
        <label className="label" htmlFor="groomKm">{t("groomKm")}</label>
        <input id="groomKm" name="groomKm" defaultValue={design?.names.groomKm} required className="input" lang="km" />
      </div>
      <div>
        <label className="label" htmlFor="groomEn">{t("groomEn")}</label>
        <input id="groomEn" name="groomEn" defaultValue={design?.names.groomEn} required className="input" />
      </div>
      <div>
        <label className="label" htmlFor="brideKm">{t("brideKm")}</label>
        <input id="brideKm" name="brideKm" defaultValue={design?.names.brideKm} required className="input" lang="km" />
      </div>
      <div>
        <label className="label" htmlFor="brideEn">{t("brideEn")}</label>
        <input id="brideEn" name="brideEn" defaultValue={design?.names.brideEn} required className="input" />
      </div>
      <div>
        <label className="label" htmlFor="weddingDate">{t("date")}</label>
        <input id="weddingDate" name="weddingDate" defaultValue={design?.date} type="date" required className="input" />
      </div>
      <div>
        <label className="label" htmlFor="slug">{t("slug")}</label>
        <input id="slug" name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" minLength={3} maxLength={60} placeholder="sokha-and-dara" className="input" />
      </div>
      {state && !state.ok && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{state.error === "slug_taken" ? t("slugTaken") : state.error}</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="btn-gold">{pending ? "…" : t("create")}</button>
      </div>
    </form>
  );
}
