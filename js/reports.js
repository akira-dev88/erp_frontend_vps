// frontend/js/reports.js
let reportChart1, reportChart2;

// Initialize reports page
async function initReportsPage() {
    try {
        setupEventListeners();
        await generateReport(); // Generate default report
    } catch (error) {
        console.error('Failed to initialize reports page:', error);
        showError('Failed to load reports data');
    }
}

// Setup event listeners
function setupEventListeners() {
    document.getElementById('reportPeriod').addEventListener('change', function(e) {
        const customRange = document.getElementById('customDateRange');
        customRange.style.display = e.target.value === 'custom' ? 'grid' : 'none';
        
        // Set default dates for custom range
        if (e.target.value === 'custom') {
            const today = new Date();
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(today.getDate() - 30);
            
            document.getElementById('startDate').value = formatDateForInput(thirtyDaysAgo);
            document.getElementById('endDate').value = formatDateForInput(today);
        }
    });
}

// Format date for input field
function formatDateForInput(date) {
    return date.toISOString().split('T')[0];
}

// Generate report
async function generateReport() {
    const reportType = document.getElementById('reportType').value;
    const period = document.getElementById('reportPeriod').value;
    
    showLoading();
    
    try {
        switch (reportType) {
            case 'production':
                await generateProductionReport(period);
                break;
            case 'quality':
                await generateQualityReport(period);
                break;
            case 'defect':
                await generateDefectReport(period);
                break;
            case 'efficiency':
                await generateEfficiencyReport(period);
                break;
            case 'inventory':
                await generateInventoryReport(period);
                break;
        }
    } catch (error) {
        console.error('Failed to generate report:', error);
        showError('Failed to generate report');
    }
}

// Generate production report
async function generateProductionReport(period) {
    document.getElementById('chart1Title').textContent = 'Daily Production Output';
    document.getElementById('chart2Title').textContent = 'Order Completion Status';
    document.getElementById('reportTableTitle').textContent = 'Production Details';
    
    const orders = await API.getOrders();
    
    const totalOrders = orders.data?.length || 0;
    const totalQuantity = orders.data?.reduce((sum, o) => sum + o.order_quantity, 0) || 0;
    const producedQuantity = orders.data?.reduce((sum, o) => sum + (o.produced_quantity || 0), 0) || 0;
    const completionRate = totalQuantity > 0 ? Math.round((producedQuantity / totalQuantity) * 100) : 0;
    
    // Update stats with animation
    updateStatsWithAnimation([
        { id: 'stat1', value: totalOrders, label: 'Total Orders', icon: 'orders', color: 'indigo' },
        { id: 'stat2', value: totalQuantity, label: 'Total Quantity', icon: 'quantity', color: 'blue' },
        { id: 'stat3', value: producedQuantity, label: 'Produced', icon: 'produced', color: 'emerald' },
        { id: 'stat4', value: completionRate, label: 'Completion Rate', suffix: '%', icon: 'rate', color: 'amber' }
    ]);
    
    // Production trend chart
    const ctx1 = document.getElementById('reportChart1').getContext('2d');
    if (reportChart1) reportChart1.destroy();
    
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const productionData = [450, 520, 480, 590, 610, 380, 200];
    
    reportChart1 = new Chart(ctx1, {
        type: 'line',
        data: {
            labels: days,
            datasets: [{
                label: 'Production Output',
                data: productionData,
                borderColor: '#4f46e5',
                backgroundColor: 'rgba(79, 70, 229, 0.1)',
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#4f46e5',
                pointBorderColor: 'white',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                tooltip: {
                    backgroundColor: '#1e293b',
                    titleColor: '#f8fafc',
                    bodyColor: '#cbd5e1',
                    padding: 12,
                    cornerRadius: 8,
                    callbacks: {
                        label: function(context) {
                            return `Output: ${context.raw} pieces`;
                        }
                    }
                },
                legend: {
                    display: false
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
                        text: 'Pieces',
                        color: '#64748b',
                        font: { size: 12, weight: '500' }
                    }
                },
                x: {
                    grid: { display: false }
                }
            }
        }
    });
    
    // Order status chart
    const ctx2 = document.getElementById('reportChart2').getContext('2d');
    if (reportChart2) reportChart2.destroy();
    
    const statusCounts = {
        'PENDING': 2,
        'IN_PRODUCTION': 3,
        'COMPLETED': 1,
        'SHIPPED': 1
    };
    
    reportChart2 = new Chart(ctx2, {
        type: 'doughnut',
        data: {
            labels: Object.keys(statusCounts),
            datasets: [{
                data: Object.values(statusCounts),
                backgroundColor: ['#f59e0b', '#3b82f6', '#10b981', '#8b5cf6'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        boxWidth: 12,
                        padding: 15,
                        color: '#334155',
                        font: { size: 12 }
                    }
                },
                tooltip: {
                    backgroundColor: '#1e293b',
                    titleColor: '#f8fafc',
                    bodyColor: '#cbd5e1',
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.raw || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = Math.round((value / total) * 100);
                            return `${label}: ${value} orders (${percentage}%)`;
                        }
                    }
                }
            },
            cutout: '65%'
        }
    });
    
    updateProductionTable(orders.data || []);
}

// Update production table
function updateProductionTable(orders) {
    const tbody = document.getElementById('reportTableBody');
    const header = document.getElementById('reportTableHeader');
    
    header.innerHTML = `
        <tr>
            <th class="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">PO Number</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Order Quantity</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Produced</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Progress</th>
        </tr>
    `;
    
    if (!orders || orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="px-6 py-8 text-center text-sm text-slate-500">No data available</td></tr>';
        document.getElementById('recordCount').textContent = '0 records';
        return;
    }
    
    tbody.innerHTML = orders.map(order => `
        <tr class="hover:bg-slate-50 transition-colors">
            <td class="px-6 py-4 text-sm text-slate-600">${formatDate(order.order_date)}</td>
            <td class="px-6 py-4 text-sm font-medium text-slate-900">${order.po_number}</td>
            <td class="px-6 py-4 text-sm text-slate-600">${order.order_quantity.toLocaleString()}</td>
            <td class="px-6 py-4 text-sm text-slate-600">${(order.produced_quantity || 0).toLocaleString()}</td>
            <td class="px-6 py-4">
                <div class="flex items-center space-x-2">
                    <div class="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div class="h-full bg-indigo-600 rounded-full progress-bar" style="width: ${order.completion_percent || 0}%;"></div>
                    </div>
                    <span class="text-xs font-medium text-slate-600">${order.completion_percent || 0}%</span>
                </div>
            </td>
        </tr>
    `).join('');
    
    document.getElementById('recordCount').textContent = `${orders.length} records`;
}

// Generate quality report
async function generateQualityReport(period) {
    document.getElementById('chart1Title').textContent = 'Defect Trend';
    document.getElementById('chart2Title').textContent = 'Defect Severity Distribution';
    document.getElementById('reportTableTitle').textContent = 'Quality Inspection Details';
    
    const defectData = await API.getDefectAnalysis(period);
    
    const totalDefects = defectData.data?.reduce((sum, d) => sum + d.defect_count, 0) || 0;
    const criticalDefects = defectData.data?.filter(d => d.defect_severity === 'CRITICAL')
        .reduce((sum, d) => sum + d.defect_count, 0) || 0;
    const majorDefects = defectData.data?.filter(d => d.defect_severity === 'MAJOR')
        .reduce((sum, d) => sum + d.defect_count, 0) || 0;
    const minorDefects = defectData.data?.filter(d => d.defect_severity === 'MINOR')
        .reduce((sum, d) => sum + d.defect_count, 0) || 0;
    
    updateStatsWithAnimation([
        { id: 'stat1', value: totalDefects, label: 'Total Defects', icon: 'defects', color: 'red' },
        { id: 'stat2', value: criticalDefects, label: 'Critical', icon: 'critical', color: 'red' },
        { id: 'stat3', value: majorDefects, label: 'Major', icon: 'major', color: 'amber' },
        { id: 'stat4', value: minorDefects, label: 'Minor', icon: 'minor', color: 'blue' }
    ]);
    
    // Defect trend chart
    const ctx1 = document.getElementById('reportChart1').getContext('2d');
    if (reportChart1) reportChart1.destroy();
    
    reportChart1 = new Chart(ctx1, {
        type: 'bar',
        data: {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
            datasets: [
                {
                    label: 'Critical',
                    data: [2, 3, 1, 2],
                    backgroundColor: '#ef4444',
                    borderRadius: 6
                },
                {
                    label: 'Major',
                    data: [5, 7, 4, 6],
                    backgroundColor: '#f59e0b',
                    borderRadius: 6
                },
                {
                    label: 'Minor',
                    data: [8, 10, 7, 9],
                    backgroundColor: '#3b82f6',
                    borderRadius: 6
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
                        padding: 15
                    }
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
    
    // Severity distribution
    const ctx2 = document.getElementById('reportChart2').getContext('2d');
    if (reportChart2) reportChart2.destroy();
    
    reportChart2 = new Chart(ctx2, {
        type: 'pie',
        data: {
            labels: ['Critical', 'Major', 'Minor'],
            datasets: [{
                data: [criticalDefects, majorDefects, minorDefects],
                backgroundColor: ['#ef4444', '#f59e0b', '#3b82f6']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
    
    updateQualityTable(defectData.data || []);
}

// Update quality table
function updateQualityTable(defects) {
    const tbody = document.getElementById('reportTableBody');
    const header = document.getElementById('reportTableHeader');
    
    header.innerHTML = `
        <tr>
            <th class="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Stage</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Severity</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Count</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">% of Total</th>
        </tr>
    `;
    
    if (!defects || defects.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="px-6 py-8 text-center text-sm text-slate-500">No data available</td></tr>';
        document.getElementById('recordCount').textContent = '0 records';
        return;
    }
    
    const totalDefects = defects.reduce((sum, d) => sum + d.defect_count, 0);
    
    tbody.innerHTML = defects.map(defect => {
        const percentage = totalDefects > 0 ? Math.round((defect.defect_count / totalDefects) * 100) : 0;
        const severityClass = defect.defect_severity === 'CRITICAL' ? 'bg-red-100 text-red-800' :
                             defect.defect_severity === 'MAJOR' ? 'bg-amber-100 text-amber-800' :
                             'bg-blue-100 text-blue-800';
        
        return `
            <tr class="hover:bg-slate-50 transition-colors">
                <td class="px-6 py-4 text-sm text-slate-600">${formatDate(defect.inspection_date)}</td>
                <td class="px-6 py-4 text-sm text-slate-600">${defect.stage_code || 'N/A'}</td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${severityClass}">
                        ${defect.defect_severity}
                    </span>
                </td>
                <td class="px-6 py-4 text-sm font-medium text-slate-900">${defect.defect_count}</td>
                <td class="px-6 py-4">
                    <div class="flex items-center space-x-2">
                        <div class="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div class="h-full ${defect.defect_severity === 'CRITICAL' ? 'bg-red-500' : defect.defect_severity === 'MAJOR' ? 'bg-amber-500' : 'bg-blue-500'} rounded-full" style="width: ${percentage}%;"></div>
                        </div>
                        <span class="text-xs font-medium text-slate-600">${percentage}%</span>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
    
    document.getElementById('recordCount').textContent = `${defects.length} records`;
}

// Generate defect report
async function generateDefectReport(period) {
    document.getElementById('chart1Title').textContent = 'Defects by Stage';
    document.getElementById('chart2Title').textContent = 'Defect Types';
    document.getElementById('reportTableTitle').textContent = 'Defect Analysis Details';
    
    const defectData = await API.getDefectAnalysis(period);
    
    // Update stats
    const totalDefects = defectData.data?.reduce((sum, d) => sum + d.defect_count, 0) || 0;
    const reworkRate = 2.5; // Sample data
    
    updateStatsWithAnimation([
        { id: 'stat1', value: totalDefects, label: 'Total Defects', icon: 'defects', color: 'red' },
        { id: 'stat2', value: reworkRate, label: 'Rework Rate', suffix: '%', icon: 'rework', color: 'amber' }
    ]);
    
    // Defect by stage chart
    const ctx1 = document.getElementById('reportChart1').getContext('2d');
    if (reportChart1) reportChart1.destroy();
    
    reportChart1 = new Chart(ctx1, {
        type: 'bar',
        data: {
            labels: ['Fabric', 'Cutting', 'Sewing', 'Finishing', 'Packing'],
            datasets: [{
                label: 'Defect Count',
                data: [5, 8, 25, 12, 3],
                backgroundColor: '#ef4444',
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            }
        }
    });
    
    // Defect types chart
    const ctx2 = document.getElementById('reportChart2').getContext('2d');
    if (reportChart2) reportChart2.destroy();
    
    reportChart2 = new Chart(ctx2, {
        type: 'pie',
        data: {
            labels: ['Open Seam', 'Stitch Skip', 'Oil Stain', 'Size Mismatch', 'Other'],
            datasets: [{
                data: [15, 10, 8, 5, 3],
                backgroundColor: ['#ef4444', '#f59e0b', '#3b82f6', '#10b981', '#8b5cf6']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
    
    updateDefectTable(defectData.data || []);
}

// Generate efficiency report
async function generateEfficiencyReport(period) {
    document.getElementById('chart1Title').textContent = 'Line Efficiency Trend';
    document.getElementById('chart2Title').textContent = 'Operator Performance';
    document.getElementById('reportTableTitle').textContent = 'Efficiency Details';
    
    updateStatsWithAnimation([
        { id: 'stat1', value: 85, label: 'Avg Efficiency', suffix: '%', icon: 'efficiency', color: 'indigo' },
        { id: 'stat2', value: 92, label: 'Top Line', suffix: '%', icon: 'top', color: 'emerald' },
        { id: 'stat3', value: 78, label: 'Bottom Line', suffix: '%', icon: 'bottom', color: 'amber' },
        { id: 'stat4', value: 95, label: 'Target', suffix: '%', icon: 'target', color: 'blue' }
    ]);
    
    const ctx1 = document.getElementById('reportChart1').getContext('2d');
    if (reportChart1) reportChart1.destroy();
    
    reportChart1 = new Chart(ctx1, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
            datasets: [
                {
                    label: 'Line A',
                    data: [82, 85, 84, 88, 87, 90],
                    borderColor: '#4f46e5',
                    tension: 0.4
                },
                {
                    label: 'Line B',
                    data: [88, 90, 89, 92, 91, 94],
                    borderColor: '#10b981',
                    tension: 0.4
                },
                {
                    label: 'Line C',
                    data: [75, 78, 76, 80, 79, 82],
                    borderColor: '#f59e0b',
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    title: {
                        display: true,
                        text: 'Efficiency %'
                    }
                }
            }
        }
    });
    
    const ctx2 = document.getElementById('reportChart2').getContext('2d');
    if (reportChart2) reportChart2.destroy();
    
    reportChart2 = new Chart(ctx2, {
        type: 'bar',
        data: {
            labels: ['Rajesh', 'Priya', 'Amit', 'Suresh', 'Neha'],
            datasets: [{
                label: 'Efficiency %',
                data: [92, 88, 96, 84, 90],
                backgroundColor: '#4f46e5',
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
}

// Generate inventory report
async function generateInventoryReport(period) {
    document.getElementById('chart1Title').textContent = 'Fabric Inventory';
    document.getElementById('chart2Title').textContent = 'Inventory Turnover';
    document.getElementById('reportTableTitle').textContent = 'Inventory Details';
    
    updateStatsWithAnimation([
        { id: 'stat1', value: 12500, label: 'Fabric Stock', suffix: ' m', icon: 'fabric', color: 'indigo' },
        { id: 'stat2', value: 345, label: 'Bundle Stock', icon: 'bundles', color: 'blue' },
        { id: 'stat3', value: 85, label: 'Cartons Stock', icon: 'cartons', color: 'emerald' },
        { id: 'stat4', value: 3.2, label: 'Turnover Ratio', icon: 'turnover', color: 'amber' }
    ]);
    
    const ctx1 = document.getElementById('reportChart1').getContext('2d');
    if (reportChart1) reportChart1.destroy();
    
    reportChart1 = new Chart(ctx1, {
        type: 'bar',
        data: {
            labels: ['Cotton', 'Polyester', 'Linen', 'Denim', 'Silk'],
            datasets: [{
                label: 'Stock (meters)',
                data: [4500, 3200, 2100, 1800, 900],
                backgroundColor: '#4f46e5',
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            }
        }
    });
    
    const ctx2 = document.getElementById('reportChart2').getContext('2d');
    if (reportChart2) reportChart2.destroy();
    
    reportChart2 = new Chart(ctx2, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Turnover Rate',
                data: [2.8, 3.1, 3.0, 3.3, 3.5, 3.2],
                borderColor: '#10b981',
                tension: 0.4,
                fill: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Turnover Ratio'
                    }
                }
            }
        }
    });
}

// Update defect table
function updateDefectTable(defects) {
    const tbody = document.getElementById('reportTableBody');
    const header = document.getElementById('reportTableHeader');
    
    header.innerHTML = `
        <tr>
            <th class="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Type</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Stage</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Count</th>
            <th class="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Action</th>
        </tr>
    `;
    
    if (!defects || defects.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="px-6 py-8 text-center text-sm text-slate-500">No data available</td></tr>';
        document.getElementById('recordCount').textContent = '0 records';
        return;
    }
    
    tbody.innerHTML = defects.map(defect => `
        <tr class="hover:bg-slate-50 transition-colors">
            <td class="px-6 py-4 text-sm text-slate-600">${formatDate(defect.inspection_date)}</td>
            <td class="px-6 py-4 text-sm text-slate-600">${defect.defect_type || 'N/A'}</td>
            <td class="px-6 py-4 text-sm text-slate-600">${defect.stage_code || 'N/A'}</td>
            <td class="px-6 py-4 text-sm font-medium text-slate-900">${defect.defect_count}</td>
            <td class="px-6 py-4">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${defect.defect_count > 5 ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'}">
                    ${defect.defect_count > 5 ? 'Needs Review' : 'Normal'}
                </span>
            </td>
        </tr>
    `).join('');
    
    document.getElementById('recordCount').textContent = `${defects.length} records`;
}

// Update stats with animation
function updateStatsWithAnimation(stats) {
    const statsGrid = document.getElementById('reportStats');
    
    const icons = {
        orders: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />',
        quantity: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />',
        produced: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />',
        rate: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />',
        defects: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />',
        critical: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />',
        major: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />',
        minor: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />',
        efficiency: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />',
        top: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18" />',
        bottom: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />',
        target: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />',
        fabric: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />',
        bundles: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />',
        cartons: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />',
        turnover: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />',
        rework: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />'
    };
    
    statsGrid.innerHTML = stats.map((stat, index) => `
        <div class="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-shadow stat-card-hover">
            <div class="flex items-center justify-between">
                <div>
                    <p class="text-sm font-medium text-slate-500">${stat.label}</p>
                    <p class="text-2xl font-bold text-slate-900 mt-1" id="stat${index + 1}">0</p>
                </div>
                <div class="h-12 w-12 bg-${stat.color}-50 rounded-lg flex items-center justify-center">
                    <svg class="h-6 w-6 text-${stat.color}-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        ${icons[stat.icon]}
                    </svg>
                </div>
            </div>
        </div>
    `).join('');
    
    // Animate numbers
    stats.forEach((stat, index) => {
        animateNumber(`stat${index + 1}`, stat.value, stat.suffix || '');
    });
}

// Animate number counting
function animateNumber(elementId, finalValue, suffix = '') {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const startValue = 0;
    const duration = 1000;
    const startTime = performance.now();

    function updateNumber(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const currentValue = Math.floor(startValue + (finalValue - startValue) * progress);
        
        element.textContent = currentValue.toLocaleString() + suffix;

        if (progress < 1) {
            requestAnimationFrame(updateNumber);
        }
    }

    requestAnimationFrame(updateNumber);
}

// ============= EXPORT FUNCTIONALITY =============

// Export report to PDF or Excel
async function exportReport(format) {
    const reportType = document.getElementById('reportType').value;
    const period = document.getElementById('reportPeriod').value;
    const reportTypeNames = {
        production: 'Production Report',
        quality: 'Quality Report',
        defect: 'Defect Analysis',
        efficiency: 'Efficiency Report',
        inventory: 'Inventory Report'
    };
    
    const reportName = reportTypeNames[reportType];
    const timestamp = new Date().toISOString().split('T')[0];
    
    showSuccess(`Generating ${reportName} as ${format.toUpperCase()}...`);
    
    if (format === 'pdf') {
        await exportToPDF(reportType, reportName, period);
    } else if (format === 'excel') {
        await exportToExcel(reportType, reportName, period);
    }
}

// Export to PDF
async function exportToPDF(reportType, reportName, period) {
    // Create a new window for PDF generation
    const printWindow = window.open('', '_blank');
    
    // Get current date range display
    const dateRange = getDateRangeDisplay(period);
    
    // Get table data
    const tableHeaders = getTableHeaders();
    const tableRows = getTableRows();
    
    // Get chart images as base64
    const chart1Image = await getChartImage('reportChart1');
    const chart2Image = await getChartImage('reportChart2');
    
    // Generate HTML content for PDF
    const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>${reportName} - ${new Date().toLocaleDateString()}</title>
            <style>
                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                }
                body {
                    padding: 30px;
                    background: white;
                    color: #1e293b;
                }
                .header {
                    text-align: center;
                    margin-bottom: 30px;
                    padding-bottom: 20px;
                    border-bottom: 2px solid #e2e8f0;
                }
                .header h1 {
                    font-size: 24px;
                    font-weight: 700;
                    color: #0f172a;
                    margin-bottom: 8px;
                }
                .header h2 {
                    font-size: 18px;
                    font-weight: 500;
                    color: #475569;
                    margin-bottom: 5px;
                }
                .header p {
                    font-size: 14px;
                    color: #64748b;
                }
                .company-info {
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 30px;
                    padding: 15px;
                    background: #f8fafc;
                    border-radius: 8px;
                }
                .company-info div {
                    font-size: 13px;
                    color: #475569;
                }
                .company-info strong {
                    color: #0f172a;
                }
                .stats-section {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 15px;
                    margin-bottom: 30px;
                }
                .stat-box {
                    background: #f8fafc;
                    padding: 15px;
                    border-radius: 8px;
                    border: 1px solid #e2e8f0;
                }
                .stat-label {
                    font-size: 12px;
                    color: #64748b;
                    margin-bottom: 5px;
                }
                .stat-value {
                    font-size: 20px;
                    font-weight: 700;
                    color: #0f172a;
                }
                .charts-section {
                    margin-bottom: 30px;
                    page-break-inside: avoid;
                }
                .chart-container {
                    margin-bottom: 25px;
                    text-align: center;
                }
                .chart-title {
                    font-size: 16px;
                    font-weight: 600;
                    color: #334155;
                    margin-bottom: 10px;
                }
                .chart-image {
                    max-width: 100%;
                    height: auto;
                    border: 1px solid #e2e8f0;
                    border-radius: 8px;
                }
                .table-section {
                    margin-top: 30px;
                    page-break-inside: avoid;
                }
                .table-title {
                    font-size: 16px;
                    font-weight: 600;
                    color: #334155;
                    margin-bottom: 10px;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    font-size: 12px;
                }
                th {
                    background: #f1f5f9;
                    padding: 10px;
                    text-align: left;
                    font-weight: 600;
                    color: #334155;
                    border: 1px solid #cbd5e1;
                }
                td {
                    padding: 8px 10px;
                    border: 1px solid #cbd5e1;
                    color: #475569;
                }
                .footer {
                    margin-top: 40px;
                    padding-top: 20px;
                    border-top: 1px solid #e2e8f0;
                    font-size: 11px;
                    color: #94a3b8;
                    text-align: center;
                }
                @media print {
                    body { padding: 15px; }
                    .stats-section { break-inside: avoid; }
                    .charts-section { break-inside: avoid; }
                    .table-section { break-inside: avoid; }
                }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Humeen ERP/MES</h1>
                <h2>${reportName}</h2>
                <p>Generated on: ${new Date().toLocaleString('en-IN', { 
                    day: '2-digit', month: 'long', year: 'numeric',
                    hour: '2-digit', minute: '2-digit'
                })}</p>
                <p>Period: ${dateRange}</p>
            </div>
            
            <div class="company-info">
                <div><strong>Company:</strong> Humeen Garments Pvt Ltd</div>
                <div><strong>Report ID:</strong> ${reportType.toUpperCase()}-${Date.now()}</div>
                <div><strong>Generated By:</strong> System Administrator</div>
            </div>
            
            <div class="stats-section">
                ${getStatsHTML()}
            </div>
            
            <div class="charts-section">
                <div class="chart-container">
                    <div class="chart-title">${document.getElementById('chart1Title').textContent}</div>
                    <img class="chart-image" src="${chart1Image}" alt="Chart 1" style="max-height: 250px;">
                </div>
                <div class="chart-container">
                    <div class="chart-title">${document.getElementById('chart2Title').textContent}</div>
                    <img class="chart-image" src="${chart2Image}" alt="Chart 2" style="max-height: 250px;">
                </div>
            </div>
            
            <div class="table-section">
                <div class="table-title">${document.getElementById('reportTableTitle').textContent}</div>
                <table>
                    <thead>
                        <tr>
                            ${tableHeaders.map(header => `<th>${header}</th>`).join('')}
                        </tr>
                    </thead>
                    <tbody>
                        ${tableRows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}
                    </tbody>
                </table>
            </div>
            
            <div class="footer">
                <p>This is a system-generated report. For any queries, please contact the system administrator.</p>
                <p>Page 1 of 1</p>
            </div>
        </body>
        </html>
    `;
    
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    
    // Wait for images to load then print
    setTimeout(() => {
        printWindow.print();
        // Keep the window open after print dialog closes
        setTimeout(() => printWindow.close(), 1000);
    }, 500);
}

// Export to Excel (CSV format)
async function exportToExcel(reportType, reportName, period) {
    // Get table data
    const tableHeaders = getTableHeaders();
    const tableRows = getTableRows();
    
    // Prepare CSV content
    let csvContent = '';
    
    // Add report header
    csvContent += `"Humeen ERP/MES - ${reportName}"\n`;
    csvContent += `"Generated on: ${new Date().toLocaleString()}"\n`;
    csvContent += `"Period: ${getDateRangeDisplay(period)}"\n\n`;
    
    // Add statistics summary
    csvContent += `"Statistics Summary"\n`;
    const stats = getStatsData();
    stats.forEach(stat => {
        csvContent += `"${stat.label}","${stat.value}"\n`;
    });
    csvContent += '\n';
    
    // Add table headers
    csvContent += tableHeaders.map(h => `"${h}"`).join(',') + '\n';
    
    // Add table rows
    tableRows.forEach(row => {
        csvContent += row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',') + '\n';
    });
    
    // Add footer
    csvContent += `\n"End of Report","Generated on: ${new Date().toLocaleString()}"`;
    
    // Create and download CSV file
    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' }); // Add BOM for UTF-8
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    const filename = `${reportType}_report_${new Date().toISOString().split('T')[0]}.csv`;
    
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showSuccess(`Excel file downloaded: ${filename}`);
}

// Helper: Get chart as base64 image
function getChartImage(chartId) {
    return new Promise((resolve) => {
        const canvas = document.getElementById(chartId);
        if (canvas) {
            // Convert canvas to base64 image
            const imageData = canvas.toDataURL('image/png');
            resolve(imageData);
        } else {
            resolve('');
        }
    });
}

// Helper: Get table headers
function getTableHeaders() {
    const headerRow = document.querySelector('#reportTableHeader tr');
    if (!headerRow) return [];
    
    return Array.from(headerRow.querySelectorAll('th')).map(th => th.textContent.trim());
}

// Helper: Get table rows
function getTableRows() {
    const rows = document.querySelectorAll('#reportTableBody tr');
    if (!rows.length) return [];
    
    return Array.from(rows).map(row => {
        return Array.from(row.querySelectorAll('td')).map(td => td.textContent.trim());
    }).filter(row => row.length > 0 && !row[0].includes('No data available'));
}

// Helper: Get stats data
function getStatsData() {
    const stats = [];
    for (let i = 1; i <= 4; i++) {
        const statElement = document.getElementById(`stat${i}`);
        const statCard = statElement?.closest('.stat-card-hover');
        if (statCard) {
            const label = statCard.querySelector('.text-sm.font-medium')?.textContent || '';
            const value = statElement.textContent || '';
            stats.push({ label, value });
        }
    }
    return stats;
}

// Helper: Get stats HTML for PDF
function getStatsHTML() {
    let html = '';
    for (let i = 1; i <= 4; i++) {
        const statElement = document.getElementById(`stat${i}`);
        const statCard = statElement?.closest('.stat-card-hover');
        if (statCard) {
            const label = statCard.querySelector('.text-sm.font-medium')?.textContent || '';
            const value = statElement.textContent || '';
            html += `
                <div class="stat-box">
                    <div class="stat-label">${label}</div>
                    <div class="stat-value">${value}</div>
                </div>
            `;
        }
    }
    return html;
}

// Helper: Get date range display
function getDateRangeDisplay(period) {
    const today = new Date();
    const endDate = formatDate(today.toISOString());
    
    let startDate;
    switch(period) {
        case 'today':
            return formatDate(today.toISOString());
        case 'week':
            const weekAgo = new Date();
            weekAgo.setDate(today.getDate() - 7);
            startDate = formatDate(weekAgo.toISOString());
            break;
        case 'month':
            const monthAgo = new Date();
            monthAgo.setMonth(today.getMonth() - 1);
            startDate = formatDate(monthAgo.toISOString());
            break;
        case 'quarter':
            const quarterAgo = new Date();
            quarterAgo.setMonth(today.getMonth() - 3);
            startDate = formatDate(quarterAgo.toISOString());
            break;
        case 'year':
            const yearAgo = new Date();
            yearAgo.setFullYear(today.getFullYear() - 1);
            startDate = formatDate(yearAgo.toISOString());
            break;
        case 'custom':
            const customStart = document.getElementById('startDate').value;
            const customEnd = document.getElementById('endDate').value;
            return `${formatDate(customStart)} to ${formatDate(customEnd)}`;
        default:
            return 'All Time';
    }
    
    return `${startDate} to ${formatDate(today.toISOString())}`;
}

// Show loading state
function showLoading() {
    const statsGrid = document.getElementById('reportStats');
    statsGrid.innerHTML = `
        <div class="col-span-4 bg-white rounded-xl border border-slate-200 p-8">
            <div class="flex items-center justify-center space-x-2">
                <svg class="animate-spin h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span class="text-sm text-slate-500">Generating report...</span>
            </div>
        </div>
    `;
}

// Show error message
function showError(message) {
    showToast(message, 'error');
}

function showSuccess(message) {
    showToast(message, 'success');
}

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    const colors = {
        error: 'bg-red-50 border-red-200 text-red-800',
        success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
        info: 'bg-blue-50 border-blue-200 text-blue-800'
    };

    const icons = {
        error: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />',
        success: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />',
        info: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />'
    };

    toast.className = `fixed top-20 right-6 ${colors[type]} border px-4 py-3 rounded-lg shadow-lg z-50 animate-slide-in`;
    toast.innerHTML = `
        <div class="flex items-center space-x-2">
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                ${icons[type]}
            </svg>
            <span class="text-sm font-medium">${message}</span>
        </div>
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slide-out 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 5000);
}

// Helper functions
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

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

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slide-in {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slide-out {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    @keyframes spin {
        from {
            transform: rotate(0deg);
        }
        to {
            transform: rotate(360deg);
        }
    }
    
    .animate-slide-in {
        animation: slide-in 0.3s ease forwards;
    }
    
    .animate-spin {
        animation: spin 1s linear infinite;
    }
`;
document.head.appendChild(style);

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateDateTime();
    setInterval(updateDateTime, 60000);
    initReportsPage();
});