import { getPublishedHomeContent } from "../lib/home-content";
import { categorySlug } from "../lib/categories";

export default async function SiteHeader() {
  const content = await getPublishedHomeContent();
  const { brand, categories, audiences } = content;

  return <header className="topbar" id="top">
    <a className="brand" href="/" aria-label={`${brand.main} ${brand.suffix} home`}><span className="brand-mark">c</span> {brand.main}<span className="brand-light">{brand.suffix}</span></a>
    <nav aria-label="Main navigation">
      <a href="/#how">How it works</a>
      <details className="category-nav">
        <summary>Categories <span aria-hidden="true">⌄</span></summary>
        <div className="category-menu">
          {categories.items.map((item) => <a href={`/categories/${categorySlug(item.name)}`} key={item.name}><span className="cat-icon" aria-hidden="true">{item.icon}</span><span><b>{item.name}</b><small>{item.description}</small></span><span className="arrow" aria-hidden="true">↗</span></a>)}
        </div>
      </details>
      <a href="/#tasks">Browse tasks</a>
      <a href="/#safety">Trust &amp; safety</a>
    </nav>
    <div className="nav-actions"><a className="login" href="/login">Log in</a><a className="button button-dark small" href="/#tasker">{audiences.tasker.button} <span>↗</span></a></div>
  </header>;
}
