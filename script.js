 let barChart, pieChart;

// MAIN ANALYZER
function analyzePaper() {
    let inputText = document.getElementById("inputText").value.toLowerCase();

    if (!inputText) {
        alert("Enter paper!");
        return;
    }

    let questionList = inputText.split("?");
    let totalQuestions = questionList.length - 1;

    let longQuestions = 0, shortQuestions = 0;

    questionList.forEach(q => {
        if (q.length > 120) longQuestions++;
        else if (q.trim() !== "") shortQuestions++;
    });

    // Difficulty
    let easy = 0, medium = 0, hard = 0;

    questionList.forEach(q => {
        if (q.includes("define") || q.includes("what")) easy++;
        else if (q.includes("explain") || q.includes("how")) medium++;
        else if (q.includes("why") || q.includes("analyze")) hard++;
    });

    // Subject Detection (FIXED)
    let subject = "General";

    if (inputText.includes("javascript") || inputText.includes("html") || inputText.includes("css")) {
        subject = "Web Development";
    }
    else if (inputText.includes("network") || inputText.includes("security")) {
        subject = "Computer Networks";
    }
    else if (inputText.includes("ecommerce") || inputText.includes("business")) {
        subject = "E-Commerce";
    }
    else if (inputText.includes("force") || inputText.includes("energy")) {
        subject = "Science";
    }

    // Marks
    let marks = (inputText.match(/\d+\s*marks/g) || []).length;

    // Suggestion
    let suggestion = "";
    if (hard > easy) suggestion = "Difficult";
    else if (medium > easy) suggestion = "Moderate";
    else suggestion = "Easy";

    // UI
    document.getElementById("dashboard").innerHTML = `
    <div class='card'>Total Questions: ${totalQuestions}</div>
    <div class='card'>Short Questions: ${shortQuestions}</div>
    <div class='card'>Long Questions: ${longQuestions}</div>
    <div class='card'>Easy: ${easy}</div>
    <div class='card'>Medium: ${medium}</div>
    <div class='card'>Hard: ${hard}</div>
    <div class='card'>Subject: ${subject}</div>
    <div class='card'>Marks Questions: ${marks}</div>
    <div class='card'>Level: ${suggestion}</div>
    `;

    // Destroy old charts
    if (barChart) barChart.destroy();
    if (pieChart) pieChart.destroy();

    // Bar Chart
    barChart = new Chart(document.getElementById('chart'), {
        type: 'bar',
        data: {
            labels: ['Short', 'Long', 'Easy', 'Medium', 'Hard'],
            datasets: [{
                label: 'Analysis',
                data: [shortQuestions, longQuestions, easy, medium, hard]
            }]
        }
    });

    // Pie Chart
    pieChart = new Chart(document.getElementById('pieChart'), {
        type: 'pie',
        data: {
            labels: ['Easy', 'Medium', 'Hard'],
            datasets: [{
                data: [easy, medium, hard]
            }]
        }
    });
}


// FILE HANDLING (FIXED PDF ISSUE)
document.getElementById("fileInput").addEventListener("change", async function (e) {
    let file = e.target.files[0];
    if (!file) return;

    // TXT FILE
    if (file.type === "text/plain") {
        let reader = new FileReader();
        reader.onload = e => {
            document.getElementById("inputText").value = e.target.result;
        };
        reader.readAsText(file);
    }

    // PDF FILE (FIXED ASYNC)
    else if (file.type === "application/pdf") {
        let reader = new FileReader();

        reader.onload = async function () {
            let typedarray = new Uint8Array(this.result);
            let pdf = await pdfjsLib.getDocument(typedarray).promise;

            let text = "";

            for (let i = 1; i <= pdf.numPages; i++) {
                let page = await pdf.getPage(i);
                let content = await page.getTextContent();

                content.items.forEach(item => {
                    text += item.str + " ";
                });
            }

            document.getElementById("inputText").value = text;
        };

        reader.readAsArrayBuffer(file);
    }

    else {
        alert("Only TXT and PDF supported!");
    }
});