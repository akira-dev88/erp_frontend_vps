// frontend/js/quality.js
let defectChart, stageDefectChart;

// Initialize quality page
async function initQualityPage() {
    try {
        // Load quality stats
        await loadQualityStats();
        
        // Load defect analysis charts
        await loadDefectAnalysis();
        
        // Load inspections
        await loadInspections();
        
        // Load rework queue
        await loadReworkQueue();
        
    } catch (error) {
        console.error('Failed to initialize quality page:', error);
        showError('Failed to load quality data');
    }
}

// Load quality statistics
async function loadQualityStats() {
    try {
        const defectAnalysis = await API.getDefectAnalysis('today');
        
        // Calculate stats
        const today = new Date().toISOString().split('T')[0];
        let todayInspections = 0;
        let passRate = 0;
        let criticalDefects = 0;
        let pendingRework = 0;
        
        if (defectAnalysis.data) {
            todayInspections = defectAnalysis.data.length;
            criticalDefects = defectAnalysis.data
                .filter(d => d.defect_severity === 'CRITICAL')
                .reduce((sum, d) => sum + d.defect_count, 0);
        }
        
        // Update UI
        document.getElementById('todayInspections').textContent = todayInspections;
        document.getElementById('passRate').textContent = passRate + '%';
        document.getElementById('criticalDefects').textContent = criticalDefects;
        document.getElementById('pendingRework').textContent = pendingRework;
        
    } catch (error) {
        console.error('Failed to load quality stats:', error);
    }
}

// Load defect analysis charts
async function loadDefectAnalysis(period = 'week') {
    try {
        const response = await API.getDefectAnalysis(period);
        const defects = response.data || [];
        
        // Prepare data for defect type chart
        const defectTypes = {};
        const stageDefects = {};
        
        defects.forEach(d => {
            // Group by defect type
            const type = d.defect_type || 'OTHER';
            defectTypes[type] = (defectTypes[type] || 0) + d.defect_count;
            
            // Group by stage
            const stage = d.stage_code || 'UNKNOWN';
            stageDefects[stage] = (stageDefects[stage] || 0) + d.defect_count;
        });
        
        // Update defect analysis chart
        const ctx1 = document.getElementById('defectAnalysisChart').getContext('2d');
        if (defectChart) defectChart.destroy();
        
        defectChart = new Chart(ctx1, {
            type: 'pie',
            data: {
                labels: Object.keys(defectTypes),
                datasets: [{
                    data: Object.values(defectTypes),
                    backgroundColor: ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right'
                    }
                }
            }
        });
        
        // Update stage defect chart
        const ctx2 = document.getElementById('stageDefectChart').getContext('2d');
        if (stageDefectChart) stageDefectChart.destroy();
        
        stageDefectChart = new Chart(ctx2, {
            type: 'bar',
            data: {
                labels: Object.keys(stageDefects),
                datasets: [{
                    label: 'Defect Count',
                    data: Object.values(stageDefects),
                    backgroundColor: '#ef4444',
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
        
    } catch (error) {
        console.error('Failed to load defect analysis:', error);
    }
}

// Load recent inspections
async function loadInspections() {
    const tbody = document.getElementById('inspectionsBody');
    
    // For demo, show sample data
    tbody.innerHTML = `
        <tr>
            <td><strong>BND-80092267</strong></td>
            <td>Final Inspection</td>
            <td>INSP-001</td>
            <td><span class="badge badge-success">PASSED</span></td>
            <td>2</td>
            <td>${new Date().toLocaleString()}</td>
            <td>
                <button class="btn btn-sm" onclick="viewInspectionDetails('BND-80092267')">👁️</button>
            </td>
        </tr>
        <tr>
            <td><strong>BND-80092268</strong></td>
            <td>Metal Detection</td>
            <td>QC-001</td>
            <td><span class="badge badge-success">CLEARED</span></td>
            <td>0</td>
            <td>${new Date(Date.now() - 3600000).toLocaleString()}</td>
            <td>
                <button class="btn btn-sm" onclick="viewInspectionDetails('BND-80092268')">👁️</button>
            </td>
        </tr>
    `;
}

// Load rework queue
async function loadReworkQueue() {
    const tbody = document.getElementById('reworkBody');
    
    // For demo, show sample data
    tbody.innerHTML = `
        <tr>
            <td><strong>BND-80092267</strong></td>
            <td>Sewing Defect</td>
            <td><span class="badge badge-warning">MAJOR</span></td>
            <td>Open seam at side</td>
            <td>QC-001</td>
            <td>${new Date().toLocaleDateString()}</td>
            <td>
                <button class="btn btn-sm btn-success" onclick="markReworkComplete('BND-80092267')">✓</button>
                <button class="btn btn-sm" onclick="viewBundleDetails('BND-80092267')">👁️</button>
            </td>
        </tr>
    `;
}

// Open final inspection modal
function openFinalInspectionModal() {
    document.getElementById('finalInspectionModal').classList.add('active');
}

// Close final inspection modal
function closeFinalInspectionModal() {
    document.getElementById('finalInspectionModal').classList.remove('active');
    document.getElementById('finalInspectionForm').reset();
}

// Submit final inspection
async function submitFinalInspection() {
    try {
        const bundleId = document.getElementById('inspectionBundleId').value;
        const data = {
            aql_level: parseFloat(document.getElementById('aqlLevel').value),
            sample_size: parseInt(document.getElementById('sampleSize').value),
            defect_found: parseInt(document.getElementById('defectsFound').value),
            defect_classification: document.getElementById('defectClassification').value,
            inspector_id: document.getElementById('inspectorId').value,
            remarks: document.getElementById('inspectionRemarks').value
        };
        
        // Validate
        if (!bundleId || !data.sample_size || data.defect_found === undefined) {
            alert('Please fill all required fields');
            return;
        }
        
        await API.recordFinalChecking(bundleId, data);
        
        alert('Final inspection recorded successfully!');
        closeFinalInspectionModal();
        loadInspections();
        loadQualityStats();
        
    } catch (error) {
        console.error('Failed to submit inspection:', error);
        alert('Failed to submit inspection: ' + error.message);
    }
}

// Open metal detection modal
function openMetalDetectionModal() {
    document.getElementById('metalDetectionModal').classList.add('active');
}

// Close metal detection modal
function closeMetalDetectionModal() {
    document.getElementById('metalDetectionModal').classList.remove('active');
    document.getElementById('metalDetectionForm').reset();
    document.getElementById('metalDetected').checked = false;
    document.getElementById('hourlyTestPassed').checked = true;
}

// Submit metal detection
async function submitMetalDetection() {
    try {
        const bundleId = document.getElementById('metalBundleId').value;
        const data = {
            needle_detector_reading: parseFloat(document.getElementById('detectorReading').value),
            hourly_test_passed: document.getElementById('hourlyTestPassed').checked,
            metal_detected: document.getElementById('metalDetected').checked,
            operator_id: document.getElementById('metalOperatorId').value
        };
        
        if (!bundleId) {
            alert('Please enter Bundle ID');
            return;
        }
        
        await API.recordMetalDetection(bundleId, data);
        
        alert('Metal detection recorded successfully!');
        closeMetalDetectionModal();
        loadInspections();
        
    } catch (error) {
        console.error('Failed to submit metal detection:', error);
        alert('Failed to submit metal detection: ' + error.message);
    }
}

// Open AQL calculator
function calculateAQL() {
    document.getElementById('aqlCalculatorModal').classList.add('active');
}

// Close AQL calculator
function closeAQLCalculatorModal() {
    document.getElementById('aqlCalculatorModal').classList.remove('active');
}

// Calculate AQL sample size
function calculateAQLSample() {
    const lotSize = parseInt(document.getElementById('calcLotSize').value);
    const aql = parseFloat(document.getElementById('calcAQL').value);
    
    // AQL sample size table (simplified)
    let sampleSize = 0;
    let accept = 0;
    let reject = 0;
    
    if (lotSize <= 8) {
        sampleSize = 2;
        accept = aql <= 1.5 ? 0 : 1;
        reject = accept + 1;
    } else if (lotSize <= 15) {
        sampleSize = 3;
        accept = aql <= 1.5 ? 0 : 1;
        reject = accept + 1;
    } else if (lotSize <= 25) {
        sampleSize = 5;
        accept = aql <= 1.5 ? 0 : 1;
        reject = accept + 1;
    } else if (lotSize <= 50) {
        sampleSize = 8;
        accept = aql <= 1.5 ? 0 : 1;
        reject = accept + 1;
    } else if (lotSize <= 90) {
        sampleSize = 13;
        accept = aql <= 1.5 ? 0 : 1;
        reject = accept + 1;
    } else if (lotSize <= 150) {
        sampleSize = 20;
        accept = aql <= 1.5 ? 0 : 2;
        reject = accept + 1;
    } else if (lotSize <= 280) {
        sampleSize = 32;
        accept = aql <= 1.5 ? 1 : 3;
        reject = accept + 1;
    } else if (lotSize <= 500) {
        sampleSize = 50;
        accept = aql <= 1.5 ? 1 : 5;
        reject = accept + 1;
    } else {
        sampleSize = 80;
        accept = aql <= 1.5 ? 2 : 7;
        reject = accept + 1;
    }
    
    document.getElementById('calcSampleSize').textContent = sampleSize;
    document.getElementById('calcAccept').textContent = accept;
    document.getElementById('calcReject').textContent = reject;
}

// Mark rework as complete
async function markReworkComplete(bundleId) {
    if (confirm('Mark this rework as completed?')) {
        try {
            // API call to mark rework complete
            alert('Rework marked as complete!');
            loadReworkQueue();
        } catch (error) {
            console.error('Failed to mark rework complete:', error);
        }
    }
}

// View inspection details
function viewInspectionDetails(bundleId) {
    window.location.href = `bundles.html?id=${bundleId}`;
}

// View bundle details
function viewBundleDetails(bundleId) {
    window.location.href = `bundles.html?id=${bundleId}`;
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

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    updateDateTime();
    setInterval(updateDateTime, 60000);
    initQualityPage();
    
    // Defect chart period change
    document.getElementById('defectChartPeriod').addEventListener('change', (e) => {
        loadDefectAnalysis(e.target.value);
    });
});