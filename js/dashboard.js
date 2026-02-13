// frontend/js/dashboard.js
let orderProgressChart, stageChart, defectChart;

// Initialize dashboard
async function initDashboard() {
    try {
        // Show loading states
        showLoading();

        // Fetch all dashboard data
        const [summary, progress, defectAnalysis, workflow] = await Promise.all([
            API.getDashboardSummary(),
            API.getOrderProgressChart(),
            API.getDefectAnalysis('week'),
            API.getWorkflow()
        ]);

        // Update stats
        updateStats(summary.data);
        
        // Update charts
        updateOrderProgressChart(progress.data);
        updateStageDistributionChart(summary.data.stage_distribution);
        updateDefectChart(defectAnalysis.data);
        
        // Update tables
        updateRecentOrdersTable(summary.data.recent_orders || []);
        updateBundlesTable(summary.data.stage_distribution || []);

        // Setup event listeners
        setupEventListeners();

    } catch (error) {
        console.error('Failed to load dashboard:', error);
        showError('Failed to load dashboard data');
    }
}

// Update statistics cards
function updateStats(data) {
    document.getElementById('totalOrders').textContent = data.orders?.total || 0;
    document.getElementById('inProduction').textContent = data.orders?.in_production || 0;
    document.getElementById('completedOrders').textContent = data.orders?.completed || 0;
    document.getElementById('todayOutput').textContent = data.today_production?.total_output || 0;
}

// Update order progress chart
function updateOrderProgressChart(data) {
    const ctx = document.getElementById('orderProgressChart').getContext('2d');
    
    if (orderProgressChart) {
        orderProgressChart.destroy();
    }

    const labels = data.map(item => item.po_number);
    const progressData = data.map(item => parseFloat(item.completion_percent || 0));

    orderProgressChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Completion %',
                data: progressData,
                backgroundColor: '#2563eb',
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    title: {
                        display: true,
                        text: 'Completion %'
                    }
                }
            }
        }
    });
}

// Update stage distribution chart
function updateStageDistributionChart(data) {
    const ctx = document.getElementById('stageDistributionChart').getContext('2d');
    
    if (stageChart) {
        stageChart.destroy();
    }

    const stages = data.map(item => item.stage_name);
    const bundleCounts = data.map(item => item.bundle_count || 0);

    stageChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: stages,
            datasets: [{
                data: bundleCounts,
                backgroundColor: [
                    '#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
                    '#ec4899', '#14b8a6', '#f97316', '#6b7280', '#1e40af'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        boxWidth: 12,
                        padding: 15
                    }
                }
            }
        }
    });
}

// Update defect chart
function updateDefectChart(data) {
    const ctx = document.getElementById('defectChart').getContext('2d');
    
    if (defectChart) {
        defectChart.destroy();
    }

    const stages = [...new Set(data.map(item => item.stage_code))];
    const criticalData = stages.map(stage => {
        const defect = data.find(d => d.stage_code === stage && d.defect_severity === 'CRITICAL');
        return defect?.defect_count || 0;
    });
    const majorData = stages.map(stage => {
        const defect = data.find(d => d.stage_code === stage && d.defect_severity === 'MAJOR');
        return defect?.defect_count || 0;
    });
    const minorData = stages.map(stage => {
        const defect = data.find(d => d.stage_code === stage && d.defect_severity === 'MINOR');
        return defect?.defect_count || 0;
    });

    defectChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: stages,
            datasets: [
                {
                    label: 'Critical',
                    data: criticalData,
                    backgroundColor: '#ef4444'
                },
                {
                    label: 'Major',
                    data: majorData,
                    backgroundColor: '#f59e0b'
                },
                {
                    label: 'Minor',
                    data: minorData,
                    backgroundColor: '#10b981'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Defect Count'
                    }
                }
            }
        }
    });
}

// Update recent orders table
function updateRecentOrdersTable(orders) {
    const tbody = document.getElementById('recentOrdersBody');
    
    if (!orders || orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No orders found</td></tr>';
        return;
    }

    tbody.innerHTML = orders.map(order => `
        <tr onclick="viewOrderDetails('${order.po_number}')" style="cursor: pointer;">
            <td><strong>${order.po_number}</strong></td>
            <td>${order.buyer_name}</td>
            <td>${order.style_code}</td>
            <td>${order.order_quantity}</td>
            <td style="width: 150px;">
                <div style="display: flex; align-items: center; gap: 10px;">
                    <div class="progress" style="flex: 1;">
                        <div class="progress-bar" style="width: ${order.completion_percent || 0}%;"></div>
                    </div>
                    <span style="font-size: 0.875rem;">${order.completion_percent || 0}%</span>
                </div>
            </td>
            <td>
                <span class="badge badge-${getStatusBadgeClass(order.status)}">
                    ${order.status || 'PENDING'}
                </span>
            </td>
            <td>${formatDate(order.delivery_date)}</td>
        </tr>
    `).join('');
}

// Update bundles table
function updateBundlesTable(stages) {
    const tbody = document.getElementById('bundlesBody');
    
    if (!stages || stages.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No active bundles</td></tr>';
        return;
    }

    tbody.innerHTML = stages.map(stage => `
        <tr>
            <td>${stage.stage_name}</td>
            <td>${stage.bundle_count || 0}</td>
            <td>${stage.total_quantity || 0}</td>
            <td style="width: 150px;">
                <div style="display: flex; align-items: center; gap: 10px;">
                    <div class="progress" style="flex: 1;">
                        <div class="progress-bar" style="width: ${calculateStageProgress(stage.stage_code)}%;"></div>
                    </div>
                    <span style="font-size: 0.875rem;">${calculateStageProgress(stage.stage_code)}%</span>
                </div>
            </td>
        </tr>
    `).join('');
}

// Helper functions
function getStatusBadgeClass(status) {
    const classes = {
        'PENDING': 'warning',
        'APPROVED': 'info',
        'IN_PRODUCTION': 'primary',
        'COMPLETED': 'success',
        'SHIPPED': 'success',
        'DELAYED': 'danger'
    };
    return classes[status] || 'secondary';
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

function calculateStageProgress(stageCode) {
    const stages = ['FABRIC_INWARD', 'CUTTING', 'SEWING', 'FINISHING', 'PACKING', 'DISPATCH'];
    const index = stages.indexOf(stageCode);
    return index >= 0 ? Math.round((index + 1) / stages.length * 100) : 0;
}

function viewOrderDetails(poNumber) {
    window.location.href = `orders.html?po=${poNumber}`;
}

function showLoading() {
    // Show loading spinners in tables
    document.getElementById('recentOrdersBody').innerHTML = 
        '<tr><td colspan="7" style="text-align: center;"><div class="spinner"></div> Loading...</td></tr>';
    document.getElementById('bundlesBody').innerHTML = 
        '<tr><td colspan="4" style="text-align: center;"><div class="spinner"></div> Loading...</td></tr>';
}

function showError(message) {
    // Show error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'alert alert-danger';
    errorDiv.textContent = message;
    document.querySelector('.container').prepend(errorDiv);
    
    setTimeout(() => errorDiv.remove(), 5000);
}

function setupEventListeners() {
    // Order progress period change
    document.getElementById('orderProgressPeriod').addEventListener('change', async (e) => {
        const progress = await API.getOrderProgressChart();
        updateOrderProgressChart(progress.data);
    });

    // Defect period change
    document.getElementById('defectPeriod').addEventListener('change', async (e) => {
        const defectData = await API.getDefectAnalysis(e.target.value);
        updateDefectChart(defectData.data);
    });
}

// Update date/time
function updateDateTime() {
    const now = new Date();
    document.getElementById('currentDateTime').innerHTML = 
        now.toLocaleDateString('en-IN', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateDateTime();
    setInterval(updateDateTime, 60000); // Update every minute
    initDashboard();
});