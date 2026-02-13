// frontend/js/reports.js
let reportChart1, reportChart2;

// Initialize reports page
async function initReportsPage() {
    try {
        setupEventListeners();
        generateReport(); // Generate default report
    } catch (error) {
        console.error('Failed to initialize reports page:', error);
        showError('Failed to load reports data');
    }
}

// Setup event listeners
function setupEventListeners() {
    // Show/hide custom date range
    document.getElementById('reportPeriod').addEventListener('change', function(e) {
        const customRange = document.getElementById('customDateRange');
        customRange.style.display = e.target.value === 'custom' ? 'block' : 'none';
    });
}

// Generate report
async function generateReport() {
    const reportType = document.getElementById('reportType').value;
    const period = document.getElementById('reportPeriod').value;
    
    // Show loading state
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
    // Update titles
    document.getElementById('chart1Title').textContent = 'Daily Production Output';
    document.getElementById('chart2Title').textContent = 'Order Completion Status';
    document.getElementById('reportTableTitle').textContent = 'Production Details';
    
    // Fetch data
    const orders = await API.getOrders();
    
    // Calculate stats
    const totalOrders = orders.data?.length || 0;
    const totalQuantity = orders.data?.reduce((sum, o) => sum + o.order_quantity, 0) || 0;
    const producedQuantity = orders.data?.reduce((sum, o) => sum + (o.produced_quantity || 0), 0) || 0;
    const completionRate = totalQuantity > 0 ? Math.round((producedQuantity / totalQuantity) * 100) : 0;
    
    // Update stats
    document.getElementById('reportStats').innerHTML = `
        <div class="stat-card">
            <div class="stat-info">
                <h3>Total Orders</h3>
                <div class="stat-number">${totalOrders}</div>
            </div>
            <div class="stat-icon">📦</div>
        </div>
        <div class="stat-card">
            <div class="stat-info">
                <h3>Total Quantity</h3>
                <div class="stat-number">${totalQuantity.toLocaleString()}</div>
            </div>
            <div class="stat-icon">📊</div>
        </div>
        <div class="stat-card">
            <div class="stat-info">
                <h3>Produced</h3>
                <div class="stat-number">${producedQuantity.toLocaleString()}</div>
            </div>
            <div class="stat-icon">✅</div>
        </div>
        <div class="stat-card">
            <div class="stat-info">
                <h3>Completion Rate</h3>
                <div class="stat-number">${completionRate}%</div>
            </div>
            <div class="stat-icon">📈</div>
        </div>
    `;
    
    // Update chart
    const ctx1 = document.getElementById('reportChart1').getContext('2d');
    if (reportChart1) reportChart1.destroy();
    
    // Sample production data
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const productionData = [450, 520, 480, 590, 610, 380, 200];
    
    reportChart1 = new Chart(ctx1, {
        type: 'line',
        data: {
            labels: days,
            datasets: [{
                label: 'Production Output',
                data: productionData,
                borderColor: '#2563eb',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
    
    // Second chart - Order status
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
                backgroundColor: ['#f59e0b', '#3b82f6', '#10b981', '#8b5cf6']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
    
    // Update table
    updateProductionTable(orders.data || []);
}

// Update production table
function updateProductionTable(orders) {
    const tbody = document.getElementById('reportTableBody');
    
    if (!orders || orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No data available</td></tr>';
        document.getElementById('recordCount').textContent = '0 records';
        return;
    }
    
    tbody.innerHTML = orders.map(order => `
        <tr>
            <td>${new Date(order.order_date).toLocaleDateString()}</td>
            <td>${order.po_number}</td>
            <td>${order.order_quantity}</td>
            <td>${order.produced_quantity || 0}</td>
            <td>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <div class="progress" style="flex: 1; width: 100px;">
                        <div class="progress-bar" style="width: ${order.completion_percent || 0}%;"></div>
                    </div>
                    <span>${order.completion_percent || 0}%</span>
                </div>
            </td>
        </tr>
    `).join('');
    
    document.getElementById('recordCount').textContent = `${orders.length} records`;
}

// Generate quality report
async function generateQualityReport(period) {
    // Update titles
    document.getElementById('chart1Title').textContent = 'Defect Trend';
    document.getElementById('chart2Title').textContent = 'Defect Severity Distribution';
    document.getElementById('reportTableTitle').textContent = 'Quality Inspection Details';
    
    // Fetch defect data
    const defectData = await API.getDefectAnalysis(period);
    
    // Update stats
    const totalDefects = defectData.data?.reduce((sum, d) => sum + d.defect_count, 0) || 0;
    const criticalDefects = defectData.data?.filter(d => d.defect_severity === 'CRITICAL')
        .reduce((sum, d) => sum + d.defect_count, 0) || 0;
    const majorDefects = defectData.data?.filter(d => d.defect_severity === 'MAJOR')
        .reduce((sum, d) => sum + d.defect_count, 0) || 0;
    const minorDefects = defectData.data?.filter(d => d.defect_severity === 'MINOR')
        .reduce((sum, d) => sum + d.defect_count, 0) || 0;
    
    document.getElementById('reportStats').innerHTML = `
        <div class="stat-card">
            <div class="stat-info">
                <h3>Total Defects</h3>
                <div class="stat-number">${totalDefects}</div>
            </div>
            <div class="stat-icon">⚠️</div>
        </div>
        <div class="stat-card">
            <div class="stat-info">
                <h3>Critical</h3>
                <div class="stat-number">${criticalDefects}</div>
            </div>
            <div class="stat-icon">🔴</div>
        </div>
        <div class="stat-card">
            <div class="stat-info">
                <h3>Major</h3>
                <div class="stat-number">${majorDefects}</div>
            </div>
            <div class="stat-icon">🟠</div>
        </div>
        <div class="stat-card">
            <div class="stat-info">
                <h3>Minor</h3>
                <div class="stat-number">${minorDefects}</div>
            </div>
            <div class="stat-icon">🟡</div>
        </div>
    `;
    
    // Update charts
    // ... chart code here
}

// Generate defect report
async function generateDefectReport(period) {
    // Similar implementation
}

// Generate efficiency report
async function generateEfficiencyReport(period) {
    // Similar implementation
}

// Generate inventory report
async function generateInventoryReport(period) {
    // Similar implementation
}

// Export report
function exportReport(format) {
    alert(`Exporting report as ${format.toUpperCase()}...\nThis feature will be implemented with backend integration.`);
}

// Show loading state
function showLoading() {
    const statsGrid = document.getElementById('reportStats');
    statsGrid.innerHTML = `
        <div class="stat-card">
            <div class="stat-info">
                <div class="spinner"></div>
            </div>
        </div>
    `;
}

// Show error message
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'alert alert-danger';
    errorDiv.textContent = message;
    document.querySelector('.container').prepend(errorDiv);
    
    setTimeout(() => errorDiv.remove(), 5000);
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
    setInterval(updateDateTime, 60000);
    initReportsPage();
});