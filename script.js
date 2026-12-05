
// Select HTML elements

const searchInput = document.getElementById("searchInput");
const domainFilter = document.getElementById("domainFilter");
const internshipList = document.getElementById("internshipList");
const resultCount = document.getElementById("resultCount");
const emptyState = document.getElementById("emptyState");
const errorState = document.getElementById("errorState");
const retryBtn = document.getElementById("retryBtn");
const filterForm = document.getElementById("filterForm");

// Store internship records

let internships = [];

// Load internship data from JSON file

async function loadInternships() {

    try {

        resultCount.textContent = "Loading internships...";
        internshipList.replaceChildren();

        emptyState.hidden = true;
        errorState.hidden = true;

        searchInput.disabled = true;
        domainFilter.disabled = true;

        const response = await fetch("./internships.json");

        if (!response.ok) {
            throw new Error("Unable to load data");
        }

        const data = await response.json();

        const requiredFields = [
            "title",
            "company",
            "domain",
            "location",
            "duration",
            "stipend",
            "description"
        ];

        if (
            !Array.isArray(data) ||
            !data.every(item =>
                item &&
                requiredFields.every(field =>
                    typeof item[field] === "string"
                )
            )
        ) {
            throw new Error("Invalid internship data");
        }

        internships = data;

        createDomainOptions();
        filterInternships();

    } catch (error) {

        internships = [];
        internshipList.replaceChildren();

        resultCount.textContent = "Internships unavailable";

        errorState.hidden = false;
        emptyState.hidden = true;

        console.error(error);

    } finally {

        searchInput.disabled = false;
        domainFilter.disabled = false;
    }
}

// Generate domain filter options

function createDomainOptions() {

    domainFilter.replaceChildren(
        new Option("All Domains", "all")
    );

    const domains = [
        ...new Set(
            internships.map(internship => internship.domain)
        )
    ].sort();

    domains.forEach(domain => {

        const option = document.createElement("option");

        option.value = domain;
        option.textContent = domain;

        domainFilter.appendChild(option);
    });
}

// Helper function to create HTML elements

function createElement(tag, className, text) {

    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

// Create reusable internship cards

function createInternshipCard(internship) {

    const card = createElement(
        "article",
        "internship-card"
    );

    const companyIcon = createElement(
        "div",
        "company-icon",
        internship.company.charAt(0).toUpperCase()
    );

    companyIcon.setAttribute("aria-hidden", "true");

    const domain = createElement(
        "span",
        "domain-tag",
        internship.domain
    );

    const title = createElement(
        "h3",
        "",
        internship.title
    );

    const company = createElement(
        "p",
        "company-name",
        internship.company
    );

    const location = createElement(
        "p",
        "card-info",
        "Location: " + internship.location
    );

    const duration = createElement(
        "p",
        "card-info",
        "Duration: " + internship.duration
    );

    const stipend = createElement(
        "p",
        "stipend",
        internship.stipend
    );

    const details = createElement(
        "details",
        "card-details"
    );

    const summary = createElement(
        "summary",
        "",
        "View Details"
    );

    summary.setAttribute(
        "aria-label",
        "View details for " + internship.title
    );

    const description = createElement(
        "p",
        "",
        internship.description
    );

    details.append(summary, description);

    card.append(
        companyIcon,
        domain,
        title,
        company,
        location,
        duration,
        stipend,
        details
    );

    return card;
}

// Display internship cards

function renderInternships(records) {

    internshipList.replaceChildren();

    resultCount.textContent =
        `Showing ${records.length} of ${internships.length} internships`;

    emptyState.hidden = records.length !== 0;

    records.forEach(internship => {

        const card = createInternshipCard(internship);

        internshipList.appendChild(card);
    });
}

// Search and filter internships

function filterInternships() {

    if (!errorState.hidden) {
        return;
    }

    const searchText =
        searchInput.value.toLowerCase().trim();

    const selectedDomain = domainFilter.value;

    const filteredInternships = internships.filter(internship => {

        const searchableText = [
            internship.title,
            internship.company,
            internship.domain,
            internship.location
        ].join(" ").toLowerCase();

        const matchesSearch =
            searchableText.includes(searchText);

        const matchesDomain =
            selectedDomain === "all" ||
            internship.domain === selectedDomain;

        return matchesSearch && matchesDomain;
    });

    renderInternships(filteredInternships);
}

// Search event

searchInput.addEventListener(
    "input",
    filterInternships
);

// Domain filter event

domainFilter.addEventListener(
    "change",
    filterInternships
);

// Prevent form submission

filterForm.addEventListener("submit", event => {
    event.preventDefault();
});

// Reset filters

filterForm.addEventListener("reset", event => {

    event.preventDefault();

    searchInput.value = "";
    domainFilter.value = "all";

    filterInternships();
});

// Retry button

retryBtn.addEventListener("click", loadInternships);

// Load internships when website starts

loadInternships();
