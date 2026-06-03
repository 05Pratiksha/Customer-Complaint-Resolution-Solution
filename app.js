// Mock Initial Data matching prompt requirements
let complaints = [
    { id: 'CF-001', name: 'Ramesh Kumar', region: 'Hyderabad', channel: 'WhatsApp', text: 'Received 5 boxes of expired biscuits from Batch #RF-2024-0892. Expiry date shows January 2024 but received today. Customers very unhappy.', distCode: 'DIST-HYD-042', category: 'quality', severity: 'high', route: 'Quality Team', status: 'in_progress', time: '10 min ago' },
    { id: 'CF-002', name: 'Suresh Reddy', region: 'Vijayawada', channel: 'Phone', text: 'Order for 50 cases of cookies delayed by 5 days. Delivery boy had bad attitude and refused to help unload.', distCode: 'DIST-VJA-018', category: 'delivery', severity: 'high', route: 'Logistics', status: 'escalated', time: '25 min ago' },
    { id: 'CF-003', name: 'Priya Foods', region: 'Bangalore', channel: 'Email', text: 'Billing amount incorrect. Invoice says 85,000 but actual order was 62,000. Please check urgently.', distCode: 'DIST-BLR-031', category: 'billing', severity: 'medium', route: 'Finance', status: 'pending', time: '1 hr ago' },
    { id: 'CF-004', name: 'Anil Trading', region: 'Hyderabad', channel: 'Field Visit', text: 'Packet of namkeen completely torn with oil leaked. 3 such packets in one box. Very unprofessional.', distCode: 'DIST-HYD-007', category: 'packaging', severity: 'medium', route: 'Production', status: 'in_progress', time: '2 hr ago' },
    { id: 'CF-005', name: 'Kavitha Store', region: 'Visakhapatnam', channel: 'WhatsApp', text: 'We ordered 20 cases of rusks but received 20 cases of biscuits. Event is tomorrow!', distCode: 'DIST-VSK-025', category: 'service', severity: 'high', route: 'Sales Team', status: 'escalated', time: '3 hr ago' },
    { id: 'CF-006', name: 'Metro Distributors', region: 'Chennai', channel: 'Phone', text: 'Need 100 more cases of Marie biscuits for festival season. Please arrange.', distCode: 'DIST-CHN-012', category: 'product', severity: 'low', route: 'Sales Team', status: 'resolved', time: '4 hr ago' },
    { id: 'CF-007', name: 'Gopal Provision', region: 'Vijayawada', channel: 'WhatsApp', text: 'Received 3 boxes with broken seals. Product inside okay but customers refuse to buy.', distCode: 'DIST-VJA-041', category: 'packaging', severity: 'medium', route: 'Production', status: 'in_progress', time: '5 hr ago' },
    { id: 'CF-008', name: 'Srinivasa Agencies', region: 'Hyderabad', channel: 'Email', text: 'Chips quality inconsistent. Sometimes too salty, sometimes no salt at all.', distCode: 'DIST-HYD-063', category: 'quality', severity: 'high', route: 'Quality Team', status: 'in_progress', time: '6 hr ago' }
];

// Global baseline counts for metrics (Sum to 156)
let metrics = {
    total: 156,
    avgRes: "2.4 days",
    escalated: 12,
    resolved: 18,
    csat: "4.2/5",
    liveAdded: 0,
    liveEscalated: 0,
    liveResolved: 0
};

// Severity baseline counts (Adds up to 156)
let severityCounts = {
    high: 62,
    medium: 54,
    low: 40
};

// Region baseline counts (Adds up to 156)
let regionCounts = {
    Hyderabad: 50,
    Vijayawada: 38,
    Bangalore: 28,
    Visakhapatnam: 22,
    Chennai: 18
};

// Category baseline trends (6 weeks)
let categoryTrends = {
    quality: [12, 19, 15, 8, 12, 14],
    delivery: [8, 11, 13, 15, 12, 18],
    packaging: [5, 4, 8, 12, 11, 9],
    billing: [3, 2, 4, 3, 5, 4],
    product: [4, 6, 5, 7, 6, 8],
    service: [2, 3, 2, 4, 3, 5]
};

// Navigation state
let currentTab = 'all';

// Chart.js instances
let trendChart = null;
let severityChart = null;
let regionChart = null;

// Initialization
window.addEventListener('DOMContentLoaded', () => {
    // Fill initial mock inputs for interactive testing
    document.getElementById('cust_name').value = "Naveen Grocery";
    document.getElementById('region_select').value = "Visakhapatnam";
    document.getElementById('complaint_text').value = "Received biscuit cartons with expired label on box inner flaps. Batch #RF-2024-0988. Immediate replacement needed.";
    document.getElementById('channel_select').value = "WhatsApp";
    document.getElementById('dist_code').value = "DIST-VSK-109";
    
    initCharts();
    renderTable();
    updateKPIs();
    updateStatusMatrix();
});

// AI Heuristics NLP Classifier
function runAIAnalysis(text) {
    const cleaned = text.toLowerCase();
    
    const keywords = {
        quality: ['expired', 'expiry', 'stale', 'bad taste', 'fungus', 'smell', 'rotten', 'inconsistent', 'quality', 'taste', 'salty', 'off-flavor', 'stomach'],
        delivery: ['delay', 'late', 'days late', 'delivery', 'arrived late', 'slow', 'boy', 'attitude', 'unload', 'transit', 'logistics', 'vehicle'],
        packaging: ['torn', 'leak', 'leaked', 'seal', 'open', 'pack', 'packet', 'oil', 'broken seal', 'damaged', 'crushed', 'box'],
        billing: ['billing', 'invoice', 'charge', 'price', 'overcharge', 'amount', 'wrong amount', 'cost', 'receipt', 'payment', 'finance'],
        product: ['wrong', 'missing', 'shortage', 'received cookies instead', 'rusks instead', 'items short', 'incorrect', 'stock', 'out of stock'],
        service: ['attitude', 'rude', 'behaviour', 'refused', 'ignored', 'unprofessional', 'support', 'help', 'salesman']
    };

    const routes = {
        quality: "Quality Team",
        delivery: "Logistics",
        packaging: "Production",
        billing: "Finance",
        product: "Sales Team",
        service: "Sales Team"
    };

    // Count keyword density
    let matches = { quality: 0, delivery: 0, packaging: 0, billing: 0, product: 0, service: 0 };
    let totalMatches = 0;
    
    for (const category in keywords) {
        keywords[category].forEach(word => {
            if (cleaned.includes(word)) {
                matches[category]++;
                totalMatches++;
            }
        });
    }

    // Decide Category
    let bestCategory = 'quality';
    let maxCount = -1;
    for (const category in matches) {
        if (matches[category] > maxCount) {
            maxCount = matches[category];
            bestCategory = category;
        }
    }

    // Fallback
    if (totalMatches === 0) {
        if (cleaned.includes('invoice') || cleaned.includes('rs') || cleaned.includes('price')) bestCategory = 'billing';
        else if (cleaned.includes('seal') || cleaned.includes('packet')) bestCategory = 'packaging';
        else if (cleaned.includes('day') || cleaned.includes('deliver')) bestCategory = 'delivery';
        else bestCategory = 'quality';
    }

    const routedDept = routes[bestCategory];

    // Decide Severity
    let severity = 'low';
    const urgencyWords = ['expired', 'expiry', 'leak', 'torn', 'urgently', 'urgent', 'event', 'tomorrow', 'ruined', 'worst'];
    let hasUrgentWord = urgencyWords.some(w => cleaned.includes(w));

    if (hasUrgentWord || totalMatches >= 3) {
        severity = 'high';
    } else if (totalMatches === 2) {
        severity = 'medium';
    }

    // Sentiment Calculation (-1.0 to 1.0)
    const negWords = ['unhappy', 'bad', 'terrible', 'worst', 'unprofessional', 'rude', 'delay', 'leak', 'expired', 'stale', 'damage', 'wrong', 'mismatch', 'unloading', 'refused'];
    const posWords = ['good', 'fine', 'satisfactory', 'thanks', 'thank', 'resolve', 'help', 'appreciate'];
    
    let negCount = 0;
    let posCount = 0;
    negWords.forEach(w => { if (cleaned.includes(w)) negCount++; });
    posWords.forEach(w => { if (cleaned.includes(w)) posCount++; });

    let sentiment = -0.3; // Default complaint sentiment
    if (negCount > 0 || posCount > 0) {
        sentiment = (posCount - negCount) / (posCount + negCount);
    }
    if (cleaned.includes('expired') || cleaned.includes('stale') || cleaned.includes('leaked') || cleaned.includes('torn')) {
        sentiment = Math.min(sentiment, -0.7);
    }
    sentiment = parseFloat(sentiment.toFixed(1));

    // Confidence Rating
    let confidence = 75;
    if (totalMatches > 0) {
        confidence = Math.min(75 + (totalMatches * 6), 98);
    }

    return {
        category: bestCategory,
        severity: severity,
        route: routedDept,
        sentiment: sentiment,
        confidence: confidence
    };
}

// Handle Clear Form
function clearForm() {
    document.getElementById('cust_name').value = '';
    document.getElementById('complaint_text').value = '';
    document.getElementById('dist_code').value = '';
    
    const resultBox = document.getElementById('ai-result-box');
    resultBox.classList.remove('visible');
    setTimeout(() => {
        resultBox.style.display = 'none';
    }, 300);
    
    showToast("Form fields reset.");
}

// Submit Complaint Action
function submitComplaint() {
    const name = document.getElementById('cust_name').value.trim();
    const region = document.getElementById('region_select').value;
    const description = document.getElementById('complaint_text').value.trim();
    const channel = document.getElementById('channel_select').value;
    const distCode = document.getElementById('dist_code').value.trim();

    if (!name || !description) {
        showToast("Please enter Customer Name and Complaint Description.", "error");
        return;
    }

    // Show AI processing block
    const resultBox = document.getElementById('ai-result-box');
    const loaderTitle = document.getElementById('ai-loader-title');
    const tagsContainer = document.getElementById('ai-tags-container');
    const insightText = document.getElementById('ai-insight-text');

    resultBox.style.display = 'block';
    // Force reflow
    resultBox.offsetHeight;
    resultBox.classList.add('visible');
    
    loaderTitle.innerHTML = `<span class="loader-spinner"></span>AI Engine analyzing text...`;
    tagsContainer.innerHTML = '';
    insightText.innerText = '';

    // 750ms AI simulation delay
    setTimeout(() => {
        const analysis = runAIAnalysis(description);

        // Set headers
        loaderTitle.innerHTML = `⚡ AI Engine Classification (Confidence: ${analysis.confidence}%)`;

        // Badge display categories
        const categoryNames = {
            quality: "📦 PRODUCT QUALITY",
            delivery: "🚚 DELIVERY DELAY",
            packaging: "🩹 PACKAGING ISSUE",
            billing: "💵 BILLING ERROR",
            product: "🛍️ PRODUCT INCORRECT",
            service: "🤝 SERVICE COMPLAINT"
        };

        const categoryLabel = categoryNames[analysis.category] || "📦 PRODUCT QUALITY";
        const severityLabel = analysis.severity === 'high' ? "⚠ HIGH" : (analysis.severity === 'medium' ? "⚠ MEDIUM" : "✓ LOW");
        const severityClass = analysis.severity === 'high' ? "tag-severity-red" : (analysis.severity === 'medium' ? "tag-severity-orange" : "tag-severity-green");

        // Emojis for Sentiment
        let sentimentEmoji = "😐";
        let sentimentText = "Neutral";
        if (analysis.sentiment <= -0.5) { sentimentEmoji = "😠"; sentimentText = "Negative"; }
        else if (analysis.sentiment >= 0.2) { sentimentEmoji = "😊"; sentimentText = "Positive"; }

        tagsContainer.innerHTML = `
            <span class="tag-badge tag-category-white">${categoryLabel}</span>
            <span class="tag-badge ${severityClass}">${severityLabel}</span>
            <span class="tag-badge tag-sentiment-purple">${sentimentEmoji} ${sentimentText} (${analysis.sentiment})</span>
            <span class="tag-badge tag-route-blue">→ Route: ${analysis.route}</span>
        `;

        insightText.innerText = `Linguistic parser matched keyword signatures for [${analysis.category.toUpperCase()}] and flagged severity as [${analysis.severity.toUpperCase()}]. Action: Immediate dispatch routing initialized to the [${analysis.route}].`;

        // Add to complaints store
        const nextId = 'CF-' + String(complaints.length + 1).padStart(3, '0');
        const newComplaint = {
            id: nextId,
            name: name,
            region: region,
            channel: channel,
            text: description,
            distCode: distCode || "DIST-GEN-001",
            category: analysis.category,
            severity: analysis.severity,
            route: analysis.route,
            status: analysis.severity === 'high' ? 'escalated' : 'in_progress',
            time: 'Just now'
        };

        complaints.unshift(newComplaint);

        // Update active metrics
        metrics.liveAdded++;
        if (analysis.severity === 'high') {
            metrics.liveEscalated++;
        }

        // Increment baseline metrics
        severityCounts[analysis.severity]++;
        regionCounts[region]++;
        categoryTrends[analysis.category][5]++;

        // Render updates
        updateKPIs();
        updateStatusMatrix();
        renderTable();
        updateCharts();

        showToast(`Complaint ${nextId} filed and dispatched to ${analysis.route}.`);

        // Dynamic alert for HIGH severity issues
        if (analysis.severity === 'high') {
            setTimeout(() => {
                alert(`🚨 HIGH SEVERITY ALERT:\n\nCustomer: ${name}\nRegion: ${region}\nCategory: ${analysis.category.toUpperCase()}\n\nAI Engine detected urgent issue markers and triggered immediate routing to the ${analysis.route}!`);
            }, 100);
        }

        // Clear input boxes but retain region and channel dropdowns
        document.getElementById('cust_name').value = '';
        document.getElementById('complaint_text').value = '';
        document.getElementById('dist_code').value = '';

    }, 750);
}

// Render Complaint cards in Detailed Complaint Register
function renderTable() {
    const list = document.getElementById('complaints-list');
    const searchVal = document.getElementById('search-input').value.toLowerCase();
    list.innerHTML = '';

    let filtered = complaints;

    if (currentTab === 'new') {
        filtered = complaints.filter(c => c.status !== 'resolved');
    }

    if (searchVal) {
        filtered = filtered.filter(c => 
            c.name.toLowerCase().includes(searchVal) ||
            c.text.toLowerCase().includes(searchVal) ||
            c.id.toLowerCase().includes(searchVal) ||
            c.region.toLowerCase().includes(searchVal) ||
            c.distCode.toLowerCase().includes(searchVal)
        );
    }

    if (filtered.length === 0) {
        list.innerHTML = `<div class="empty-state">No matching complaints in database.</div>`;
        return;
    }

    // Category tag mapping values
    const categoryNames = {
        quality: "Quality",
        delivery: "Delivery",
        packaging: "Packaging",
        billing: "Billing",
        product: "Product",
        service: "Service"
    };

    const categoryEmojis = {
        quality: "📦",
        delivery: "🚚",
        packaging: "🩹",
        billing: "💵",
        product: "🛍️",
        service: "🤝"
    };

    filtered.forEach(c => {
        const card = document.createElement('div');
        card.className = `complaint-item-card ${c.status === 'resolved' ? 'resolved-card' : ''}`;
        
        const catEmoji = categoryEmojis[c.category] || "📦";
        const catName = categoryNames[c.category] || "Quality";
        
        const sevClass = c.severity === 'high' ? 'sev-high' : (c.severity === 'medium' ? 'sev-medium' : 'sev-low');
        const sevText = c.severity.toUpperCase();
        const sevEmoji = c.severity === 'low' ? '✓' : '⚠';

        // Setup action buttons or resolved badge
        let actionsHtml = '';
        if (c.status !== 'resolved') {
            const isHigh = c.severity === 'high' || c.status === 'escalated';
            actionsHtml = `
                <div class="card-actions">
                    <button class="btn-action-resolve" onclick="resolveComplaint('${c.id}')">Resolve</button>
                    <button class="btn-action-escalate" onclick="escalateComplaint('${c.id}')" ${isHigh ? 'disabled' : ''}>Escalate</button>
                </div>
            `;
        } else {
            actionsHtml = `
                <div class="resolved-badge-label">✅ Resolved</div>
            `;
        }

        // Determine routing color class
        let routeClass = 'route-quality';
        if (c.route === 'Logistics') routeClass = 'route-logistics';
        else if (c.route === 'Production') routeClass = 'route-production';
        else if (c.route === 'Finance') routeClass = 'route-finance';
        else if (c.route === 'Sales Team') routeClass = 'route-sales';

        card.innerHTML = `
            <div class="complaint-card-top">
                <div class="complaint-card-meta">
                    <span class="complaint-card-id">${c.id}</span>
                    <span class="complaint-card-name">${c.name}</span>
                </div>
                <div class="complaint-card-time">${c.time}</div>
            </div>
            <div class="complaint-card-body" title="${c.text}">
                ${c.text}
            </div>
            <div class="complaint-card-badges">
                <span class="pill-badge pill-category">${catEmoji} ${catName}</span>
                <span class="pill-badge pill-severity ${sevClass}">${sevEmoji} ${sevText}</span>
                <span class="pill-badge pill-region">📍 ${c.region}</span>
                <span class="pill-badge pill-route ${routeClass}">→ Route: ${c.route}</span>
            </div>
            ${actionsHtml}
        `;
        list.appendChild(card);
    });
}

// Actions: Resolve
function resolveComplaint(id) {
    const index = complaints.findIndex(c => c.id === id);
    if (index !== -1) {
        const c = complaints[index];
        
        // Track transition
        if (c.status === 'escalated' || c.severity === 'high') {
            metrics.liveEscalated = Math.max(0, metrics.liveEscalated - 1);
        }
        
        c.status = 'resolved';
        c.time = 'Resolved';
        
        metrics.liveResolved++;
        
        updateKPIs();
        updateStatusMatrix();
        renderTable();
        updateCharts();
        
        showToast(`Complaint ${id} successfully resolved.`);
    }
}

// Actions: Escalate
function escalateComplaint(id) {
    const index = complaints.findIndex(c => c.id === id);
    if (index !== -1) {
        const c = complaints[index];
        c.status = 'escalated';
        c.severity = 'high';
        c.time = 'Escalated just now';
        
        metrics.liveEscalated++;
        
        updateKPIs();
        updateStatusMatrix();
        renderTable();
        updateCharts();

        showToast(`Complaint ${id} has been escalated immediately.`, 'error');
    }
}

// Switch Tabs (New vs All)
function switchTab(tab) {
    currentTab = tab;
    document.getElementById('tab-all').classList.toggle('active', tab === 'all');
    document.getElementById('tab-new').classList.toggle('active', tab === 'new');
    renderTable();
}

// Handle Search input change
function handleSearch() {
    renderTable();
}

// Update top KPI cards
function updateKPIs() {
    document.getElementById('kpi-total').innerText = metrics.total + metrics.liveAdded;
    document.getElementById('kpi-escalated').innerText = Math.max(0, metrics.escalated + metrics.liveEscalated);
    document.getElementById('kpi-resolved').innerText = metrics.resolved + metrics.liveResolved;
}

// Update resolution status mini matrix
function updateStatusMatrix() {
    let pending = complaints.filter(c => c.status === 'pending').length;
    let inProgress = complaints.filter(c => c.status === 'in_progress').length;
    let resolved = complaints.filter(c => c.status === 'resolved').length;
    let escalated = complaints.filter(c => c.status === 'escalated').length;

    document.getElementById('status-pending').innerText = pending;
    document.getElementById('status-progress').innerText = inProgress;
    document.getElementById('status-resolved').innerText = resolved;
    document.getElementById('status-escalated').innerText = escalated;
}

// Initialize Charts
function initCharts() {
    const ctxTrend = document.getElementById('categoryTrendChart').getContext('2d');
    const ctxSeverity = document.getElementById('severityDonutChart').getContext('2d');
    const ctxRegion = document.getElementById('regionBarChart').getContext('2d');

    Chart.defaults.font.family = 'Outfit';
    Chart.defaults.font.size = 11;

    // 1. Line Chart
    trendChart = new Chart(ctxTrend, {
        type: 'line',
        data: {
            labels: ['Wk 20', 'Wk 21', 'Wk 22', 'Wk 23', 'Wk 24', 'Wk 25'],
            datasets: [
                { label: 'Quality', data: categoryTrends.quality, borderColor: '#e63946', tension: 0.3, fill: false, borderWidth: 2 },
                { label: 'Delivery', data: categoryTrends.delivery, borderColor: '#1d3557', tension: 0.3, fill: false, borderWidth: 2 },
                { label: 'Packaging', data: categoryTrends.packaging, borderColor: '#f4a261', tension: 0.3, fill: false, borderWidth: 2 },
                { label: 'Billing', data: categoryTrends.billing, borderColor: '#2a9d8f', tension: 0.3, fill: false, borderWidth: 2 },
                { label: 'Product', data: categoryTrends.product, borderColor: '#7b2cbf', tension: 0.3, fill: false, borderWidth: 2 }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top', labels: { boxWidth: 12, padding: 8 } }
            },
            scales: {
                y: { grid: { color: '#f1f5f9' } },
                x: { grid: { display: false } }
            }
        }
    });

    // 2. Doughnut Chart
    severityChart = new Chart(ctxSeverity, {
        type: 'doughnut',
        data: {
            labels: ['High', 'Medium', 'Low'],
            datasets: [{
                data: [severityCounts.high, severityCounts.medium, severityCounts.low],
                backgroundColor: ['#e63946', '#f4a261', '#2a9d8f'],
                borderWidth: 2,
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { boxWidth: 12, padding: 10 } }
            },
            cutout: '65%'
        }
    });

    // 3. Horizontal Bar Chart
    regionChart = new Chart(ctxRegion, {
        type: 'bar',
        data: {
            labels: ['Hyderabad', 'Vijayawada', 'Bangalore', 'Visakhapatnam', 'Chennai'],
            datasets: [{
                label: 'Complaints',
                data: [regionCounts.Hyderabad, regionCounts.Vijayawada, regionCounts.Bangalore, regionCounts.Visakhapatnam, regionCounts.Chennai],
                backgroundColor: ['#1d3557', '#e63946', '#f4a261', '#2a9d8f', '#7b2cbf'],
                borderRadius: 6,
                barThickness: 16
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: { grid: { color: '#f1f5f9' }, beginAtZero: true },
                y: { grid: { display: false } }
            }
        }
    });
}

// Re-draw Charts with updated metrics
function updateCharts() {
    if (trendChart) {
        trendChart.data.datasets[0].data = categoryTrends.quality;
        trendChart.data.datasets[1].data = categoryTrends.delivery;
        trendChart.data.datasets[2].data = categoryTrends.packaging;
        trendChart.data.datasets[3].data = categoryTrends.billing;
        trendChart.data.datasets[4].data = categoryTrends.product;
        trendChart.update();
    }

    if (severityChart) {
        severityChart.data.datasets[0].data = [severityCounts.high, severityCounts.medium, severityCounts.low];
        severityChart.update();
    }

    if (regionChart) {
        regionChart.data.datasets[0].data = [regionCounts.Hyderabad, regionCounts.Vijayawada, regionCounts.Bangalore, regionCounts.Visakhapatnam, regionCounts.Chennai];
        regionChart.update();
    }
}

// Toast Messages System
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'error' ? 'toast-error' : ''}`;
    
    const icon = type === 'success' ? '✓' : '⚠';
    
    toast.innerHTML = `
        <span class="toast-icon">${icon}</span>
        <span class="toast-message">${message}</span>
    `;
    
    container.appendChild(toast);
    
    // Trigger transition
    setTimeout(() => toast.classList.add('show'), 20);
    
    // Clear toast element
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}
