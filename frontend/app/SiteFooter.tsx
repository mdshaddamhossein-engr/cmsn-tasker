import { getPublishedHomeContent } from "../lib/home-content";

export default async function SiteFooter() {
  const { footer, brand } = await getPublishedHomeContent();
  const footerHref = (href: string) => href.startsWith("#") ? `/${href}` : href;
  return <footer className="site-footer"><div className="footer-main">
    <div className="footer-brand"><a className="brand" href="/"><span className="brand-mark">c</span> {brand.main}<span className="brand-light">{brand.suffix}</span></a><p>{footer.description}<br/>{footer.market}</p></div>
    <div className="footer-column"><h3>{footer.discoverHeading}</h3>{footer.discoverLinks.map((link) => <a href={footerHref(link.href)} key={link.label}>{link.label}</a>)}</div>
    <div className="footer-column"><h3>{footer.communityHeading}</h3>{footer.communityLinks.map((link) => <a href={footerHref(link.href)} key={link.label}>{link.label}</a>)}</div>
    <div className="footer-column"><h3>{footer.informationHeading}</h3>{footer.informationLinks.map((link) => <a href={footerHref(link.href)} key={link.label}>{link.label}</a>)}<span className="footer-coming-soon">{footer.legalLinksLabel}</span></div>
  </div><div className="footer-bottom" id="footer-legal"><span>{footer.legal}</span><span>{footer.tagline}</span></div></footer>;
}
