import BackToTopButton from "./BackToTopButton";
import { getPublishedHomeContent } from "../lib/home-content";

export default async function HomePage() {
  const content = await getPublishedHomeContent();
  const { hero, categories, tasksSection, how, audiences, safety, faq, callToAction, footer, brand } = content;
  return <main>
    <header className="topbar" id="top">
      <a className="brand" href="#top" aria-label={`${brand.main} ${brand.suffix} home`}><span className="brand-mark">c</span> {brand.main}<span className="brand-light">{brand.suffix}</span></a>
      <nav aria-label="Main navigation">{content.navigation.map((item) => <a href={item.href} key={item.href}>{item.label}</a>)}</nav>
      <div className="nav-actions"><a className="login" href="/login">Log in</a><a className="button button-dark small" href="#tasker">{audiences.tasker.button} <span>↗</span></a></div>
    </header>

    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <div className="eyebrow"><span className="pulse"/> {hero.eyebrow}</div>
        <h1 id="hero-title">{hero.headlineStart}<br/><em>{hero.headlineEmphasis}</em> {hero.headlineEnd}</h1>
        <p>{hero.body}</p>
        <form className="search" action="#tasks"><span className="icon" aria-hidden="true">⌕</span><input aria-label={hero.searchPlaceholder} placeholder={hero.searchPlaceholder}/><button className="button button-green" type="submit">{hero.exploreLabel} <span>→</span></button></form>
        <div className="trust"><span className="trust-check">✓</span><span><b>{hero.trustBold}</b> {hero.trustText}</span></div>
      </div>
      <div className="hero-art" aria-label="Illustration of a task being matched with a local helper" role="img"><div className="sun"/><div className="art-card card-one"><span className="card-icon">✦</span><div><b>{hero.taskCardTitle}</b><small>{hero.taskCardSubtitle}</small></div><span className="check">✓</span></div><div className="art-card card-two"><div className="mini-avatar">J</div><div><b>{hero.taskerCardTitle}</b><small>{hero.taskerCardSubtitle}</small></div></div><div className="art-note">{hero.artLineOne}<br/><i>{hero.artLineTwo}</i></div><div className="art-orbit orbit-a"/><div className="art-orbit orbit-b"/><div className="plant">✳</div></div>
    </section>

    <section className="category-wrap" id="categories"><div className="section-kicker">{categories.kicker}</div><div className="category-row">{categories.items.map((item) => <a className="category" href="#tasks" key={item.name}><span className="cat-icon" aria-hidden="true">{item.icon}</span><span className="category-copy"><b>{item.name}</b><small>{item.description}</small></span><span className="arrow" aria-hidden="true">↗</span></a>)}</div><a href="#tasks" className="text-link category-all">{categories.seeAll} <span>→</span></a></section>

    <section className="tasks" id="tasks"><div className="section-heading"><div><div className="section-kicker">{tasksSection.kicker}</div><h2>{tasksSection.title}</h2><p className="section-intro">{tasksSection.intro}</p></div><a href="#get-started" className="text-link">{tasksSection.browseLabel} <span>→</span></a></div><div className="task-grid">{tasksSection.items.map((task) => <article className="task-card" key={task.title}><div className="task-top"><span className="tag">{task.tag}</span><span className="task-label">{tasksSection.exampleLabel}</span></div><h3>{task.title}</h3><div className="task-meta"><span>⌖ {task.area}</span><span>◷ {task.time}</span></div><div className="task-bottom"><span>{tasksSection.budgetLabel} <b>{task.budget}</b></span><a href="#get-started" aria-label={`Learn about ${task.title}`}>↗</a></div></article>)}</div></section>

    <section className="how-section" id="how"><div className="section-heading"><div><div className="section-kicker">{how.kicker}</div><h2>{how.title}</h2></div><p className="section-intro">{how.intro}</p></div><div className="steps">{how.steps.map((step, index) => <article className="step" key={step.title}><span className="step-number">{String(index + 1).padStart(2, "0")}</span><h3>{step.title}</h3><p>{step.description}</p></article>)}</div><div className="how-footnote">{how.footnote}</div></section>

    <section className="audience-grid" id="get-started"><article className="audience-card customer-card"><div className="section-kicker">{audiences.customer.kicker}</div><h2>{audiences.customer.titleLineOne}<br/>{audiences.customer.titleLineTwo}</h2><p>{audiences.customer.body}</p><a className="button button-dark" href="#tasks">{audiences.customer.button} <span>→</span></a><span className="audience-art" aria-hidden="true">✳</span></article><article className="audience-card tasker-card" id="tasker"><div className="section-kicker">{audiences.tasker.kicker}</div><h2>{audiences.tasker.titleLineOne}<br/>{audiences.tasker.titleLineTwo}</h2><p>{audiences.tasker.body}</p><a className="button button-green" href="#how">{audiences.tasker.button} <span>→</span></a><span className="audience-art" aria-hidden="true">↗</span></article></section>

    <section className="safety" id="safety"><div className="safety-copy"><div className="section-kicker">{safety.kicker}</div><h2>{safety.title}</h2><p>{safety.body}</p><a href="#faq" className="text-link">{safety.linkLabel} <span>→</span></a></div><div className="safety-points">{safety.points.map((point, index) => <article key={point.title}><span>{String(index + 1).padStart(2, "0")}</span><div><h3>{point.title}</h3><p>{point.description}</p></div></article>)}</div></section>

    <section className="faq" id="faq"><div><div className="section-kicker">{faq.kicker}</div><h2>{faq.title}</h2></div><div className="faq-list">{faq.items.map((item) => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</div></section>

    <section className="cta"><div><div className="section-kicker">{callToAction.kicker}</div><h2>{callToAction.titleLineOne}<br/>{callToAction.titleLineTwo}</h2><p>{callToAction.body}</p></div><a className="button button-dark" href="#tasks">{callToAction.button} <span>→</span></a></section>

    <footer className="site-footer"><div className="footer-main"><div className="footer-brand"><a className="brand" href="#top"><span className="brand-mark">c</span> {brand.main}<span className="brand-light">{brand.suffix}</span></a><p>{footer.description}<br/>{footer.market}</p></div><div className="footer-column"><h3>{footer.discoverHeading}</h3>{footer.discoverLinks.map((link) => <a href={link.href} key={link.label}>{link.label}</a>)}</div><div className="footer-column"><h3>{footer.communityHeading}</h3>{footer.communityLinks.map((link) => <a href={link.href} key={link.label}>{link.label}</a>)}</div><div className="footer-column"><h3>{footer.informationHeading}</h3>{footer.informationLinks.map((link) => <a href={link.href} key={link.label}>{link.label}</a>)}<span className="footer-coming-soon">{footer.legalLinksLabel}</span></div></div><div className="footer-bottom" id="footer-legal"><span>{footer.legal}</span><span>{footer.tagline}</span></div></footer>
    <BackToTopButton />
  </main>;
}
