import { Link } from "react-router-dom";
import axiosClient from "../../utils/axiosClient";
import { useAsync } from "../../utils/useAsync";
import { useSite } from "../../context/siteContext";
import PageHeader from "../components/PageHeader";

const SHORTCUTS = [
  { label: "Products", description: "Add products and manage catalogue details", to: "/admin/products" },
  { label: "Categories", description: "Organise collections and their visibility", to: "/admin/categories" },
  // { label: "Website content", description: "Update the home page and contact details", to: "/admin/content" }, // tab switched off
  { label: "FAQs", description: "Manage answers to common questions", to: "/admin/faqs" },
  { label: "Instagram reels", description: "Manage videos shown on the home page", to: "/admin/reels" },
  { label: "Enquiries", description: "Read messages sent from the Contact Us page", to: "/admin/enquiries" },
  { label: "Newsletter", description: "See who subscribed from the website footer", to: "/admin/subscribers" },
];

// total records in one API collection, "-" until it loads
const useTotal = (collection) => {
  const { data } = useAsync(() => axiosClient.get(`/${collection}`, { params: { limit: 1 } }), []);
  return data?.total ?? "-";
}

export default function Overview() {
  const { categories } = useSite();
  const { data: productList } = useAsync(() => axiosClient.get("/products/getAll", { params: { limit: 1, active: "all" } }), []); // the dashboard counts inactive products too
  const products = productList?.total ?? "-";
  const faqs = useTotal("faqs");
  const reels = useTotal("reels");
  const enquiries = useTotal("enquiries");
  const subscribers = useTotal("subscribers");

  const stats = [
    { label: "Products", value: products, to: "/admin/products" },
    { label: "Categories", value: categories.length, to: "/admin/categories" },
    { label: "FAQs", value: faqs, to: "/admin/faqs" },
    { label: "Instagram reels", value: reels, to: "/admin/reels" },
    { label: "Enquiries", value: enquiries, to: "/admin/enquiries" },
    { label: "Subscribers", value: subscribers, to: "/admin/subscribers" },
  ];

  return (
    <>
      <PageHeader
        title="Overview"
        text="A clear view of your catalogue and website content."
      />

      <ul className="ad-stats">
        {stats.map((s) => (
          <li key={s.label}>
            <Link to={s.to}>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <section className="ad-card ad-overview-section">
        <div className="ad-section-head">
          <h2>Manage your store</h2>
          <p>Choose an area to review or update.</p>
        </div>
        <div className="ad-management-list">
          {SHORTCUTS.map((s) => (
            <Link key={s.label} to={s.to}>
              <span><strong>{s.label}</strong><small>{s.description}</small></span>
              <span className="ad-management-arrow" aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
