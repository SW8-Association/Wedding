import { getTranslations } from "next-intl/server";
import { AuthForm } from "@/components/auth/AuthForm";

export default async function LoginPage() {
  const t = await getTranslations("auth");
  return (
    <>
      <h1 className="mb-5 text-lg font-semibold">{t("loginTitle")}</h1>
      <AuthForm mode="login" />
    </>
  );
}
