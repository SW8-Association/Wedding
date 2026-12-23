import { getTranslations } from "next-intl/server";
import { AuthForm } from "@/components/auth/AuthForm";
import { Link } from "@/i18n/navigation";

export default async function RegisterPage() {
  const t = await getTranslations("auth");
  const open = process.env.ALLOW_PUBLIC_SIGNUP === "true";
  return (
    <>
      <h1 className="mb-5 text-lg font-semibold">{t("registerTitle")}</h1>
      {open ? (
        <AuthForm mode="register" />
      ) : (
        <p className="text-sm text-muted">
          {t("signupClosed")}{" "}
          <Link href="/login" className="text-gold hover:underline">{t("haveAccount")}</Link>
        </p>
      )}
    </>
  );
}
