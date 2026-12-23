"use client";

import { useEffect, useState } from "react";
import { Copy, Download } from "lucide-react";
import type { KhqrAccountConfig } from "@/db/schema";
import { generateKhqrPayload } from "@/lib/khmer/khqr";
import { useInvitation } from "../InvitationContext";
import { Notice, SectionShell, ghostBtnClass } from "./SectionShell";
import { QrPrint } from "./QrPrint";

function GiftCode({ account }: { account: KhqrAccountConfig }) {
  const { t, data } = useInvitation();
  const { mode, bakongAccountId, merchantName, merchantCity, label, currency, accountNumber } = account;
  const [url, setUrl] = useState<string | null>(mode === "static_image" ? account.staticQrImageUrl || "" : null);
  const [copy, setCopy] = useState<"copy" | "copied" | "copyError">("copy");
  useEffect(() => {
    if (mode === "static_image") return;
    let active = true;
    // The bank app collects the amount. No guest-entered amount or expiring code.
    generateKhqrPayload({ accountID: bakongAccountId ?? "", merchantName: merchantName || label, merchantCity, currency })
      .then(code => { if (active) setUrl(code.qrDataUrl); })
      .catch(() => { if (active) setUrl(""); });
    return () => { active = false; };
  }, [mode, bakongAccountId, merchantName, merchantCity, label, currency]);

  if (url === "") return <Notice>{t.qrError}</Notice>;
  if (!url) return <div className="h-64" aria-busy="true" />;
  return (
    <div className="text-center">
      <QrPrint url={url} label="KHQR" onError={() => setUrl("")} />
      {merchantName && <p className="font-display text-xl">{merchantName}</p>}
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {accountNumber && <button type="button" className={ghostBtnClass} onClick={async () => {
          try { await navigator.clipboard.writeText(accountNumber.replace(/\s/g, "")); setCopy("copied"); }
          catch { setCopy("copyError"); }
        }}><Copy size={16} /> {accountNumber} · {t[copy]}</button>}
        <a className={ghostBtnClass} href={url} download={`${data.slug}-KHQR${mode === "static_image" ? "" : ".png"}`}>
          <Download size={16} /> {t.download}
        </a>
      </div>
    </div>
  );
}

export function GiftsSection() {
  const { data, t } = useInvitation();
  const account = data.khqrAccounts[0];
  if (!account) return null;
  return (
    <SectionShell id="gifts" title={t.giftsTitle}>
      <p className="mx-auto mb-4 max-w-sm text-center text-w-muted">{t.giftsIntro}</p>
      <GiftCode key={JSON.stringify(account)} account={account} />
    </SectionShell>
  );
}
