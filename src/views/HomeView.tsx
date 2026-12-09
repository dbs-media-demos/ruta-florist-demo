import type { Locale } from "@/lib/i18n";
import { pageHref } from "@/lib/routes";
import { home } from "@/content/home";
import { catalog } from "@/lib/commerce";
import { occasions } from "@/content/taxonomy";
import { plans, savingPercent } from "@/content/subscriptions";
import { RoseHero, type HeroFx } from "@/components/home/RoseHero";
import { TodayRoute } from "@/components/home/TodayRoute";
import { OccasionsTrack } from "@/components/home/OccasionsTrack";
import { LetterZoom } from "@/components/home/LetterZoom";
import { BuilderAssembly } from "@/components/home/BuilderAssembly";
import { SubsStack } from "@/components/home/SubsStack";
import { DoorsParallax } from "@/components/home/DoorsParallax";
import { FinalCta } from "@/components/home/FinalCta";
import { ReviewsWall } from "@/components/sections/ReviewsWall";
import { ZoneMap } from "@/components/sections/ZoneMap";
import { ProductRail } from "@/components/shop/ProductRail";
import { CardStack, SaleCountdown } from "@/components/shop/CardStack";
import { SplitReveal } from "@/components/ui/Reveal";
import { Later } from "@/components/ui/Later";
import { conceptBizFor } from "@/lib/biz";
import type { Biz } from "@/lib/biz-core";
import { placeCopy } from "@/content/home";
import { previewLite } from "@/lib/preview-catalog";
import { getDictionary } from "@/i18n/dictionary";

/**
 * The homepage, one tree for both versions: `hero` switches only the hero.
 * "3d" is / (the live three.js rose on desktop); "2d" is /v2 (a canvas-2D rose, no three.js anywhere).
 * Everything below the hero is the same component tree, so a change lands in both.
 */
export function HomeView({ locale, hero = "3d", biz = conceptBizFor(locale) }: { locale: Locale; hero?: HeroFx; biz?: Biz }) {
  const h = (k: Parameters<typeof pageHref>[1]) => pageHref(locale, k);
  const all = catalog.getProducts();
  // a lead's preview: the same flowers, none named after the concept's streets
  const lite = all.map(catalog.toLite).map((p) => (biz.preview ? previewLite(p) : p));
  const best = lite.filter((p) => all.find((x) => x.id === p.id)?.bestseller);
  const sale = lite.filter((p) => p.variants.some((v) => v.compareAt));
  const saleEnds = all.find((p) => p.saleEnds)?.saleEnds ?? "2026-10-12T23:59:00+02:00";
  const c = home.hero;
  const sr = locale === "sr";
  const place = placeCopy(locale, biz);

  return (
    <>
      <RoseHero
        fx={hero}
        locale={locale}
        shopHref={h("shop")}
        buildHref={h("builder")}
        phone={biz.phone}
        phoneDisplay={biz.phoneDisplay}
        day={place.stops}
        copy={{
          eyebrow: place.heroEyebrow,
          line1: c.line1[locale],
          line2: c.line2[locale],
          sub: c.sub[locale],
          shop: c.shop[locale],
          build: c.build[locale],
          scroll: c.scroll[locale],
          note: c.note[locale],
          call: getDictionary(locale).cta.call,
          rating: place.heroRating,
        }}
      />
      <Later id="today">
        <TodayRoute
          eyebrow={home.today.eyebrow[locale]}
          text={place.todayText}
          stops={place.stops}
          stats={place.stats}
        />
      </Later>

      <Later id="best">
        <section className="theme-paper pb-24 md:pb-32">
          <div className="wrap">
            <p className="t-eyebrow text-accent">{home.bestsellers.eyebrow[locale]}</p>
            <SplitReveal className="t-h2 mt-4 max-w-3xl">{place.bestTitle}</SplitReveal>
            <ProductRail items={best} locale={locale} label={home.bestsellers.eyebrow[locale]} className="mt-12" />
          </div>
        </section>
      </Later>

      {/* reviews come early: right after what people buy most */}
      <Later id="reviews">
        <ReviewsWall locale={locale} eyebrow={home.reviews.eyebrow[locale]} title={place.reviewsTitle} biz={biz} />
      </Later>

      <Later id="occasions">
        <OccasionsTrack
          eyebrow={home.occasions.eyebrow[locale]}
          title={home.occasions.title[locale]}
          cta={sr ? "…ili samo tako." : "…or just because."}
          items={occasions.map((o) => ({ id: o.id, name: o.name[locale], line: o.line[locale], image: o.image, href: `${h("shop")}?povod=${o.id}` }))}
        />
      </Later>

      <Later id="week">
        <section className="theme-blush overflow-hidden py-24 md:py-36">
          <div className="wrap grid items-center gap-16 md:grid-cols-[1fr_1.1fr]">
            <div>
              <p className="t-eyebrow text-accent">{home.week.eyebrow[locale]}</p>
              <SplitReveal className="t-h2 mt-4">{home.week.title[locale]}</SplitReveal>
              <p className="t-lead mt-6 max-w-md">{home.week.text[locale]}</p>
              <p className="t-eyebrow mt-10 text-muted">{sr ? "Akcija ističe za" : "Sale ends in"}</p>
              <SaleCountdown ends={saleEnds} locale={locale} className="mt-3" />
            </div>
            <CardStack items={sale} locale={locale} />
          </div>
        </section>
      </Later>

      <Later id="studio">
        <LetterZoom
          word={place.studioWord}
          caption={place.studioCaption}
          eyebrow={home.studio.eyebrow[locale]}
          title={place.studioTitle}
          text={place.studioText}
          link={home.studio.link[locale]}
          href={h("about")}
          image="/images/studio/making-bouquet.jpg"
        />
      </Later>

      <Later id="builder">
        <BuilderAssembly eyebrow={home.builder.eyebrow[locale]} title={home.builder.title[locale]} text={home.builder.text[locale]} cta={sr ? "Napravi buket" : "Build a bouquet"} href={h("builder")} />
      </Later>

      <Later id="zones">
        <section className="theme-paper py-24 md:py-36">
          <div className="wrap">
            <p className="t-eyebrow text-accent">{home.zones.eyebrow[locale]}</p>
            <SplitReveal className="t-h2 mt-4 max-w-3xl">{place.zonesTitle}</SplitReveal>
            <p className="t-lead mt-5 max-w-xl">{place.zonesText}</p>
            <ZoneMap locale={locale} className="mt-12" />
          </div>
        </section>
      </Later>

      <Later id="subs">
        <SubsStack
          eyebrow={home.subs.eyebrow[locale]}
          title={home.subs.title[locale]}
          plans={plans.map((p) => ({ id: p.id, name: p.name[locale], every: p.every[locale], price: p.price, saving: savingPercent(p.price), note: p.note[locale], image: p.image }))}
          perDelivery={sr ? "po dostavi" : "per delivery"}
          save={sr ? "ušteda" : "you save"}
          cta={sr ? "Izaberite plan" : "Choose a plan"}
          href={h("subscriptions")}
        />
      </Later>

      <Later id="doors">
        <DoorsParallax
          eyebrow={place.doorsEyebrow}
          title={place.doorsTitle}
          columns={[
            [
              { src: "/images/delivery/door-sunflowers.jpg", caption: place.doorsCaptions[0] },
              { src: "/images/city/dorcol-street.jpg", caption: place.doorsCaptions[1] },
              { src: "/images/life/window-sunflowers.jpg", caption: place.doorsCaptions[2] },
            ],
            [
              { src: "/images/delivery/bike-door.jpg", caption: place.doorsCaptions[3] },
              { src: "/images/life/living-peonies.jpg", caption: place.doorsCaptions[4] },
              { src: "/images/delivery/arched-door.jpg", caption: place.doorsCaptions[5] },
            ],
            [
              { src: "/images/city/facade-corner.jpg", caption: place.doorsCaptions[6] },
              { src: "/images/delivery/hand-bouquet.jpg", caption: place.doorsCaptions[7] },
              { src: "/images/life/restaurant-table.jpg", caption: place.doorsCaptions[8] },
            ],
          ]}
        />
      </Later>

      <Later id="final">
        <FinalCta
          locale={locale}
          title={home.final.title[locale]}
          text={place.finalText}
          shopHref={h("shop")}
          contactHref={h("contact")}
          shop={c.shop[locale]}
          visit={sr ? "Posetite atelje" : "Visit the studio"}
        />
      </Later>
    </>
  );
}
