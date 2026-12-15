import { useState } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useSite } from "../../context/siteContext";
import bannerImg from "../../assets/hero-photo.jpg";
import "../../styles/Collection.css";

const SHOP_BANNERS = {
  jewellery: '/jewellery-banner.avif',
  rings: '/rings-banner.avif',
  earrings: '/earrings-banner.avif',
  necklaces: '/necklaces-banner.avif?v=2',
  diamonds: '/shop-diamonds.avif',
  'loose-diamond': '/shop-loose-diamond.avif',
  gemstone: '/gemstone-banner.avif',
  gemstones: '/gemstone-banner.avif',
}

const FULL_BLEED_BANNERS = new Set(['jewellery', 'rings', 'earrings', 'necklaces', 'gemstone', 'gemstones'])
const MOBILE_BANNERS = {
  jewellery: '/jeweller-mobile.avif',
  rings: '/rings-mobile.avif',
  earrings: '/earrings-mobile.avif',
  necklaces: '/necklaces-mobile.avif?v=3',
  gemstone: '/gemstone-mobile.avif',
  gemstones: '/gemstone-mobile.avif',
}

// these are sub categories: the dashboard has no banner for them, so there is nothing to wait for
const BUILT_IN_ONLY = new Set(['rings', 'earrings', 'necklaces'])
// banners already downloaded in this visit, so moving around the site does not flash the skeleton again
const shownBanners = new Set()

// the banner at the top of the collection and stone pages. A new category uses the images uploaded in the dashboard
// (`image`, `mobileImage`). A category with a built-in banner above keeps it until both images are uploaded, so an
// older desktop-only upload does not replace the designed one
export default function Banner({ title, image, mobileImage, slug }) {
  const { loaded } = useSite()
  const uploaded = Boolean(image) && (Boolean(mobileImage) || !SHOP_BANNERS[slug])
  const desktop = uploaded ? image : SHOP_BANNERS[slug] || bannerImg
  const mobile = uploaded ? mobileImage : MOBILE_BANNERS[slug]
  const fullBleed = uploaded || FULL_BLEED_BANNERS.has(slug)

  // a skeleton covers the banner until the categories have arrived from the server (they say which images to use)
  // and the image itself has downloaded, so a built-in banner never flashes before the uploaded one
  const waiting = !loaded && !BUILT_IN_ONLY.has(slug)
  const key = `${desktop}|${mobile ?? ''}`
  const [readyKey, setReadyKey] = useState(null)
  const loading = waiting || (readyKey !== key && !shownBanners.has(key))
  const ready = () => {
    shownBanners.add(key)
    setReadyKey(key)
  }

  const classes = [
    'col-banner',
    fullBleed && 'col-banner-full',
    (slug === 'gemstone' || slug === 'gemstones') && 'col-banner-stones',
    loading && 'is-loading',
    loading && mobile && 'has-mobile',
  ]
  return (
    <section className={classes.filter(Boolean).join(' ')} aria-busy={loading}>
      <h1>{title}</h1>
      {!waiting && (
        <picture key={key}>
          {mobile && <source media="(max-width: 560px)" srcSet={mobile} />}
          <img className="col-banner-img" src={desktop} alt="" onLoad={ready} onError={ready} />
        </picture>
      )}
      {loading && <Skeleton containerClassName="col-banner-sk" height="100%" borderRadius={0} />}
    </section>
  );
}
