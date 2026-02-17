// frontend/js/dashboard.js
let orderProgressChart, stageChart, defectChart;

// Initialize dashboard
async function initDashboard() {
    try {
        showLoading();

        const [summary, progress, defectAnalysis, workflow] = await Promise.all([
            API.getDashboardSummary(),
            API.getOrderProgressChart(),
            API.getDefectAnalysis('week'),
            API.getWorkflow()
        ]);

        updateStats(summary.data);
        updateOrderProgressChart(progress.data);
        updateStageDistributionChart(summary.data.stage_distribution);
        updateDefectChart(defectAnalysis.data);
        updateRecentOrdersTable(summary.data.recent_orders || []);
        updateBundlesTable(summary.data.stage_distribution || []);

        setupEventListeners();

    } catch (error) {
        console.error('Failed to load dashboard:', error);
        showError('Failed to load dashboard data');
    }
}

// Update statistics cards with animation
function updateStats(data) {
    animateNumber('totalOrders', data.orders?.total || 0);
    animateNumber('inProduction', data.orders?.in_production || 0);
    animateNumber('completedOrders', data.orders?.completed || 0);
    animateNumber('todayOutput', data.today_production?.total_output || 0);
}

// Animate number counting
function animateNumber(elementId, finalValue) {
    const element = document.getElementById(elementId);
    const startValue = parseInt(element.textContent) || 0;
    const duration = 1000;
    const startTime = performance.now();

    function updateNumber(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const currentValue = Math.floor(startValue + (finalValue - startValue) * progress);

        element.textContent = currentValue.toLocaleString();

        if (progress < 1) {
            requestAnimationFrame(updateNumber);
        }
    }

    requestAnimationFrame(updateNumber);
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
                backgroundColor: '#4f46e5',
                borderRadius: 8,
                barPercentage: 0.6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: '#1e293b',
                    titleColor: '#f8fafc',
                    bodyColor: '#cbd5e1',
                    padding: 12,
                    cornerRadius: 8
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    grid: {
                        color: '#e2e8f0',
                        drawBorder: false
                    },
                    title: {
                        display: true,
                        text: 'Completion %',
                        color: '#64748b',
                        font: {
                            size: 12,
                            weight: '500'
                        }
                    },
                    ticks: {
                        callback: function (value) {
                            return value + '%';
                        }
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// Update stage distribution chart (with custom left-aligned scrollable legend)
function updateStageDistributionChart(data) {
    const canvas = document.getElementById('stageDistributionChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    if (stageChart) {
        stageChart.destroy();
    }

    // Check if data exists and is an array
    if (!data || !Array.isArray(data) || data.length === 0) {
        console.warn('No stage distribution data available');

        // Clear the canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Show message in legend
        const legendEl = document.getElementById('stageLegend');
        if (legendEl) {
            legendEl.innerHTML = '<div class="stage-legend-item" style="justify-content: center; color: #64748b;">No data available</div>';
        }

        // Create empty chart
        stageChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['No Data'],
                datasets: [{
                    data: [1],
                    backgroundColor: ['#e2e8f0'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: { enabled: false }
                },
                cutout: '65%'
            }
        });
        return;
    }

    // Ensure data has the expected structure
    const stages = data.map(item => item.stage_name || 'Unknown Stage');
    const bundleCounts = data.map(item => {
        const count = parseInt(item.bundle_count) || 0;
        return count;
    });

    // Check if all bundle counts are zero
    const totalBundles = bundleCounts.reduce((a, b) => a + b, 0);
    if (totalBundles === 0) {
        console.warn('All bundle counts are zero');

        const legendEl = document.getElementById('stageLegend');
        if (legendEl) {
            legendEl.innerHTML = '<div class="stage-legend-item" style="justify-content: center; color: #64748b;">No active bundles</div>';
        }

        // Create chart with zeros but show message
        stageChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: stages,
                datasets: [{
                    data: bundleCounts,
                    backgroundColor: generateColors(stages.length),
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#1e293b',
                        titleColor: '#f8fafc',
                        bodyColor: '#cbd5e1',
                        callbacks: {
                            label: function (context) {
                                const label = context.label || '';
                                const value = context.raw || 0;
                                return `${label}: ${value} bundles`;
                            }
                        }
                    }
                },
                cutout: '65%'
            }
        });

        renderStageLegend(stageChart);
        return;
    }

    // Normal chart creation with data
    const palette = [
        '#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
        '#ec4899', '#14b8a6', '#f97316', '#6b7280', '#1e40af',
        '#22c55e', '#0ea5e9', '#a855f7', '#f43f5e', '#84cc16',
        '#06b6d4', '#fb7185', '#334155', '#eab308'
    ];

    const backgroundColors = stages.map((_, i) => palette[i % palette.length]);

    stageChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: stages,
            datasets: [{
                data: bundleCounts,
                backgroundColor: backgroundColors,
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: '#1e293b',
                    titleColor: '#f8fafc',
                    bodyColor: '#cbd5e1',
                    callbacks: {
                        label: function (context) {
                            const label = context.label || '';
                            const value = context.raw || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = total ? Math.round((value / total) * 100) : 0;
                            return `${label}: ${value} bundles (${percentage}%)`;
                        }
                    }
                }
            },
            cutout: '65%'
        }
    });

    renderStageLegend(stageChart);
}

// Helper function to generate colors
function generateColors(count) {
    const palette = [
        '#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
        '#ec4899', '#14b8a6', '#f97316', '#6b7280', '#1e40af',
        '#22c55e', '#0ea5e9', '#a855f7', '#f43f5e', '#84cc16',
        '#06b6d4', '#fb7185', '#334155', '#eab308'
    ];

    return Array(count).fill(0).map((_, i) => palette[i % palette.length]);
}

// Custom HTML legend renderer (left aligned / vertical / scrollable)
function renderStageLegend(chart) {
    const legendEl = document.getElementById('stageLegend');
    if (!legendEl) return;

    const labels = chart.data.labels;
    const dataset = chart.data.datasets[0];

    legendEl.innerHTML = labels.map((label, i) => {
        const hidden = chart.getDataVisibility ? !chart.getDataVisibility(i) : false;

        return `
            <div class="stage-legend-item" data-index="${i}" style="opacity:${hidden ? 0.4 : 1}">
                <span class="stage-legend-color" style="background:${dataset.backgroundColor[i]}"></span>
                <span>${label}</span>
            </div>
        `;
    }).join('');

    // ✅ Attach click handlers (toggle visibility)
    legendEl.querySelectorAll('.stage-legend-item').forEach(item => {
        item.addEventListener('click', () => {
            const index = Number(item.dataset.index);

            // Chart.js v3/v4 way
            if (chart.toggleDataVisibility) {
                chart.toggleDataVisibility(index);
                chart.update();
                const isVisible = chart.getDataVisibility(index);
                item.style.opacity = isVisible ? '1' : '0.4';
                return;
            }

            // Fallback (older Chart.js)
            const meta = chart.getDatasetMeta(0);
            meta.data[index].hidden = !meta.data[index].hidden;
            chart.update();
            item.style.opacity = meta.data[index].hidden ? '0.4' : '1';
        });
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
                    backgroundColor: '#ef4444',
                    borderRadius: 6,
                    barPercentage: 0.8
                },
                {
                    label: 'Major',
                    data: majorData,
                    backgroundColor: '#f59e0b',
                    borderRadius: 6,
                    barPercentage: 0.8
                },
                {
                    label: 'Minor',
                    data: minorData,
                    backgroundColor: '#10b981',
                    borderRadius: 6,
                    barPercentage: 0.8
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        boxWidth: 12,
                        padding: 15,
                        color: '#334155',
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                },
                tooltip: {
                    backgroundColor: '#1e293b',
                    titleColor: '#f8fafc',
                    bodyColor: '#cbd5e1',
                    mode: 'index',
                    intersect: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: '#e2e8f0',
                        drawBorder: false
                    },
                    title: {
                        display: true,
                        text: 'Defect Count',
                        color: '#64748b',
                        font: {
                            size: 12,
                            weight: '500'
                        }
                    }
                },
                x: {
                    grid: {
                        display: false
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
        tbody.innerHTML = '<tr><td colspan="7" class="py-8 text-center text-sm text-slate-500">No orders found</td></tr>';
        return;
    }

    tbody.innerHTML = orders.map(order => `
        <tr onclick="viewOrderDetails('${order.po_number}')" class="hover:bg-slate-50 cursor-pointer transition-colors">
            <td class="py-3 text-sm font-medium text-slate-900">${order.po_number}</td>
            <td class="py-3 text-sm text-slate-600">${order.buyer_name}</td>
            <td class="py-3 text-sm text-slate-600">${order.style_code}</td>
            <td class="py-3 text-sm text-slate-600">${order.order_quantity}</td>
            <td class="py-3">
                <div class="flex items-center space-x-2">
                    <div class="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div class="h-full bg-indigo-600 rounded-full" style="width: ${order.completion_percent || 0}%;"></div>
                    </div>
                    <span class="text-xs font-medium text-slate-600">${order.completion_percent || 0}%</span>
                </div>
            </td>
            <td class="py-3">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClass(order.status)}">
                    ${order.status || 'PENDING'}
                </span>
            </td>
            <td class="py-3 text-sm text-slate-600">${formatDate(order.delivery_date)}</td>
        </tr>
    `).join('');
}

// Update bundles table
function updateBundlesTable(stages) {
    const tbody = document.getElementById('bundlesBody');

    if (!stages || stages.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="py-8 text-center text-sm text-slate-500">No active bundles</td></tr>';
        return;
    }

    tbody.innerHTML = stages.map(stage => `
        <tr class="hover:bg-slate-50 transition-colors">
            <td class="py-3 text-sm font-medium text-slate-900">${stage.stage_name}</td>
            <td class="py-3 text-sm text-slate-600">${stage.bundle_count || 0}</td>
            <td class="py-3 text-sm text-slate-600">${stage.total_quantity || 0}</td>
            <td class="py-3">
                <div class="flex items-center space-x-2">
                    <div class="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div class="h-full bg-indigo-600 rounded-full" style="width: ${calculateStageProgress(stage.stage_code)}%;"></div>
                    </div>
                    <span class="text-xs font-medium text-slate-600">${calculateStageProgress(stage.stage_code)}%</span>
                </div>
            </td>
        </tr>
    `).join('');
}

// Helper functions
function getStatusBadgeClass(status) {
    const classes = {
        'PENDING': 'bg-amber-100 text-amber-800',
        'APPROVED': 'bg-blue-100 text-blue-800',
        'IN_PRODUCTION': 'bg-indigo-100 text-indigo-800',
        'COMPLETED': 'bg-emerald-100 text-emerald-800',
        'SHIPPED': 'bg-emerald-100 text-emerald-800',
        'DELAYED': 'bg-red-100 text-red-800'
    };
    return classes[status] || 'bg-slate-100 text-slate-800';
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    }).replace(/\//g, '-');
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
    const loadingStates = [
        { id: 'recentOrdersBody', cols: 7, text: 'Loading recent orders...' },
        { id: 'bundlesBody', cols: 4, text: 'Loading bundle data...' }
    ];

    loadingStates.forEach(({ id, cols, text }) => {
        const element = document.getElementById(id);
        if (element) {
            element.innerHTML = `
                <tr>
                    <td colspan="${cols}" class="py-8">
                        <div class="flex items-center justify-center space-x-2">
                            <svg class="animate-spin h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24">
                                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <span class="text-sm text-slate-500">${text}</span>
                        </div>
                    </td>
                </tr>
            `;
        }
    });
}

function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'fixed top-20 right-6 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg shadow-lg z-50 animate-slide-in';
    errorDiv.innerHTML = `
        <div class="flex items-center space-x-2">
            <svg class="h-5 w-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span class="text-sm font-medium">${message}</span>
        </div>
    `;

    document.body.appendChild(errorDiv);

    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}

function setupEventListeners() {
    document.getElementById('orderProgressPeriod')?.addEventListener('change', async (e) => {
        const progress = await API.getOrderProgressChart();
        updateOrderProgressChart(progress.data);
    });

    document.getElementById('defectPeriod')?.addEventListener('change', async (e) => {
        const defectData = await API.getDefectAnalysis(e.target.value);
        updateDefectChart(defectData.data);
    });
}

// Update date/time
function updateDateTime() {
    const now = new Date();
    const element = document.getElementById('currentDateTime');
    if (element) {
        element.innerHTML = now.toLocaleDateString('en-IN', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateDateTime();
    setInterval(updateDateTime, 60000);
    initDashboard();
});