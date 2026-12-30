

async function scanURL() {
    const url = document.getElementById("urlInput").value.trim();
    const result = document.getElementById("result");

    if (url === "") {
        result.innerHTML = "Please enter a URL!";
        return;
    }

    result.innerHTML = "Scanning...";

    try {
        const response = await fetch("/scan", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ url: url })
        });

        const data = await response.json();

        if (!response.ok) {
            result.innerHTML = data.error || "Something went wrong!";
            return;
        }

        result.innerHTML = "";

        const heading = document.createElement("h3");
        heading.textContent = data.result;

        result.appendChild(heading);

        // Result color
        result.classList.remove("warning-result", "safe-result");

        if (data.result === "Potentially Suspicious") {
            heading.style.color = "red";
            result.classList.add("warning-result");
        } else {
            heading.style.color = "green";
            result.classList.add("safe-result");
        }

        // Display reasons
        if (data.reasons.length > 0) {
            const reasonTitle = document.createElement("p");
            reasonTitle.textContent = "Reasons:";
            result.appendChild(reasonTitle);

            const reasonList = document.createElement("ul");

            data.reasons.forEach(function(reason) {
                const item = document.createElement("li");
                item.textContent = reason;
                reasonList.appendChild(item);
            });

            result.appendChild(reasonList);
        }

        // Save URL in scan history
        const historyList = document.getElementById("historyList");

        const historyItem = document.createElement("li");
       const scanTime = new Date().toLocaleString();

historyItem.textContent = url + " - " + data.result + " - " + scanTime;
        // Remove empty message
        const emptyMessage = document.getElementById("emptyMessage");

        if (emptyMessage) {
            emptyMessage.remove();
        }

        historyList.prepend(historyItem);
        const totalScans = document.getElementById("totalScans");

let count = Number(totalScans.textContent);

count++;

totalScans.textContent = count;
// Update Safe and Suspicious counts
const safeCount = document.getElementById("safeCount");
const suspiciousCount = document.getElementById("suspiciousCount");

if (data.result === "Potentially Suspicious") {
    suspiciousCount.textContent =
        Number(suspiciousCount.textContent) + 1;
} else {
    safeCount.textContent =
        Number(safeCount.textContent) + 1;
}

    } catch (error) {
        result.innerHTML = "Unable to connect to server!";
    }
}


// Clear scan result
function clearResult() {
    document.getElementById("urlInput").value = "";

    const result = document.getElementById("result");
    result.innerHTML = "";
    result.style.color = "";

    result.classList.remove("warning-result", "safe-result");
}


// Clear scan history
function clearHistory() {
    const historyList = document.getElementById("historyList");

    historyList.innerHTML =
        '<li id="emptyMessage">No scan history yet.</li>';
}
function downloadReport() {
    const result = document.getElementById("result");

    if (result.innerText.trim() === "") {
        alert("Please scan a URL first!");
        return;
    }

    const report = "PhishGuard AI - Scan Report\n\n" + result.innerText;

    const blob = new Blob([report], {
        type: "text/plain"
    });

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = "PhishGuard_Scan_Report.txt";

    link.click();

    URL.revokeObjectURL(link.href);
}