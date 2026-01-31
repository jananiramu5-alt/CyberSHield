/* ==========================================================
   SYSTEM STATE
   ========================================================== */
let activeCases = 0;        
let neutralizedCount = 0;   
let totalDetections = 0;    
const dangerKeywords = ["win", "prize", "bank", "urgent", "login", "verify", "password", "gift", "link"];
let myChartInstance = null; 

/* ==========================================================
   TERMINAL ENGINE (NOTIFICATIONS)
   ========================================================== */
function logAI(message, type = "info") {
    const logList = document.getElementById("notifications");
    if (!logList) return;

    const time = new Date().toLocaleTimeString([], { hour12: false });
    const li = document.createElement("li");
    
    if (type === "fraud") li.style.color = "#ff4d4d";
    else if (type === "safe") li.style.color = "#00ff88";
    else li.style.color = "#00f7ff";

    li.style.fontFamily = "'Courier New', monospace";
    li.style.fontSize = "13px";
    li.style.marginBottom = "8px";
    li.style.paddingLeft = "10px";
    li.style.borderLeft = `2px solid ${li.style.color}`;

    logList.prepend(li);

    let i = 0;
    const fullText = `[${time}] > ${message}`;
    const typing = setInterval(() => {
        li.innerHTML += fullText.charAt(i);
        i++;
        if (i >= fullText.length) clearInterval(typing);
    }, 10);
}

/* ==========================================================
   GRAPH ENGINE
   ========================================================== */
function initChart() {
    const canvas = document.getElementById('networkChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(0, 247, 255, 0.3)');
    gradient.addColorStop(1, 'rgba(0, 247, 255, 0)');

    myChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['', '', '', '', '', '', '', '', '', ''], 
            datasets: [{
                data: [30, 35, 32, 38, 33, 35, 31, 34, 32, 33],
                borderColor: '#00f7ff',
                backgroundColor: gradient,
                fill: true,
                tension: 0.4,
                borderWidth: 3,
                pointRadius: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 800 },
            plugins: { legend: { display: false } },
            scales: {
                y: { min: 0, max: 100, grid: { color: 'rgba(255, 255, 255, 0.05)' } },
                x: { grid: { display: false } }
            }
        }
    });

    setInterval(() => {
        const normalFlow = Math.floor(Math.random() * (40 - 25) + 25);
        updateGraph(normalFlow);
    }, 3000);
}

function updateGraph(newValue) {
    if (!myChartInstance) return;
    myChartInstance.data.datasets[0].data.shift();
    myChartInstance.data.datasets[0].data.push(newValue);
    myChartInstance.update('none'); 
}

function triggerSpike() {
    updateGraph(95); 
    setTimeout(() => updateGraph(70), 1000); 
}

/* ==========================================================
   ANALYSIS ENGINE (UPDATING COUNTERS)
   ========================================================== */
async function performAnalysis(inputType, data) {
    // 1. Update TOTAL DETECTIONS immediately
    totalDetections++;
    document.getElementById("totalCount").innerText = totalDetections;

    logAI(`INTAKE: Analyzing ${inputType}...`);
    
    // Simulate processing delay
    const stages = ["Decrypting...", "Pattern matching...", "AI Scoring..."];
    for (const stage of stages) {
        await new Promise(r => setTimeout(r, 600));
        logAI(stage);
    }

    // 2. THE RECOGNITION FIX
    // Use .includes() so it catches "win" even inside "winner" or "win!!!"
    let isFraud = dangerKeywords.some(word => data.toLowerCase().includes(word));
    
    // Special rule for phone: if it contains "000" it's fraud
    if (inputType === "PHONE" && data.includes("000")) isFraud = true;
    if (inputType === "FILE") isFraud = Math.random() > 0.7;

    setTimeout(() => {
        if (isFraud) {
            logAI(`[!] ALERT: FRAUD DETECTED in ${inputType}`, "fraud");
            triggerSpike(); // Move the graph
            
            // 3. Update ACTIVE CASES
            activeCases++;
            document.getElementById("activeCount").innerText = activeCases;

            // 4. Update NEUTRALIZED (After 4 seconds)
            setTimeout(() => {
                logAI(`SYSTEM: Threat neutralized.`, "safe");
                activeCases--;
                neutralizedCount++;
                document.getElementById("activeCount").innerText = activeCases;
                document.getElementById("neutralizedCount").innerText = neutralizedCount;
            }, 4000);

        } else {
            logAI(`[✓] CLEAN: ${inputType} verified as SAFE.`, "safe");
            updateGraph(45);
        }
    }, 500);
}

/* ==========================================================
   TRIGGERS
   ========================================================== */
function triggerGlobalScan() {
    performAnalysis("SYSTEM", "global check");
}

function checkPhone() {
    const val = document.getElementById("phone").value;
    if(val) performAnalysis("PHONE", val);
}

function checkMessage() {
    const val = document.getElementById("message").value;
    if(val) performAnalysis("SMS", val);
}

function uploadFile() {
    const file = document.getElementById("fileInput").files[0];
    const fileName = file ? file.name : "unknown_file.exe";
    performAnalysis("FILE", fileName);
}

function switchTab(panelId, btn) {
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    const target = document.getElementById(panelId);
    if(target) target.classList.add('active');
    btn.classList.add('active');
    logAI(`Module switched: ${panelId.toUpperCase()}`);
}


window.onload = () => {
    initChart();
    logAI("CYBERSHIELD AI: Online.");
    logAI("Ready for data intake...");
};