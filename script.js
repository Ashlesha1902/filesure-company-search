/* =========================================
   FILESURE — COMPANY SEARCH
   CSV loading, hybrid search, filters, ranking
   ========================================= */

"use strict";

const CSV_PATH = "data/companies.csv";
const PAGE_SIZE = 10;
const MAX_QUERY_LENGTH = 100;
const FUZZY_THRESHOLD = 0.35;
const SEARCH_DEBOUNCE_MS = 180;

const REQUIRED_COLUMNS = [
    "company_number",
    "name",
    "old_name",
    "state",
    "incorporated",
    "status",
    "paid_up_capital_inr"
];

let companies = [];
let companyFuse = null;
let currentPage = 1;
let searchTimer = null;
let dataLoaded = false;
let fuzzySearchAvailable = false;

const searchInput = document.getElementById("searchInput");
const stateFilter = document.getElementById("stateFilter");
const statusFilter = document.getElementById("statusFilter");
const resultsContainer = document.getElementById("resultsContainer");
const resultCount = document.getElementById("resultCount");
const clearBtn = document.getElementById("clearBtn");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");
const datasetStatus = document.getElementById("datasetStatus");

/* ---------- Normalisation helpers ---------- */

function normaliseText(value) {
    return String(value ?? "")
        .normalize("NFKC")
        .trim()
        .toLocaleLowerCase("en-IN")
        .replace(/\s+/g, " ");
}

function normaliseName(value) {
    return normaliseText(value)
        .replace(/[^\p{L}\p{N}]+/gu, " ")
        .trim()
        .replace(/\s+/g, " ");
}

function normaliseCIN(value) {
    return String(value ?? "")
        .normalize("NFKC")
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "");
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

/* ---------- CSV loading and validation ---------- */

function showMessage(title, description, type = "empty") {
    resultsContainer.innerHTML = `
        <div class="${type === "error" ? "error-state" : "initial-state"}">
            <div class="initial-icon" aria-hidden="true">${type === "error" ? "!" : "⌕"}</div>
            <h3>${escapeHTML(title)}</h3>
            <p>${escapeHTML(description)}</p>
        </div>
    `;
}

function loadCompanies() {
    if (!window.Papa) {
        showMessage(
            "CSV parser unavailable",
            "PapaParse could not be loaded. Check your internet connection and reload the page.",
            "error"
        );
        resultCount.textContent = "Library loading failed";
        datasetStatus.textContent = "Unavailable";
        return;
    }

    Papa.parse(CSV_PATH, {
        download: true,
        header: true,
        skipEmptyLines: "greedy",
        dynamicTyping: false,

        complete: function (results) {
            const headers = results.meta?.fields ?? [];
            const missingColumns = REQUIRED_COLUMNS.filter(
                column => !headers.includes(column)
            );

            if (missingColumns.length > 0) {
                console.error("CSV is missing required columns:", missingColumns);
                showMessage(
                    "The company dataset has an unexpected format",
                    `Missing required columns: ${missingColumns.join(", ")}`,
                    "error"
                );
                resultCount.textContent = "Dataset format error";
                datasetStatus.textContent = "Dataset error";
                return;
            }

            if (results.errors?.length) {
                console.warn("CSV parsing warnings:", results.errors);
            }

            companies = results.data
                .map((row, index) => ({
                    company_number: String(row.company_number ?? "").trim(),
                    name: String(row.name ?? "").trim(),
                    old_name: String(row.old_name ?? "").trim(),
                    state: String(row.state ?? "").trim(),
                    incorporated: String(row.incorporated ?? "").trim(),
                    status: String(row.status ?? "").trim(),
                    paid_up_capital_inr: String(row.paid_up_capital_inr ?? "").trim(),
                    sourceIndex: index
                }))
                .filter(company => company.company_number && company.name);

            if (companies.length === 0) {
                showMessage(
                    "No valid company records found",
                    "The CSV loaded, but it did not contain usable company records.",
                    "error"
                );
                resultCount.textContent = "0 companies";
                datasetStatus.textContent = "No records";
                return;
            }

            const duplicateCINs = findDuplicateCINs(companies);
            if (duplicateCINs.length) {
                console.warn("Duplicate company registration numbers found:", duplicateCINs);
            }

            fuzzySearchAvailable = buildSearchIndex();
            populateFilters();
            dataLoaded = true;

            datasetStatus.textContent = fuzzySearchAvailable
                ? `${companies.length.toLocaleString("en-IN")} records loaded`
                : `${companies.length.toLocaleString("en-IN")} records loaded · typo search unavailable`;
            resultCount.textContent = "Search or select a filter to view companies";

            renderCurrentView();

            if (results.errors?.length) {
                console.warn(
                    `${results.errors.length} CSV parsing issue(s) were reported. Valid rows were loaded; inspect the console.`
                );
            }
        },

        error: function (error) {
            console.error("Unable to load company CSV:", error);
            showMessage(
                "Unable to load company information",
                "Check that data/companies.csv exists and that the site is running through a local web server.",
                "error"
            );
            resultCount.textContent = "Loading failed";
            datasetStatus.textContent = "Load failed";
        }
    });
}

function findDuplicateCINs(records) {
    const seen = new Set();
    const duplicates = new Set();

    records.forEach(company => {
        const cin = normaliseCIN(company.company_number);
        if (seen.has(cin)) duplicates.add(cin);
        seen.add(cin);
    });

    return [...duplicates];
}

/* ---------- Fuse.js index ---------- */

function buildSearchIndex() {
    if (!window.Fuse) {
        console.error("Fuse.js could not be loaded. Exact, partial and CIN search remain available.");
        companyFuse = null;
        return false;
    }

    companyFuse = new Fuse(companies, {
        keys: [
            { name: "name", weight: 0.65 },
            { name: "old_name", weight: 0.35 }
        ],
        threshold: FUZZY_THRESHOLD,
        ignoreLocation: true,
        minMatchCharLength: 2,
        includeScore: true,
        includeMatches: true,
        shouldSort: true,
        isCaseSensitive: false
    });
    return true;
}

/* ---------- Filter dropdowns ---------- */

function populateFilters() {
    const states = [...new Set(companies.map(company => company.state).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b, "en"));

    const statuses = [...new Set(companies.map(company => company.status).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b, "en"));

    appendOptions(stateFilter, states);
    appendOptions(statusFilter, statuses);

    stateFilter.disabled = false;
    statusFilter.disabled = false;
}

function appendOptions(selectElement, values) {
    const fragment = document.createDocumentFragment();

    values.forEach(value => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = value;
        fragment.appendChild(option);
    });

    selectElement.appendChild(fragment);
}

/* ---------- Hybrid search and ranking ---------- */

/*
 * Ranking categories:
 * 0 exact CIN
 * 1 exact current company name
 * 2 exact previous company name
 * 3 partial current company name
 * 4 partial previous company name
 * 5 partial CIN
 * 6 approximate current company name
 * 7 approximate previous company name
 */

function getSearchMatches(query) {
    const cleanQuery = normaliseText(query);

    if (!cleanQuery) return [];

    const nameQuery = normaliseName(cleanQuery);
    const cinQuery = normaliseCIN(cleanQuery);
    const bestMatchByCIN = new Map();

    function addCandidate(company, rank, matchType, score = 0) {
        const cin = company.company_number;
        const candidate = { company, rank, matchType, score };

        const existing = bestMatchByCIN.get(cin);
        if (
            !existing ||
            rank < existing.rank ||
            (rank === existing.rank && score < existing.score)
        ) {
            bestMatchByCIN.set(cin, candidate);
        }
    }

    // Deterministic matching is used for CINs and exact/partial names.
    companies.forEach(company => {
        const currentName = normaliseName(company.name);
        const previousName = normaliseName(company.old_name);
        const companyCIN = normaliseCIN(company.company_number);

        if (cinQuery && companyCIN === cinQuery) {
            addCandidate(company, 0, "Exact registration number match");
        } else if (currentName && currentName === nameQuery) {
            addCandidate(company, 1, "Exact current name match");
        } else if (previousName && previousName === nameQuery) {
            addCandidate(company, 2, "Exact previous name match");
        } else if (nameQuery && currentName.includes(nameQuery)) {
            addCandidate(company, 3, "Current name match");
        } else if (nameQuery && previousName.includes(nameQuery)) {
            addCandidate(company, 4, "Previous name match");
        } else if (cinQuery && companyCIN.includes(cinQuery)) {
            addCandidate(company, 5, "Registration number match");
        }
    });

    // Fuzzy matching is applied to the complete query, not individual tokens.
    // Registration numbers are deliberately excluded from fuzzy matching.
    if (fuzzySearchAvailable && companyFuse && nameQuery.length >= 2) {
        const fuzzyResults = companyFuse.search(cleanQuery);

        fuzzyResults.forEach(result => {
            const matchedKeys = (result.matches ?? []).map(match => match.key);
            const matchedCurrentName = matchedKeys.includes("name");
            const matchedPreviousName = matchedKeys.includes("old_name");

            if (!matchedCurrentName && !matchedPreviousName) return;

            if (matchedCurrentName) {
                addCandidate(
                    result.item,
                    6,
                    "Approximate current name match",
                    result.score ?? 1
                );
            } else {
                addCandidate(
                    result.item,
                    7,
                    "Approximate previous name match",
                    result.score ?? 1
                );
            }
        });
    }

    return [...bestMatchByCIN.values()].sort((a, b) => {
        if (a.rank !== b.rank) return a.rank - b.rank;
        if (a.score !== b.score) return a.score - b.score;
        return a.company.sourceIndex - b.company.sourceIndex;
    });
}

/* ---------- Filtering ---------- */

function getVisibleCompanies() {
    const query = searchInput.value.trim();
    const selectedState = stateFilter.value;
    const selectedStatus = statusFilter.value;

    let matches;

    if (query) {
        matches = getSearchMatches(query);
    } else {
        // Browsing without a query is allowed only when a filter is selected.
        if (!selectedState && !selectedStatus) return [];
        matches = companies.map(company => ({
            company,
            rank: 99,
            matchType: "Directory record",
            score: 0
        }));
    }

    return matches.filter(item => {
        const stateMatches = !selectedState || item.company.state === selectedState;
        const statusMatches = !selectedStatus || item.company.status === selectedStatus;
        return stateMatches && statusMatches;
    });
}

/* ---------- Rendering ---------- */

function renderCurrentView() {
    if (!dataLoaded) return;

    const query = searchInput.value.trim();

    if (query.length > MAX_QUERY_LENGTH) {
        resultCount.textContent = "Search query is too long";
        showMessage(
            "Search is too long",
            `Please enter ${MAX_QUERY_LENGTH} characters or fewer.`
        );
        return;
    }

    const visibleItems = getVisibleCompanies();
    const totalResults = visibleItems.length;
    const totalPages = Math.ceil(totalResults / PAGE_SIZE);

    if (totalPages > 0 && currentPage > totalPages) {
        currentPage = totalPages;
    }

    if (totalPages === 0) currentPage = 1;

    if (!query && !stateFilter.value && !statusFilter.value) {
        resultCount.textContent = "Search or select a filter to view companies";
        showMessage(
            "Start with a company search",
            "Enter a company name, previous name or registration number. You can also select a state or status to browse records."
        );
        return;
    }

    resultCount.textContent =
        `${totalResults.toLocaleString("en-IN")} ${totalResults === 1 ? "company" : "companies"} found`;

    if (totalResults === 0) {
        showMessage(
            "No matching companies found",
            "Try checking the spelling, using fewer words, searching a previous name, or clearing one of the filters."
        );
        return;
    }

    const startIndex = (currentPage - 1) * PAGE_SIZE;
    const pageItems = visibleItems.slice(startIndex, startIndex + PAGE_SIZE);

    resultsContainer.innerHTML = pageItems.map(item => renderCompanyCard(item)).join("");

    if (totalPages > 1) {
        resultsContainer.insertAdjacentHTML(
            "beforeend",
            renderPagination(currentPage, totalPages)
        );

        document.getElementById("previousPageBtn")
            ?.addEventListener("click", () => changePage(currentPage - 1));

        document.getElementById("nextPageBtn")
            ?.addEventListener("click", () => changePage(currentPage + 1));
    }
}

function renderCompanyCard(item) {
    const company = item.company;
    const statusClass = getStatusClass(company.status);

    return `
        <article class="company-card">
            <div class="company-top">
                <div class="company-heading">
                    <h3>${escapeHTML(company.name)}</h3>
                    <p class="company-number">CIN: ${escapeHTML(company.company_number)}</p>
                </div>
                <span class="status-badge status-${statusClass}">
                    ${escapeHTML(company.status || "Status unavailable")}
                </span>
            </div>

            <div class="company-details">
                <div class="company-detail">
                    <span class="detail-label">Registered state</span>
                    <strong>${escapeHTML(company.state || "Not available")}</strong>
                </div>
                <div class="company-detail">
                    <span class="detail-label">Incorporation date</span>
                    <strong>${escapeHTML(formatDate(company.incorporated))}</strong>
                </div>
                <div class="company-detail">
                    <span class="detail-label">Paid-up capital</span>
                    <strong>${escapeHTML(formatCurrency(company.paid_up_capital_inr))}</strong>
                </div>
            </div>

            ${company.old_name ? `
                <div class="old-name">
                    <span class="old-name-label">Previous registered name:</span>
                    <span>${escapeHTML(company.old_name)}</span>
                </div>
            ` : ""}

            <div class="match-note">${escapeHTML(item.matchType)}</div>
        </article>
    `;
}

function getStatusClass(status) {
    const value = normaliseText(status);

    if (value === "active") return "active";
    if (value === "strike off") return "strike-off";
    if (value === "amalgamated") return "amalgamated";
    if (value === "under liquidation") return "liquidation";
    return "other";
}

function formatCurrency(value) {
    if (value === "" || value == null) return "Not available";

    const amount = Number(value);
    if (!Number.isFinite(amount)) return "Not available";

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(amount);
}

function formatDate(value) {
    if (!value) return "Not available";

    // The supplied dataset uses YYYY-MM-DD. Construct a local date to avoid
    // timezone shifts when displaying date-only values.
    const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return value;

    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    }).format(date);
}

function renderPagination(page, totalPages) {
    return `
        <nav class="pagination" aria-label="Company result pages">
            <button id="previousPageBtn" type="button" ${page === 1 ? "disabled" : ""} aria-label="Previous page">
                Previous
            </button>
            <span>Page ${page} of ${totalPages}</span>
            <button id="nextPageBtn" type="button" ${page === totalPages ? "disabled" : ""} aria-label="Next page">
                Next
            </button>
        </nav>
    `;
}

function changePage(page) {
    currentPage = page;
    renderCurrentView();

    document.getElementById("results-heading")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------- Event listeners ---------- */

searchInput.addEventListener("input", () => {
    currentPage = 1;
    window.clearTimeout(searchTimer);

    searchTimer = window.setTimeout(() => {
        renderCurrentView();
    }, SEARCH_DEBOUNCE_MS);
});

stateFilter.addEventListener("change", () => {
    currentPage = 1;
    renderCurrentView();
});

statusFilter.addEventListener("change", () => {
    currentPage = 1;
    renderCurrentView();
});

clearBtn.addEventListener("click", () => {
    searchInput.value = "";
    stateFilter.value = "";
    statusFilter.value = "";
    currentPage = 1;
    window.clearTimeout(searchTimer);
    renderCurrentView();
    searchInput.focus();
});

resetFiltersBtn.addEventListener("click", () => {
    stateFilter.value = "";
    statusFilter.value = "";
    currentPage = 1;
    renderCurrentView();
});

/* ---------- Start application ---------- */

loadCompanies();
