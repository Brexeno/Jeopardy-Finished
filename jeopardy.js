const NUM_CATEGORIES = 6;
const NUM_QUESTIONS_PER_CAT = 5;
const API_BASE_URL = "https://projects.springboard.com/jeopardy/api";

// categories is the main data structure for the app
let categories = [];

/** Get NUM_CATEGORIES random category IDs from API */
async function getCategoryIds() {
    const res = await axios.get(
        `${API_BASE_URL}/categories?count=100`
    );

    const randomCategories = _.sampleSize(res.data, NUM_CATEGORIES);
    return randomCategories.map(cat => cat.id);
}

/** Get category data and 5 random clues */
async function getCategory(catId) {
    const res = await axios.get(
        `https://rithm-jeopardy.herokuapp.com/api/category?id=${catId}`
    );

    const category = res.data;

    const clues = _.sampleSize(category.clues, NUM_QUESTIONS_PER_CAT)
        .map(clue => ({
            question: clue.question,
            answer: clue.answer,
            showing: null
        }));

    return {
        title: category.title,
        clues
    };
}

/** Fill the HTML table#jeopardy */
async function fillTable() {
    const $table = $("#jeopardy");
    $table.empty();

    // Create table header
    const $thead = $("<thead>");
    const $headerRow = $("<tr>");

    for (let cat of categories) {
        $headerRow.append(`<th class='category-title'>${cat.title}</th>`);
    }

    $thead.append($headerRow);
    $table.append($thead);

    // Create table body
    const $tbody = $("<tbody>");

    for (let row = 0; row < NUM_QUESTIONS_PER_CAT; row++) {
        const $tr = $("<tr>");

        for (let col = 0; col < NUM_CATEGORIES; col++) {
            const $td = $("<td>")
                .html("<img src='question-circle.svg' />")
                .attr("data-cat", col)
                .attr("data-clue", row);

            $tr.append($td);
        }

        $tbody.append($tr);
    }

    $table.append($tbody);
}

/** Handle clicking on a clue */
function handleClick(evt) {
    const $td = $(evt.target).closest("td");

    const catIdx = $td.data("cat");
    const clueIdx = $td.data("clue");

    if (catIdx === undefined) return;

    const clue = categories[catIdx].clues[clueIdx];

    if (clue.showing === null) {
        $td.text(clue.question);
        clue.showing = "question";
    }
    else if (clue.showing === "question") {
        $td.text(clue.answer);
        clue.showing = "answer";
        $td.addClass('answered')
    }
}

/** Show loading state */
function showLoadingView() {
    $("#start").text("Loading...");
    $('.loader').removeClass('hidden')
    $('.loader').addClass('d-block')
    $('table').addClass('hidden')
}

/** Hide loading state */
function hideLoadingView() {
    $("#start").text("Restart");
    $('.loader').addClass('hidden')
    $('table').removeClass('hidden')


}

/** Start or restart game */
async function setupAndStart() {
    showLoadingView();

    categories = [];

    const catIds = await getCategoryIds();

    for (let id of catIds) {
        const category = await getCategory(id);
        categories.push(category);
    }

    await fillTable();
    hideLoadingView();
}

/** Event listeners */

// Start / Restart button
$("#start").on("click", setupAndStart);

// Click on clues
$(document).on("click", "#jeopardy td", handleClick);
