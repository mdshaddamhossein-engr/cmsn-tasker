import { categorySlug } from "../../lib/categories";
import { getPublishedHomeContent } from "../../lib/home-content";

export default async function CategoriesPage() {
  const { categories } = await getPublishedHomeContent();
  return <main className="category-index content-container">
    <div className="section-kicker">CMSN TASKER CATEGORIES</div>
    <h1>Find help by category</h1>
    <p className="section-intro">Choose a category to explore popular local tasks and find the right kind of help.</p>
    <div className="category-row">{categories.items.map((item) => <a className="category" href={`/categories/${categorySlug(item.name)}`} key={item.name}><span className="cat-icon" aria-hidden="true">{item.icon}</span><span className="category-copy"><b>{item.name}</b><small>{item.description}</small></span><span className="arrow" aria-hidden="true">↗</span></a>)}</div>
  </main>;
}
