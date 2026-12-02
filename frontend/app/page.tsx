import type { ReactNode } from "react"
import BackToTopButton from "./BackToTopButton";

const categories = [
  { name: "Home & garden", icon: "⌂", description: "Gardening, lawn care and outdoor help" },
  { name: "Furniture assembly", icon: "⚒", description: "Build, mount and arrange" },
  { name: "Moving", icon: "▰", description: "Packing, lifting and local moves" },
  { name: "Cleaning", icon: "✳", description: "Home and end-of-lease cleaning" },
  { name: "Handyman", icon: "⌁", description: "Repairs and everyday fixes" },
  { name: "Delivery", icon: "➜", description: "Pickups, drop-offs and errands" },
];
const tasks = [
  { title: "Help move a sofa and boxes", area: "Surry Hills, NSW", time: "Tomorrow, 10:00 am", budget: "$120–$180", tag: "Moving" },
  { title: "Assemble a flat-pack wardrobe", area: "Richmond, VIC", time: "Saturday, flexible", budget: "$80–$130", tag: "Assembly" },
  { title: "Garden tidy-up before inspection", area: "New Farm, QLD", time: "This week", budget: "$150–$220", tag: "Garden" },
];

function Icon({ children }: { children: ReactNode }) {
  return <span className="icon" aria-hidden="true">{children}</span>;
}

function StaticHomeFallback() {
  return <main>
    <header className="topbar" id="top">
      <a className="brand" href="#top" aria-label="CMSN Tasker home"><span className="brand-mark">c</span> cmsn<span className="brand-light">tasker</span></a>
      <nav aria-label="Main navigation"><a href="#how">How it works</a><a href="#categories">Categories</a><a href="#tasks">Browse tasks</a><a href="#safety">Trust &amp; safety</a></nav>
      <div className="nav-actions"><a className="login" href="/login">Log in</a><a className="button button-dark small" href="#tasker">Join as a Tasker <span>↗</span></a></div>
    </header>
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <div className="eyebrow"><span className="pulse"/> LOCAL HELP, MADE EASIER</div>
        <h1 id="hero-title">Your to-do list.<br/><em>Someone else’s</em> forte.</h1>
        <p>From a quick delivery to a weekend garden tidy, find a local Tasker for the jobs on your list. Post what you need, compare Quotes and choose the right fit.</p>
        <form className="search" action="#tasks"><Icon>⌕</Icon><input aria-label="Describe your task" placeholder="What do you need a hand with?"/><button className="button button-green" type="submit">Explore tasks <span>→</span></button></form>
        <div className="trust"><span className="trust-check">✓</span><span><b>Clear task details.</b> A better start for everyone.</span></div>
      </div>
      <div className="hero-art" aria-label="Illustration of a task being matched with a local helper" role="img"><div className="sun"/><div className="art-card card-one"><span className="card-icon">✦</span><div><b>Weekend sorted</b><small>One task at a time</small></div><span className="check">✓</span></div><div className="art-card card-two"><div className="mini-avatar">J</div><div><b>Meet your Tasker</b><small>Skills and reviews in view</small></div></div><div className="art-note">Local hands.<br/><i>More free time.</i></div><div className="art-orbit orbit-a"/><div className="art-orbit orbit-b"/><div className="plant">✳</div></div>
    </section>
    <section className="category-wrap" id="categories"><div className="section-kicker">A GOOD PLACE TO START</div><div className="category-row">{categories.map(c=><a className="category" href="#tasks" key={c.name}><span className="cat-icon" aria-hidden="true">{c.icon}</span><span className="category-copy"><b>{c.name}</b><small>{c.description}</small></span><span className="arrow" aria-hidden="true">↗</span></a>)}</div><a href="#tasks" className="text-link category-all">See popular tasks <span>→</span></a></section>
    <section className="tasks" id="tasks"><div className="section-heading"><div><div className="section-kicker">YOUR NEIGHBOURHOOD, IN MOTION</div><h2>Tasks worth a look.</h2><p className="section-intro">A few examples of what people can get done with a helping hand.</p></div><a href="#get-started" className="text-link">Browse tasks <span>→</span></a></div><div className="task-grid">{tasks.map(t=><article className="task-card" key={t.title}><div className="task-top"><span className="tag">{t.tag}</span><span className="task-label">Example task</span></div><h3>{t.title}</h3><div className="task-meta"><span>⌖ {t.area}</span><span>◷ {t.time}</span></div><div className="task-bottom"><span>Indicative budget <b>{t.budget}</b></span><a href="#get-started" aria-label={"Learn about " + t.title}>↗</a></div></article>)}</div></section>
    <section className="how-section" id="how"><div className="section-heading"><div><div className="section-kicker">SIMPLE FROM THE START</div><h2>How CMSN Tasker works.</h2></div><p className="section-intro">A clear path from the first detail to the finished task.</p></div><div className="steps"><article className="step"><span className="step-number">01</span><h3>Describe the task</h3><p>Share what needs doing, where and when. Add a budget and details so Taskers understand the job.</p></article><article className="step"><span className="step-number">02</span><h3>Compare your options</h3><p>Review Quotes, profiles, skills and feedback to understand who may be a good fit.</p></article><article className="step"><span className="step-number">03</span><h3>Get it done</h3><p>Agree the scope, keep task updates together and confirm when the work is complete.</p></article></div><div className="how-footnote">Task assignment, fees and payment terms will be shown clearly before you commit.</div></section>
    <section className="audience-grid" id="get-started"><article className="audience-card customer-card"><div className="section-kicker">FOR CUSTOMERS</div><h2>Make room for<br/>the rest of life.</h2><p>Post a task with the details that matter. Compare Quotes and find help that fits your schedule and budget.</p><a className="button button-dark" href="#tasks">Post a task <span>→</span></a><span className="audience-art" aria-hidden="true">✳</span></article><article className="audience-card tasker-card" id="tasker"><div className="section-kicker">FOR TASKERS</div><h2>Put your skills<br/>to good use.</h2><p>Find work that suits your skills, service area and availability. Build your profile and grow through great work.</p><a className="button button-green" href="#how">Explore Tasker work <span>→</span></a><span className="audience-art" aria-hidden="true">↗</span></article></section>
    <section className="safety" id="safety"><div className="safety-copy"><div className="section-kicker">BUILT AROUND CLARITY</div><h2>Confidence at every step.</h2><p>Good work starts with clear expectations. CMSN Tasker is designed to help people make informed choices and keep important task details together.</p><a href="#faq" className="text-link">Read common questions <span>→</span></a></div><div className="safety-points"><article><span>01</span><div><h3>Know who you’re considering</h3><p>Review a Tasker’s profile, skills, verification status and feedback before deciding.</p></div></article><article><span>02</span><div><h3>See task and Quote details</h3><p>Keep scope, budget, timing and proposed work visible as you compare options.</p></div></article><article><span>03</span><div><h3>Understand the next step</h3><p>Fee, payment, cancellation and completion terms should be clear before you proceed.</p></div></article></div></section>
    <section className="faq" id="faq"><div><div className="section-kicker">GOOD TO KNOW</div><h2>Common questions.</h2></div><div className="faq-list"><details><summary>What kinds of tasks can I post?</summary><p>Everyday local services such as cleaning, moving, delivery, garden care, furniture assembly and handyman work. Available categories may vary.</p></details><details><summary>How do I choose a Tasker?</summary><p>Compare the Quote, task approach, relevant skills, profile information and feedback, then choose what suits your task.</p></details><details><summary>Are fees shown before I commit?</summary><p>Tasker Quote fees, customer charges and payment terms should be disclosed before the related action. Check the fee schedule and task terms before proceeding.</p></details></div></section>
    <section className="cta"><div><div className="section-kicker">YOUR TIME IS YOURS</div><h2>Get the little things<br/>off your list.</h2><p>Start with a clear task. Find the help that fits.</p></div><a className="button button-dark" href="#tasks">Explore tasks <span>→</span></a></section>
    <footer className="site-footer"><div className="footer-main"><div className="footer-brand"><a className="brand" href="#top"><span className="brand-mark">c</span> cmsn<span className="brand-light">tasker</span></a><p>Local help, made easier.<br/>An Australian task marketplace.</p></div><div className="footer-column"><h3>Discover</h3><a href="#how">How it works</a><a href="#categories">Popular categories</a><a href="#tasks">Browse tasks</a></div><div className="footer-column"><h3>For the community</h3><a href="#get-started">Post a task</a><a href="#tasker">Become a Tasker</a><a href="#safety">Trust &amp; safety</a></div><div className="footer-column"><h3>Help &amp; information</h3><a href="#faq">FAQs</a><a href="#faq">Fees &amp; pricing</a><span className="footer-coming-soon">Terms &amp; Privacy</span></div></div><div className="footer-bottom" id="footer-legal"><span>© 2026 CMSN Tasker. All rights reserved.</span><span>Designed for local tasks across Australia.</span></div></footer>
    <BackToTopButton />
  </main>;
}

export { default } from "./HomePage";
