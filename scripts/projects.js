const github_username = "KeatenCavill";

const featured_projects = [
    {
        title: "Centerville Digital Brochure",
        description: "A small digital brochure made for Centerville Public School in Sand Coulee, Montana. The site was designed to be easy to open from a QR code and simple to use on phones.",
        repo: "https://github.com/KeatenCavill/Cville-app",
        live: "https://keatencavill.github.io/Cville-app/",
        languages: ["HTML"],
        categories: ["Web App"]
    },

    {
        title: "Terminal-Cant-Hurt-You",
        description: "CSCI 258 Final Project: A terminal-based learning tool to help teach users basic command line skills like CD, MKDIR, LS, and more.",
        repo: "https://github.com/hypercomrade/terminal-cant-hurt-you",
        live: "",
        languages: ["JavaScript", "CSS", "HTML", "Python"],
        categories: ["Web App"]
    },

    {
        title: "Insect Inspect",
        description: "MART 220 Serious Games Project. This game was made with the UM Media Arts Department and the Missoula Insectarium to help people identify the difference between flies, bees, and wasps.",
        repo: "https://github.com/MC-amp/Serious-Games",
        live: "https://universityofmontana.itch.io/insect-inspect",
        languages: ["C#", "Unity"],
        categories: ["Game"]
    }
];

let github_projects = [];
let all_projects = featured_projects;
let github_loaded = false;
let saved_scroll_position = 0;

const project_cards = document.querySelectorAll(".project-card");

const modal = document.querySelector("#project-modal");
const close_modal = document.querySelector("#close-modal");

const modal_title = document.querySelector("#modal-title");
const modal_description = document.querySelector("#modal-description");
const modal_languages = document.querySelector("#modal-languages");
const modal_category = document.querySelector("#modal-category");
const modal_links = document.querySelector("#modal-links");

const show_more_button = document.querySelector("#show-more");
const hide_more_button = document.querySelector("#hide-more");
const more_projects = document.querySelector("#more-projects");
const github_project_list = document.querySelector("#github-project-list");
const github_status = document.querySelector("#github-status");

let last_clicked_item = null;

function makeLanguageIcons(languages) {
    let shown = languages.slice(0, 3);

    if (languages.length > 3) {
        shown.push("etc.");
    }

    let html = "";

    shown.forEach(function (language) {
        html += `<span class="language-icon">${language}</span>`;
    });

    return html;
}

function makeCategoryIcons(categories) {
    let shown = categories.slice(0, 3);

    if (categories.length > 3) {
        shown.push("etc.");
    }

    let html = "";

    shown.forEach(function (category) {
        html += `<span class="category-badge" data-type="${category}">${category}</span>`;
    });

    return html;
}

function openProjectModal(index, clicked_item) {
    const project = all_projects[index];

    saved_scroll_position = window.scrollY;
    last_clicked_item = clicked_item;

    modal_title.textContent = project.title;
    modal_description.textContent = project.description;

    modal_languages.innerHTML = makeLanguageIcons(project.languages);
    modal_category.innerHTML = makeCategoryIcons(project.categories);

    modal_links.innerHTML = `
        <a href="${project.repo}" target="_blank">
            GitHub Repository
        </a>
    `;

    if (project.live !== "") {
        modal_links.innerHTML += `
            <a href="${project.live}" target="_blank">
                Live Site
            </a>
        `;
    }

    modal.style.position = "fixed";
    modal.style.top = "50%";
    modal.style.left = "50%";
    modal.style.transform = "translate(-50%, -50%)";

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    modal.showModal();

    window.scrollTo(0, saved_scroll_position);

    close_modal.focus({ preventScroll: true });
}

function closeProjectModal() {
    modal.close();

    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";

    window.scrollTo({
        top: saved_scroll_position,
        behavior: "instant"
    });

    if (last_clicked_item) {
        last_clicked_item.focus({ preventScroll: true });
    }
}

project_cards.forEach(function (card) {
    card.addEventListener("click", function () {
        const index = card.dataset.index;
        openProjectModal(index, card);
    });
});

close_modal.addEventListener("click", function () {
    closeProjectModal();
});

function convertGithubRepoToProject(repo) {
    return {
        title: repo.name,
        description: repo.description || "No description provided.",
        repo: repo.html_url,
        live: repo.homepage || "",
        languages: [repo.language || "Unknown"],
        categories: ["GitHub Repo"]
    };
}

function addGithubProjectsToPage() {
    github_project_list.innerHTML = "";

    if (github_projects.length === 0) {
        github_status.textContent = "No extra GitHub projects found.";
        return;
    }

    github_status.textContent = "";

    github_projects.forEach(function (project, index) {
        const project_index = featured_projects.length + index;

        const list_item = document.createElement("li");

        list_item.innerHTML = `
            <button class="project-list-item" data-index="${project_index}" type="button">
                <span class="github-title">${project.title}</span>
                <span class="github-language">${project.languages[0]}</span>
            </button>
        `;

        github_project_list.appendChild(list_item);
    });

    const project_list_items = document.querySelectorAll(".project-list-item");

    project_list_items.forEach(function (item) {
        item.addEventListener("click", function () {
            const index = item.dataset.index;
            openProjectModal(index, item);
        });
    });
}

async function getGithubProjects() {
    github_status.textContent = "Loading GitHub projects...";

    try {
        const response = await fetch(`https://api.github.com/users/${github_username}/repos?sort=updated&per_page=100`);

        if (!response.ok) {
            throw new Error("GitHub projects could not be loaded.");
        }

        const repos = await response.json();

        const featured_repo_links = featured_projects.map(function (project) {
            return project.repo.toLowerCase();
        });

        github_projects = repos
            .filter(function (repo) {
                return featured_repo_links.includes(repo.html_url.toLowerCase()) === false;
            })
            .filter(function (repo) {
                return repo.fork === false;
            })
            .map(convertGithubRepoToProject);

        all_projects = featured_projects.concat(github_projects);
        github_loaded = true;

        addGithubProjectsToPage();

    } catch (error) {
        github_status.textContent = "There was a problem loading GitHub projects.";
    }
}

show_more_button.addEventListener("click", function () {
    more_projects.hidden = false;
    show_more_button.style.display = "none";

    if (github_loaded === false) {
        getGithubProjects();
    }
});

hide_more_button.addEventListener("click", function () {
    more_projects.hidden = true;
    show_more_button.style.display = "inline-block";
});