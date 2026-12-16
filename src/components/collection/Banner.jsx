import { useState } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useSite } from "../../context/siteContext";
import "../../styles/Collection.css";

const SHOP_BANNERS = {
  jewellery: '/zaid-banners/jewellery-desktop-banner.png',
  rings: '/zaid-banners/rings.png',
  earrings: '/zaid-banners/earringss.png',
  necklaces: '/zaid-banners/necklacess.png',
  diamonds: '/shop-diamonds.avif',
  'loose-diamond': '/shop-loose-diamond.avif',
  gemstones: '/zaid-banners/new-gemstone-desktop.png',
  gemstone: '/zaid-banners/new-gemstone-desktop.png',
}

const FULL_BLEED_BANNERS = new Set(['jewellery', 'rings', 'earrings', 'necklaces', 'gemstone', 'gemstones'])
const MOBILE_BANNERS = {
  jewellery: '/zaid-banners/Jewellery-mobile-banner.png',
  rings: '/zaid-banners/ring-mobile.png',
  earrings: '/zaid-banners/earringss-mobile.png',
  necklaces: '/zaid-banners/necklacess-mobile.png',
  gemstones: '/zaid-banners/new-gemstone-mobile.png',
  gemstone: '/zaid-banners/new-gemstone-mobile.png',
}

const BUILT_IN_ONLY = new Set(['jewellery', 'rings', 'earrings', 'necklaces', 'gemstone', 'gemstones'])
const FIXED_ARTWORK = new Set(['jewellery', 'gemstone', 'gemstones'])
const shownBanners = new Set()

export default function Banner({ title, image, mobileImage, slug }) {
  const { loaded } = useSite()
  const uploaded = !FIXED_ARTWORK.has(slug) && Boolean(image) && (Boolean(mobileImage) || !SHOP_BANNERS[slug])
  // no uploaded or built-in banner: show only the background and the title
  const desktop = uploaded ? image : SHOP_BANNERS[slug]
  const mobile = uploaded ? mobileImage : MOBILE_BANNERS[slug]
  const fullBleed = uploaded || FULL_BLEED_BANNERS.has(slug)

  const waiting = !loaded && !BUILT_IN_ONLY.has(slug)
  const key = `${desktop}|${mobile ?? ''}`
  const [readyKey, setReadyKey] = useState(null)
  const loading = waiting || (Boolean(desktop) && readyKey !== key && !shownBanners.has(key))
  const ready = () => {
    shownBanners.add(key)
    setReadyKey(key)
  }

  const classes = [
    'col-banner',
    fullBleed && 'col-banner-full',
    loading && 'is-loading',
    loading && mobile && 'has-mobile',
    loading && mobile?.startsWith('/zaid-banners/') && 'has-landscape-mobile',
  ]
  return (
    <section className={classes.filter(Boolean).join(' ')} aria-busy={loading}>
      <h1>{title}</h1>
      {!waiting && desktop && (
        <picture key={key}>
          {mobile && <source media="(max-width: 560px)" srcSet={mobile} />}
          <img className="col-banner-img" src={desktop} alt="" onLoad={ready} onError={ready} />
        </picture>
      )}
      {loading && <Skeleton containerClassName="col-banner-sk" height="100%" borderRadius={0} />}
    </section>
  );
}
