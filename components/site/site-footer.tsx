import Image from "next/image";
import Link from "next/link";
import {
  ExternalLink,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { MIN_AGE } from "@/lib/age";
import type { DictKey } from "@/lib/i18n/dictionaries";
import { getT } from "@/lib/i18n/server";
import { isHrefEnabled } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";

const CONTACT_EMAIL = "contact@wandabet.cm";
// Placeholder test numbers until the real ones arrive. Override per brand with SUPPORT_PHONE / SUPPORT_WHATSAPP.
const CONTACT_PHONE = process.env.SUPPORT_PHONE?.trim() || "+237 600 00 00 00";
const CONTACT_WHATSAPP =
  process.env.SUPPORT_WHATSAPP?.trim() || "+237 600 00 00 01";

// Placeholder profiles until each brand sends its own. Override with SOCIAL_<NAME>; set it to "off" to hide that network.
const SOCIAL_LINKS = [
  {
    key: "LINKEDIN",
    label: "LinkedIn",
    icon: "linkedin",
    fallback: "https://www.linkedin.com/company/wandabet",
  },
  {
    key: "FACEBOOK",
    label: "Facebook",
    icon: "facebook",
    fallback: "https://www.facebook.com/wandabet",
  },
  {
    key: "INSTAGRAM",
    label: "Instagram",
    icon: "instagram",
    fallback: "https://www.instagram.com/wandabet",
  },
  {
    key: "TIKTOK",
    label: "TikTok",
    icon: "tiktok",
    fallback: "https://www.tiktok.com/@wandabet",
  },
  { key: "X", label: "X", icon: "x", fallback: "https://x.com/wandabet" },
  {
    key: "TELEGRAM",
    label: "Telegram",
    icon: "telegram",
    fallback: "https://t.me/wandabet",
  },
]
  .map(({ key, fallback, ...rest }) => ({
    ...rest,
    href: process.env[`SOCIAL_${key}`]?.trim() || fallback,
  }))
  .filter((link) => link.href !== "off" && /^https:\/\//.test(link.href));

const digits = (number: string, keepPlus = false) =>
  (keepPlus && number.trim().startsWith("+") ? "+" : "") +
  number.replace(/\D/g, "");

const contactClass =
  "flex min-h-10 w-fit items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground";
const LICENCE_NUMBER = "002480";

type FooterGroup = {
  title: DictKey;
  links: { href: string; label: DictKey }[];
  /** Product links repeat the header and bottom nav, so phones skip them to keep the footer short. */
  desktopOnly?: boolean;
};

const ALL_GROUPS: FooterGroup[] = [
  {
    title: "footer.help",
    links: [
      { href: "/how-to", label: "footer.howToBet" },
      { href: "/ticket", label: "nav.checkTicket" },
      { href: "/results", label: "footer.results" },
    ],
  },
  {
    title: "footer.rules",
    links: [
      { href: "/rules#general", label: "footer.rules.general" },
      { href: "/rules#sports", label: "footer.rules.sports" },
      { href: "/rules#bonuses", label: "footer.rules.bonuses" },
      { href: "/rules#payments", label: "footer.rules.payments" },
    ],
  },
  {
    title: "footer.play",
    desktopOnly: true,
    links: [
      { href: "/sports", label: "nav.sports" },
      { href: "/live", label: "nav.live" },
      { href: "/boosts", label: "nav.boosts" },
      { href: "/jackpot", label: "nav.jackpot" },
      { href: "/hippique", label: "nav.hippique" },
      { href: "/virtuals", label: "nav.virtuals" },
      { href: "/lotteries", label: "nav.lotteries" },
      { href: "/promotions", label: "nav.promotions" },
    ],
  },
];

const GROUPS = ALL_GROUPS.map((g) => ({
  ...g,
  links: g.links.filter((l) => isHrefEnabled(l.href)),
})).filter((g) => g.links.length > 0);

const PAYMENT_METHODS = [
  { src: "/images/payments/mtn-momo.webp", label: "MTN MoMo" },
  { src: "/images/payments/orange-money.webp", label: "Orange Money" },
];

// Logos are white-on-transparent alpha masks, painted with a theme colour so they
// read correctly in both dark and light mode without separate image files.
const ADVICE_LINKS = [
  {
    href: "https://www.begambleaware.org/",
    label: "BeGambleAware",
    logo: "/images/partners/begambleaware.webp",
    sizeClass: "h-5 aspect-[789/96]",
  },
  {
    href: "https://www.responsiblegambling.org/",
    label: "Responsible Gambling Council",
    logo: "/images/partners/responsible-gambling.webp",
    sizeClass: "h-7.5 aspect-[523/96]",
  },
];

const POWERED_BY = {
  href: "https://www.flexbet.org/",
  label: "Flexbet",
  logo: "/images/partners/flexbet.png",
};

function maskStyle(url: string) {
  return {
    maskImage: `url(${url})`,
    WebkitMaskImage: `url(${url})`,
    maskSize: "100% 100%",
    WebkitMaskSize: "100% 100%",
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
  };
}

const linkClass =
  "flex min-h-10 items-center text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground";

export async function SiteFooter() {
  const { t } = await getT();

  return (
    // content-visibility skips rendering (and the logo downloads) until the footer nears the viewport.
    <footer className="mt-8 border-t border-border bg-surface pb-32 [content-visibility:auto] [contain-intrinsic-size:auto_1200px] lg:[contain-intrinsic-size:auto_640px] xl:pb-0">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-4 py-8 lg:py-10">
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-[1.6fr_repeat(3,1fr)] lg:gap-x-8">
          <div className="col-span-2 flex flex-col gap-5 lg:col-span-1">
            <div className="flex flex-col gap-3">
              <Logo full />
              <p className="max-w-sm text-sm leading-relaxed text-muted-foreground text-pretty">
                {t("footer.tagline")}
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-sm font-extrabold">{t("footer.payments")}</p>
              <ul className="flex flex-wrap gap-2">
                {PAYMENT_METHODS.map((method) => (
                  <li
                    key={method.label}
                    className="flex items-center gap-2 rounded-lg bg-surface-2 py-1.5 pl-1.5 pr-3"
                  >
                    <Image
                      src={method.src}
                      alt=""
                      width={32}
                      height={32}
                      className="size-8 rounded-md"
                    />
                    <span className="text-sm font-bold">{method.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {GROUPS.map((group) => (
            <nav
              key={group.title}
              aria-label={t(group.title)}
              className={cn(group.desktopOnly && "hidden lg:block")}
            >
              <h2 className="mb-1 text-sm font-extrabold">{t(group.title)}</h2>
              <ul
                className={cn(
                  group.desktopOnly && "lg:grid lg:grid-cols-2 lg:gap-x-4",
                )}
              >
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={linkClass}>
                      {t(link.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex flex-col gap-5 border-t border-border pt-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <ul className="flex flex-col lg:flex-row lg:flex-wrap lg:gap-x-8">
            {CONTACT_PHONE && (
              <li>
                <a
                  href={`tel:${digits(CONTACT_PHONE, true)}`}
                  className={contactClass}
                >
                  <Phone className="size-4 shrink-0" aria-hidden />
                  <span>
                    {t("footer.callUs")}:{" "}
                    <span className="font-bold text-foreground">
                      {CONTACT_PHONE}
                    </span>
                  </span>
                </a>
              </li>
            )}
            {CONTACT_WHATSAPP && (
              <li>
                <a
                  href={`https://wa.me/${digits(CONTACT_WHATSAPP)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={contactClass}
                >
                  <MessageCircle className="size-4 shrink-0" aria-hidden />
                  <span>
                    WhatsApp:{" "}
                    <span className="font-bold text-foreground">
                      {CONTACT_WHATSAPP}
                    </span>
                    <span className="sr-only"> {t("footer.newTab")}</span>
                  </span>
                </a>
              </li>
            )}
            <li>
              <a href={`mailto:${CONTACT_EMAIL}`} className={contactClass}>
                <Mail className="size-4 shrink-0" aria-hidden />
                <span>
                  {t("footer.emailUs")}:{" "}
                  <span className="font-bold text-foreground">
                    {CONTACT_EMAIL}
                  </span>
                </span>
              </a>
            </li>
          </ul>
          {SOCIAL_LINKS.length > 0 && (
            <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-4">
              <p className="text-sm font-extrabold">{t("footer.followUs")}</p>
              <ul className="flex flex-wrap gap-2">
                {SOCIAL_LINKS.map((link) => (
                  <li key={link.icon}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex size-11 items-center justify-center rounded-lg bg-surface-2 transition-colors hover:bg-accent"
                    >
                      <span
                        aria-hidden
                        className="block size-5 bg-muted-foreground transition-colors group-hover:bg-foreground group-focus-visible:bg-foreground"
                        style={maskStyle(`/images/social/${link.icon}.svg`)}
                      />
                      <span className="sr-only">
                        {link.label} {t("footer.newTab")}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <section
          aria-label={t("footer.licence.title")}
          className="grid gap-5 rounded-2xl border border-border bg-background p-4 lg:grid-cols-2 lg:gap-0 lg:p-6"
        >
          <div className="flex gap-4 lg:pr-6">
            <span
              aria-hidden
              className="flex size-14 shrink-0 items-center justify-center rounded-full border-4 border-primary text-lg font-black tabular-nums"
            >
              {MIN_AGE}+
            </span>
            <div className="flex min-w-0 flex-col items-start gap-3">
              <div className="flex flex-col gap-1">
                <h2 className="text-base font-extrabold text-balance">
                  {t("footer.rg.title", { age: MIN_AGE })}
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
                  {t("footer.rg.body")}
                </p>
              </div>
              <Link
                href="/account/responsible-gaming"
                className="flex min-h-11 items-center rounded-lg border border-border bg-surface px-4 text-sm font-extrabold transition-colors hover:bg-accent"
              >
                {t("footer.rg.cta")}
              </Link>
              <div className="flex flex-col gap-1">
                <p className="text-sm text-muted-foreground">
                  {t("footer.rg.advice")}
                </p>
                <ul className="flex flex-wrap items-center gap-x-6">
                  {ADVICE_LINKS.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex min-h-11 items-center gap-1.5 rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground"
                      >
                        <span
                          aria-hidden
                          className={cn(
                            "block bg-muted-foreground transition-colors group-hover:bg-foreground group-focus-visible:bg-foreground",
                            link.sizeClass,
                          )}
                          style={maskStyle(link.logo)}
                        />
                        <ExternalLink className="size-3.5" aria-hidden />
                        <span className="sr-only">
                          {link.label} {t("footer.newTab")}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="flex gap-4 border-t border-border pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <span
              aria-hidden
              className="flex size-14 shrink-0 items-center justify-center rounded-full bg-success/15 text-success"
            >
              <ShieldCheck className="size-7" />
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <h2 className="text-base font-extrabold">
                {t("footer.licence.title")}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
                {t("footer.licence.body")}
              </p>
              <p className="text-sm font-bold">
                {t("footer.licence.number", { number: LICENCE_NUMBER })}
              </p>
            </div>
          </div>
        </section>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {t("footer.rights", { year: new Date().getFullYear() })}
          </p>
          <a
            href={POWERED_BY.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex min-h-11 w-fit items-center gap-2 rounded-md text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground"
          >
            <span>{t("footer.poweredBy")}</span>
            <span
              aria-hidden
              className="block h-4 aspect-[863/183] bg-muted-foreground transition-colors group-hover:bg-foreground group-focus-visible:bg-foreground"
              style={maskStyle(POWERED_BY.logo)}
            />
            <ExternalLink className="size-3.5" aria-hidden />
            <span className="sr-only">
              {POWERED_BY.label} {t("footer.newTab")}
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
