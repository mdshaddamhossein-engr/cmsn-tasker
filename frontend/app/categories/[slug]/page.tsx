import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BackToTopButton from "../../BackToTopButton";
import { categorySlug } from "../../../lib/categories";
import { getPublishedHomeContent } from "../../../lib/home-content";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ slug }, content] = await Promise.all([params, getPublishedHomeContent()]);
  const category = content.categories.items.find((item) => categorySlug(item.name) === slug);
  return category ? { title: `${category.name} tasks | CMSN Tasker`, description: category.description } : {};
}

export default async function CategoryPage({ params }: Props) {
  const [{ slug }, content] = await Promise.all([params, getPublishedHomeContent()]);
  const category = content.categories.items.find((item) => categorySlug(item.name) === slug);
  if (!category) notFound();

  const matchingTasks = content.tasksSection.items.filter((task) => {
    const taskTag = task.tag.toLowerCase();
    const name = category.name.toLowerCase();
    return taskTag.includes(name) || name.includes(taskTag) || category.description.toLowerCase().includes(taskTag);
  });
  return <main className="category-page content-container">
    <a className="category-back text-link" href="/">← Back to home</a>
    <section className="category-hero">
      <span className="category-hero-icon" aria-hidden="true">{category.icon}</span>
      <div className="section-kicker">CMSN TASKER CATEGORIES</div>
      <h1>{category.name} tasks near you</h1>
      <p>{category.description}. Find local help, compare task details and choose a Tasker that suits your needs.</p>
      <a className="button button-dark" href="/#get-started">Post a task <span>→</span></a>
    </section>
    <section className="tasks category-tasks">
      <div className="section-heading"><div><div className="section-kicker">EXPLORE {category.name.toUpperCase()}</div><h2>Popular tasks</h2><p className="section-intro">Examples of tasks you can post in this category.</p></div></div>
      {matchingTasks.length ? <div className="task-grid">{matchingTasks.map((task) => <article className="task-card" key={task.title}><div className="task-top"><span className="tag">{task.tag}</span><span className="task-label">{content.tasksSection.exampleLabel}</span></div><h3>{task.title}</h3><div className="task-meta"><span>⌖ {task.area}</span><span>◷ {task.time}</span></div><div className="task-bottom"><span>{content.tasksSection.budgetLabel} <b>{task.budget}</b></span><a href="/#get-started" aria-label={`Post a task like ${task.title}`}>↗</a></div></article>)}</div> : <div className="category-empty"><p>There are no sample {category.name.toLowerCase()} tasks yet. You can still post a task and describe the help you need.</p><a className="button button-dark" href="/#get-started">Post a task <span>→</span></a></div>}
    </section>
    <section className="more-categories"><h2>Browse more categories</h2><div className="category-row">{content.categories.items.filter((item) => item.name !== category.name).map((item) => <a className="category" href={`/categories/${categorySlug(item.name)}`} key={item.name}><span className="cat-icon" aria-hidden="true">{item.icon}</span><span className="category-copy"><b>{item.name}</b><small>{item.description}</small></span><span className="arrow" aria-hidden="true">↗</span></a>)}</div></section>
    <BackToTopButton />
  </main>;
}
