
const photoInput = document.getElementById("photoInput");
const uploadArea = document.getElementById("uploadArea");
const preview = document.getElementById("preview");
const uploadPlaceholder = document.getElementById("uploadPlaceholder");
const analyzeBtn = document.getElementById("analyzeBtn");
const resetBtn = document.getElementById("resetBtn");
const errorMessage = document.getElementById("errorMessage");
const emptyState = document.getElementById("emptyState");
const loadingState = document.getElementById("loadingState");
const results = document.getElementById("results");
const downloadBtn = document.getElementById("downloadBtn");

let selectedFile = null;
let latestReport = null;
let previewUrl = null;
let isAnalyzing = false;


// Handle photo selection
photoInput.addEventListener("change", function () {
    handleFile(this.files[0]);
});


// Drag and drop functionality
uploadArea.addEventListener("dragover", function (event) {
    event.preventDefault();
    uploadArea.classList.add("dragover");
});

uploadArea.addEventListener("dragleave", function () {
    uploadArea.classList.remove("dragover");
});

uploadArea.addEventListener("drop", function (event) {
    event.preventDefault();
    uploadArea.classList.remove("dragover");

    if (!isAnalyzing) {
        handleFile(event.dataTransfer.files[0]);
    }
});


// Validate and preview the image
function handleFile(file) {

    if (!file || isAnalyzing) return;

    errorMessage.textContent = "";

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        errorMessage.textContent =
            "Please select a JPG, PNG or WEBP image.";
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        errorMessage.textContent =
            "Photo must be smaller than 10 MB.";
        return;
    }

    selectedFile = file;
    latestReport = null;

    if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
    }

    previewUrl = URL.createObjectURL(file);
    preview.src = previewUrl;

    preview.hidden = false;
    uploadPlaceholder.hidden = true;

    document.getElementById("fileName").textContent =
        file.name;

    analyzeBtn.disabled = false;
    resetBtn.hidden = false;

    results.hidden = true;
    emptyState.hidden = false;
}


// Send photo to Flask backend
analyzeBtn.addEventListener("click", async function () {

    if (!selectedFile || isAnalyzing) return;

    isAnalyzing = true;
    errorMessage.textContent = "";

    analyzeBtn.disabled = true;
    photoInput.disabled = true;
    resetBtn.disabled = true;

    analyzeBtn.textContent = "Analyzing...";

    emptyState.hidden = true;
    results.hidden = true;
    loadingState.hidden = false;

    const formData = new FormData();
    formData.append("photo", selectedFile);

    try {

        const response = await fetch("/analyze", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "Analysis failed."
            );
        }

        latestReport = data;
        displayResults(data);

    } catch (error) {

        errorMessage.textContent = error.message;
        emptyState.hidden = false;

    } finally {

        isAnalyzing = false;
        loadingState.hidden = true;

        analyzeBtn.disabled = false;
        photoInput.disabled = false;
        resetBtn.disabled = false;

        analyzeBtn.textContent = "Analyze my photo";
    }
});


// Display the analysis report
function displayResults(data) {

    document.getElementById("scoreValue").textContent =
        Number(data.score).toFixed(1);

    document.getElementById("scoreCircle")
        .style.setProperty(
            "--progress",
            `${data.score * 10}%`
        );

    const verdict = document.getElementById("verdict");

    verdict.textContent = data.verdict;

    verdict.className =
    data.verdict === "Meets profile photo quality criteria"
        ? "verdict good"
        : "verdict improve";

    const factors = document.getElementById("factors");

    factors.replaceChildren();

    Object.entries(data.factors).forEach(([name, score]) => {

        const factor = document.createElement("div");
        factor.className = "factor";

        const label = document.createElement("div");
        label.className = "factor-label";

        const factorName = document.createElement("span");
        factorName.textContent = name;

        const factorScore = document.createElement("strong");
        factorScore.textContent = `${score}/10`;

        label.append(factorName, factorScore);

        const track = document.createElement("div");
        track.className = "progress-track";

        const fill = document.createElement("div");
        fill.className = "progress-fill";
        fill.style.width = `${score * 10}%`;

        track.appendChild(fill);
        factor.append(label, track);
        factors.appendChild(factor);
    });

    displayList("reasons", data.reasons);
    displayList("suggestions", data.suggestions);

    results.hidden = false;
}


// Create report list items
function displayList(id, items) {

    const list = document.getElementById(id);
    list.replaceChildren();

    items.forEach(item => {
        const li = document.createElement("li");
        li.textContent = item;
        list.appendChild(li);
    });
}


// Reset the application
resetBtn.addEventListener("click", function () {

    selectedFile = null;
    latestReport = null;

    photoInput.value = "";

    if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        previewUrl = null;
    }

    preview.removeAttribute("src");
    preview.hidden = true;
    uploadPlaceholder.hidden = false;

    document.getElementById("fileName").textContent = "";

    errorMessage.textContent = "";

    analyzeBtn.disabled = true;
    resetBtn.hidden = true;

    results.hidden = true;
    emptyState.hidden = false;
});


// Download sample analysis report
downloadBtn.addEventListener("click", function () {

    if (!latestReport) return;

    const data = latestReport;

    const report = [
        "DATEPE - PROFILE PHOTO ANALYSIS REPORT",
        "====================================",
        "",
        `Photo: ${selectedFile.name}`,
        `Rating: ${data.score}/10`,
        `Verdict: ${data.verdict}`,
        "",
        "QUALITY BREAKDOWN",
        ...Object.entries(data.factors).map(
            ([name, score]) => `${name}: ${score}/10`
        ),
        "",
        "WHY THIS RATING?",
        ...data.reasons.map(reason => `- ${reason}`),
        "",
        "HOW TO IMPROVE",
        ...data.suggestions.map(tip => `- ${tip}`),
        "",
        "DISCLAIMER",
        "This rating evaluates photo presentation, not personal appearance.",
        "Safety and authenticity are not verified."
    ].join("\n");

    const blob = new Blob([report], {
        type: "text/plain"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "DatePe_Analysis_Report.txt";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
});
// ==========================================
// THREE-PHOTO COMPARISON
// ==========================================

const compareBtn = document.getElementById("compareBtn");
const compareResetBtn = document.getElementById("compareResetBtn");
const compareError = document.getElementById("compareError");
const compareLoading = document.getElementById("compareLoading");

const comparisonRecommendation =
    document.getElementById("comparisonRecommendation");

let compareFiles = [null, null, null];
let compareUrls = [null, null, null];
let isComparing = false;


// Handle comparison photo selection
for (let i = 0; i < 3; i++) {

    const input = document.getElementById(
        `comparePhoto${i + 1}`
    );

    input.addEventListener("change", function () {

        if (isComparing) return;

        const file = this.files[0];

        if (!file) return;

        compareError.textContent = "";

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {

            compareError.textContent =
                `Photo ${i + 1}: Please select a JPG, PNG or WEBP image.`;

            this.value = "";
            return;
        }

        if (file.size > 10 * 1024 * 1024) {

            compareError.textContent =
                `Photo ${i + 1} must be 10 MB or smaller.`;

            this.value = "";
            return;
        }

        compareFiles[i] = file;

        if (compareUrls[i]) {
            URL.revokeObjectURL(compareUrls[i]);
        }

        compareUrls[i] = URL.createObjectURL(file);

        const image = document.getElementById(
            `comparePreview${i + 1}`
        );

        image.src = compareUrls[i];
        image.hidden = false;

        document.getElementById(
            `comparePlaceholder${i + 1}`
        ).hidden = true;

        document.getElementById(
            `compareFileName${i + 1}`
        ).textContent = file.name;

        clearComparisonResults();

        compareBtn.disabled =
            !compareFiles.every(file => file !== null);

        compareResetBtn.hidden = false;
    });
}


// Clear previous comparison results
function clearComparisonResults() {

    for (let i = 1; i <= 3; i++) {

        const result = document.getElementById(
            `compareResult${i}`
        );

        result.hidden = true;
        result.replaceChildren();

        result.closest(".comparison-card")
            .classList.remove("best-photo");
    }

    comparisonRecommendation.hidden = true;
    comparisonRecommendation.textContent = "";
    comparisonRecommendation.classList.remove("no-match");
}


// Send three photos to Flask backend
compareBtn.addEventListener("click", async function () {

    if (isComparing || !compareFiles.every(Boolean)) {
        return;
    }

    isComparing = true;

    compareError.textContent = "";
    clearComparisonResults();

    compareBtn.disabled = true;
    compareResetBtn.disabled = true;

    compareBtn.textContent = "Comparing...";
    compareLoading.hidden = false;

    document.querySelectorAll(".compare-input")
        .forEach(input => input.disabled = true);

    const formData = new FormData();

    compareFiles.forEach(file => {
        formData.append("photos", file);
    });

    try {

        const response = await fetch("/compare", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "Comparison failed."
            );
        }

        displayComparisonResults(data);

    } catch (error) {

        compareError.textContent = error.message;

    } finally {

        isComparing = false;

        compareLoading.hidden = true;
        compareBtn.disabled = false;
        compareResetBtn.disabled = false;

        compareBtn.textContent = "Compare my photos";

        document.querySelectorAll(".compare-input")
            .forEach(input => input.disabled = false);
    }
});


// Display individual scores and best photo
function displayComparisonResults(data) {

    data.reports.forEach(report => {

        const result = document.getElementById(
            `compareResult${report.photo_number}`
        );

        const card = result.closest(".comparison-card");

        result.replaceChildren();

        const isBest = data.best_photo &&
            data.best_photo.photo_number === report.photo_number;

        if (isBest) {

            card.classList.add("best-photo");

            const badge = document.createElement("div");

            badge.className = "best-badge";
            badge.textContent = "★ Best choice";

            result.appendChild(badge);
        }

        const score = document.createElement("div");

        score.className = "compare-score";

        score.textContent =
            `${Number(report.score).toFixed(1)}/10`;

        result.appendChild(score);

        const verdict = document.createElement("div");

        verdict.textContent = report.verdict;

        verdict.className =
            report.verdict === "Meets profile photo quality criteria"
                ? "verdict good"
                : "verdict improve";

        result.appendChild(verdict);


        // Display quality breakdown
        Object.entries(report.factors).forEach(
            ([name, value]) => {

                const factor = document.createElement("div");
                factor.className = "factor";

                const label = document.createElement("div");
                label.className = "factor-label";

                const factorName = document.createElement("span");
                factorName.textContent = name;

                const factorScore = document.createElement("strong");
                factorScore.textContent = `${value}/10`;

                label.append(factorName, factorScore);

                const track = document.createElement("div");
                track.className = "progress-track";

                const fill = document.createElement("div");
                fill.className = "progress-fill";
                fill.style.width = `${value * 10}%`;

                track.appendChild(fill);
                factor.append(label, track);

                result.appendChild(factor);
            }
        );

        result.hidden = false;
    });


    // Display final recommendation
    comparisonRecommendation.textContent =
        data.recommendation;

    comparisonRecommendation.classList.toggle(
        "no-match",
        !data.best_photo
    );

    comparisonRecommendation.hidden = false;
}


// Reset comparison section
compareResetBtn.addEventListener("click", function () {

    if (isComparing) return;

    compareFiles = [null, null, null];

    for (let i = 0; i < 3; i++) {

        if (compareUrls[i]) {
            URL.revokeObjectURL(compareUrls[i]);
        }

        compareUrls[i] = null;

        document.getElementById(
            `comparePhoto${i + 1}`
        ).value = "";

        const image = document.getElementById(
            `comparePreview${i + 1}`
        );

        image.removeAttribute("src");
        image.hidden = true;

        document.getElementById(
            `comparePlaceholder${i + 1}`
        ).hidden = false;

        document.getElementById(
            `compareFileName${i + 1}`
        ).textContent = "";
    }

    clearComparisonResults();

    compareError.textContent = "";
    compareBtn.disabled = true;
    compareResetBtn.hidden = true;
});
