use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};

use crate::models::Project;

pub async fn index() -> laravel::Result<Page> {
    head::merge(Head::new().title("Proyek").description(
        "Daftar proyek pelajar Athaa Debian di bidang presentasi, desain Canva, dasar Python, dan kerja tim.",
    ));

    let projects = Project::query()
        .order_by(Project::sort_order.asc())
        .order_by(Project::id.asc())
        .get()
        .await?;

    Ok(inertia::render("Projects/Index", props! { projects }))
}

pub async fn show(project: Project) -> laravel::Result<Page> {
    head::merge(Head::new().title(&project.title).description(&project.summary));

    let related_projects = Project::query()
        .filter(Project::id.ne(project.id))
        .order_by(Project::sort_order.asc())
        .order_by(Project::id.asc())
        .limit(3)
        .get()
        .await?;

    Ok(inertia::render(
        "Projects/Show",
        props! { project, relatedProjects => related_projects },
    ))
}
