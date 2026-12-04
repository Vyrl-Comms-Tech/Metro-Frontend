import bannerImg from "../../assets/hero-photo.jpg";
import "../../styles/Collection.css";

const SHOP_BANNERS = {
  jewellery: '/jewellery-banner.avif',
  rings: '/rings-banner.avif',
  earrings: '/earrings-banner.avif',
  necklaces: '/necklaces-banner.avif',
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
  necklaces: '/necklaces-mobile.avif',
  gemstone: '/gemstone-mobile.avif',
  gemstones: '/gemstone-mobile.avif',
}

// the banner at the top of the collection and stone pages. A new category uses the images uploaded in the dashboard
// (`image`, `mobileImage`). A category with a built-in banner above keeps it until both images are uploaded, so an
// older desktop-only upload does not replace the designed one
export default function Banner({ title, image, mobileImage, slug }) {
  const uploaded = Boolean(image) && (Boolean(mobileImage) || !SHOP_BANNERS[slug])
  const desktop = uploaded ? image : SHOP_BANNERS[slug] || bannerImg
  const mobile = uploaded ? mobileImage : MOBILE_BANNERS[slug]
  const fullBleed = uploaded || FULL_BLEED_BANNERS.has(slug)
  return (
    <section className={`col-banner${fullBleed ? ' col-banner-full' : ''}`}>
      <h1>{title}</h1>
      <picture>
        {mobile && <source media="(max-width: 560px)" srcSet={mobile} />}
        <img className="col-banner-img" src={desktop} alt="" />
      </picture>
    </section>
  );
}
