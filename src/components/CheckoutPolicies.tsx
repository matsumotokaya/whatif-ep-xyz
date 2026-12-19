import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

const labels = {
  en: ["Terms", "Sales & refunds"],
  ja: ["利用規約", "販売条件・返金について"],
  ko: ["이용 약관", "판매 및 환불 조건"],
  "zh-CN": ["服务条款", "销售与退款条款"],
  "zh-TW": ["服務條款", "銷售與退款條款"],
};

export function CheckoutPolicies() {
  const { lang } = useLanguage();
  const [terms, refunds] = labels[lang];
  return (
    <p className="mt-3 flex flex-wrap justify-center gap-3 text-xs leading-6 underline underline-offset-2">
      <Link href="/legal/terms">{terms}</Link>
      <Link href="/legal/specified-commercial-transactions-act#refunds">{refunds}</Link>
    </p>
  );
}
