const categories = ["Home & Garden", "Furniture Assembly", "Moving", "Cleaning", "Handyman", "Delivery"];
const tasks = [
  { title: "Help move a sofa and boxes", area: "Surry Hills, NSW", time: "Tomorrow, 10:00 am", budget: "$120–$180", tag: "Moving" },
  { title: "Assemble a flat-pack wardrobe", area: "Richmond, VIC", time: "Saturday, flexible", budget: "$80–$130", tag: "Assembly" },
  { title: "Garden tidy-up before inspection", area: "New Farm, QLD", time: "This week", budget: "$150–$220", tag: "Garden" },
];

function Icon({ children }: { children: ReactNode }) { return <span className="icon" aria-hidden="true">{children}</span>; }

export default function Home() {
  return <main>
    <header className="topbar"><a className="brand" href="#top"><span className="brand-mark">c</span> cmsn<span className="brand-light">tasker</span></a><nav><a href="#how">How it works</a><a href="#tasks">Browse tasks</a></nav><div className="nav-actions"><button className="login">Log in</button><button className="button button-dark small">Join as a Tasker <span>↗</span></button></div></header>
    <section className="hero" id="top"><div className="hero-copy"><div className="eyebrow"><span className="pulse"/> LOCAL HELP, MADE EASY</div><h1>Your to-do list.<br/><em>Someone else’s</em> forte.</h1><p>Find trusted local Taskers for the jobs taking up your weekend. Post a task, compare offers, and get it sorted.</p><div className="search"><Icon>⌕</Icon><input aria-label="Describe your task" placeholder="What do you need a hand with?"/><button className="button button-green">Find a Tasker <span>→</span></button></div><div className="trust"><span className="avatars">● ● ●</span><span><b>Good people, nearby.</b> Helping across Australia.</span></div></div><div className="hero-art"><div className="sun"/><div className="art-card card-one"><span className="card-icon">✦</span><div><b>Weekend sorted</b><small>One task at a time</small></div><span className="check">✓</span></div><div className="art-card card-two"><div className="mini-avatar">J</div><div><b>Meet Jordan</b><small>Top rated Tasker · 4.9 ★</small></div></div><div className="art-note">Local hands.<br/><i>More free time.</i></div><div className="art-orbit orbit-a"/><div className="art-orbit orbit-b"/><div className="plant">✳</div></div></section>
    <section className="category-wrap"><div className="section-kicker">A GOOD PLACE TO START</div><div className="category-row">{categories.map((c,i)=><a className="category" href="#tasks" key={c}><span className="cat-icon">{["⌂","⚒","▰","✳","⌁","➜"][i]}</span>{c}<span className="arrow">↗</span></a>)}</div></section>
    <section className="tasks" id="tasks"><div className="section-heading"><div><div className="section-kicker">YOUR NEIGHBOURHOOD, IN MOTION</div><h2>Tasks worth a look.</h2></div><a href="#tasks" className="text-link">Explore all tasks <span>→</span></a></div><div className="task-grid">{tasks.map(t=><article className="task-card" key={t.title}><div className="task-top"><span className="tag">{t.tag}</span><button className="save" aria-label="Save task">♡</button></div><h3>{t.title}</h3><div className="task-meta"><span>⌖ {t.area}</span><span>◷ {t.time}</span></div><div className="task-bottom"><span>Budget <b>{t.budget}</b></span><a href="#tasks" aria-label={`View ${t.title}`}>↗</a></div></article>)}</div></section>
    <section className="cta" id="how"><div><div className="section-kicker">YOUR TIME IS YOURS</div><h2>Get the little things<br/>off your list.</h2><p>Post a task in minutes. Choose the right person. Get on with your day.</p></div><a className="button button-dark" href="#top">Post a task <span>→</span></a></section>
    <footer className="site-footer"><span>© 2026 <strong>CMSN Tasker</strong>. All Rights Reserved.</span><span>Crafted with pride by <strong>CMSN Group</strong></span></footer>
  </main>;
}
import type { ReactNode } from "react";

