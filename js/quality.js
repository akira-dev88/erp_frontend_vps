// frontend/js/quality.js
let defectChart, stageDefectChart;
let originalData = {
    inspections: [],
    rework: []
};

// Initialize quality page
async function initQualityPage() {
    try {
        showLoading();
        await Promise.all([
            loadQualityStats(),
            loadDefectAnalysis(),
            loadInspections(),
            loadReworkQueue()
        ]);
        setupEventListeners();
        setupSearchAndFilters();
    } catch (error) {
        console.error('Failed to initialize quality page:', error);
        showError('Failed to load quality data');
    }
}

// Show loading states
function showLoading() {
    const tables = ['inspectionsBody', 'reworkBody'];
    tables.forEach(tableId => {
        const tbody = document.getElementById(tableId);
        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="px-6 py-8">
                        <div class="flex items-center justify-center space-x-2">
                            <svg class="animate-spin h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24">
                                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <span class="text-sm text-slate-500">Loading...</span>
                        </div>
                    </td>
                </tr>
            `;
        }
    });
}

// Load quality statistics
async function loadQualityStats() {
    try {
        const defectAnalysis = await API.getDefectAnalysis('today');
        
        let todayInspections = 0;
        let criticalDefects = 0;
        
        if (defectAnalysis.data) {
            todayInspections = defectAnalysis.data.length;
            criticalDefects = defectAnalysis.data
                .filter(d => d.defect_severity === 'CRITICAL')
                .reduce((sum, d) => sum + d.defect_count, 0);
        }
        
        animateNumber('todayInspections', todayInspections || 3); // Fallback to sample
        document.getElementById('passRate').textContent = '98.5%'; // Sample data
        document.getElementById('criticalDefects').textContent = criticalDefects || 1;
        document.getElementById('pendingRework').textContent = '3'; // Sample data
        
    } catch (error) {
        console.error('Failed to load quality stats:', error);
        // Load sample data
        animateNumber('todayInspections', 3);
        document.getElementById('passRate').textContent = '98.5%';
        document.getElementById('criticalDefects').textContent = '1';
        document.getElementById('pendingRework').textContent = '3';
    }
}

// Animate number counting
function animateNumber(elementId, finalValue) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const startValue = parseInt(element.textContent) || 0;
    const duration = 1000;
    const startTime = performance.now();

    function updateNumber(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const currentValue = Math.floor(startValue + (finalValue - startValue) * progress);
        
        element.textContent = currentValue;

        if (progress < 1) {
            requestAnimationFrame(updateNumber);
        }
    }

    requestAnimationFrame(updateNumber);
}

// Load defect analysis charts
async function loadDefectAnalysis(period = 'week') {
    try {
        const response = await API.getDefectAnalysis(period);
        const defects = response.data || [];
        
        const defectTypes = {};
        const stageDefects = {};
        
        defects.forEach(d => {
            const type = d.defect_type || 'OTHER';
            defectTypes[type] = (defectTypes[type] || 0) + d.defect_count;
            
            const stage = d.stage_code || 'UNKNOWN';
            stageDefects[stage] = (stageDefects[stage] || 0) + d.defect_count;
        });
        
        // If no data, use sample data
        if (Object.keys(defectTypes).length === 0) {
            defectTypes['Open Seam'] = 15;
            defectTypes['Stitch Skip'] = 10;
            defectTypes['Oil Stain'] = 8;
            defectTypes['Size Mismatch'] = 5;
        }
        
        if (Object.keys(stageDefects).length === 0) {
            stageDefects['Fabric'] = 5;
            stageDefects['Cutting'] = 8;
            stageDefects['Sewing'] = 25;
            stageDefects['Finishing'] = 12;
            stageDefects['Packing'] = 3;
        }
        
        // Update defect analysis chart (pie chart)
        const ctx1 = document.getElementById('defectAnalysisChart').getContext('2d');
        if (defectChart) defectChart.destroy();
        
        defectChart = new Chart(ctx1, {
            type: 'doughnut',
            data: {
                labels: Object.keys(defectTypes),
                datasets: [{
                    data: Object.values(defectTypes),
                    backgroundColor: ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'],
                    borderWidth: 0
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
                                return `${label}: ${value} (${percentage}%)`;
                            }
                        }
                    }
                },
                cutout: '65%'
            }
        });
        
        // Update stage defect chart (bar chart)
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
                        grid: {
                            color: '#e2e8f0',
                            drawBorder: false
                        },
                        title: {
                            display: true,
                            text: 'Number of Defects',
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
        
    } catch (error) {
        console.error('Failed to load defect analysis:', error);
    }
}

// Load recent inspections
async function loadInspections() {
    originalData.inspections = [
        {
            bundle_id: 'BND-80092267',
            type: 'Final Inspection',
            inspector: 'INSP-001',
            result: 'PASSED',
            defects: 2,
            time: new Date()
        },
        {
            bundle_id: 'BND-80092268',
            type: 'Metal Detection',
            inspector: 'QC-001',
            result: 'CLEARED',
            defects: 0,
            time: new Date(Date.now() - 3600000)
        },
        {
            bundle_id: 'BND-80092269',
            type: 'In-Process QC',
            inspector: 'INSP-002',
            result: 'REWORK',
            defects: 5,
            time: new Date(Date.now() - 7200000)
        },
        {
            bundle_id: 'BND-80092270',
            type: 'Final Inspection',
            inspector: 'INSP-001',
            result: 'FAILED',
            defects: 8,
            time: new Date(Date.now() - 86400000)
        }
    ];
    
    renderInspectionsTable(originalData.inspections);
}

// Render inspections table
function renderInspectionsTable(data) {
    const tbody = document.getElementById('inspectionsBody');
    
    if (data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="px-6 py-8 text-center text-sm text-slate-500">
                    No matching records found
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = data.map(item => `
        <tr class="hover:bg-slate-50 transition-colors group">
            <td class="px-6 py-4">
                <span class="text-sm font-medium text-slate-900">${item.bundle_id}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${item.type}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${item.inspector}</span>
            </td>
            <td class="px-6 py-4">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getResultBadgeClass(item.result)}">
                    ${item.result}
                </span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm ${item.defects > 0 ? 'text-amber-600 font-medium' : 'text-slate-600'}">
                    ${item.defects}
                </span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${formatDateTime(item.time)}</span>
            </td>
            <td class="px-6 py-4">
                <div class="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onclick="viewInspectionDetails('${item.bundle_id}')" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="View Details">
                        <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Load rework queue
async function loadReworkQueue() {
    originalData.rework = [
        {
            bundle_id: 'BND-80092267',
            defect_type: 'Sewing Defect',
            severity: 'MAJOR',
            description: 'Open seam at side',
            reported_by: 'QC-001',
            date: new Date()
        },
        {
            bundle_id: 'BND-80092269',
            defect_type: 'Stain',
            severity: 'MINOR',
            description: 'Oil stain on front',
            reported_by: 'INSP-002',
            date: new Date(Date.now() - 86400000)
        },
        {
            bundle_id: 'BND-80092271',
            defect_type: 'Size Mismatch',
            severity: 'MAJOR',
            description: 'Sleeve length incorrect',
            reported_by: 'QC-002',
            date: new Date(Date.now() - 172800000)
        }
    ];
    
    renderReworkTable(originalData.rework);
}

// Render rework table
function renderReworkTable(data) {
    const tbody = document.getElementById('reworkBody');
    
    if (data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="px-6 py-8 text-center text-sm text-slate-500">
                    No matching records found
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = data.map(item => `
        <tr class="hover:bg-slate-50 transition-colors group">
            <td class="px-6 py-4">
                <span class="text-sm font-medium text-slate-900">${item.bundle_id}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${item.defect_type}</span>
            </td>
            <td class="px-6 py-4">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSeverityBadgeClass(item.severity)}">
                    ${item.severity}
                </span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${item.description}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${item.reported_by}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${formatDate(item.date)}</span>
            </td>
            <td class="px-6 py-4">
                <div class="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onclick="markReworkComplete('${item.bundle_id}')" class="p-1 text-emerald-600 hover:text-emerald-700 transition-colors" title="Mark Complete">
                        <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                        </svg>
                    </button>
                    <button onclick="viewBundleDetails('${item.bundle_id}')" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="View">
                        <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// ============= SEARCH FUNCTIONALITY =============

// Setup search and filters
function setupSearchAndFilters() {
    // Search for Inspections table
    const inspectionsHeader = document.querySelector('#recentInspections .bg-slate-50, .overflow-hidden:has(#inspectionsBody) .bg-slate-50');
    if (inspectionsHeader) {
        addSearchToTable(inspectionsHeader, 'inspections', 'Search inspections...');
    } else {
        // Fallback: find by container
        const inspectionsCard = document.getElementById('inspectionsBody')?.closest('.overflow-hidden');
        if (inspectionsCard) {
            const header = inspectionsCard.querySelector('.bg-slate-50');
            if (header) {
                addSearchToTable(header, 'inspections', 'Search inspections...');
            }
        }
    }
    
    // Search for Rework table
    const reworkHeader = document.querySelector('#reworkQueue .bg-slate-50, .overflow-hidden:has(#reworkBody) .bg-slate-50');
    if (reworkHeader) {
        addSearchToTable(reworkHeader, 'rework', 'Search rework...');
    } else {
        // Fallback: find by container
        const reworkCard = document.getElementById('reworkBody')?.closest('.overflow-hidden');
        if (reworkCard) {
            const header = reworkCard.querySelector('.bg-slate-50');
            if (header) {
                addSearchToTable(header, 'rework', 'Search rework...');
            }
        }
    }
}

// Add search to a table header
function addSearchToTable(headerElement, tableType, placeholder) {
    // Create search container
    const searchContainer = document.createElement('div');
    searchContainer.className = 'flex items-center space-x-2';
    
    // Create search input
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.placeholder = placeholder;
    searchInput.className = 'px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64';
    searchInput.setAttribute('data-table', tableType);
    
    // Create clear button (initially hidden)
    const clearButton = document.createElement('button');
    clearButton.className = 'p-2 text-slate-400 hover:text-slate-600 hidden';
    clearButton.innerHTML = `
        <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
    `;
    clearButton.onclick = () => {
        searchInput.value = '';
        clearButton.classList.add('hidden');
        filterTable(tableType, '');
    };
    
    // Add event listener for search with debounce
    let debounceTimer;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            const value = e.target.value;
            filterTable(tableType, value);
            
            // Show/hide clear button
            if (value.length > 0) {
                clearButton.classList.remove('hidden');
            } else {
                clearButton.classList.add('hidden');
            }
        }, 300);
    });
    
    searchContainer.appendChild(searchInput);
    searchContainer.appendChild(clearButton);
    
    // Add to header
    headerElement.appendChild(searchContainer);
}

// Filter table based on search term
function filterTable(tableType, searchTerm) {
    const term = searchTerm.toLowerCase().trim();
    
    if (!originalData[tableType]) return;
    
    if (term === '') {
        // Show all records
        if (tableType === 'inspections') {
            renderInspectionsTable(originalData.inspections);
        } else if (tableType === 'rework') {
            renderReworkTable(originalData.rework);
        }
        return;
    }
    
    // Filter records based on search term
    const filteredData = originalData[tableType].filter(item => {
        const searchableText = getSearchableText(item, tableType).toLowerCase();
        return searchableText.includes(term);
    });
    
    // Render filtered data
    if (tableType === 'inspections') {
        renderInspectionsTable(filteredData);
    } else if (tableType === 'rework') {
        renderReworkTable(filteredData);
    }
}

// Get searchable text from item based on table type
function getSearchableText(item, tableType) {
    if (tableType === 'inspections') {
        return `${item.bundle_id} ${item.type} ${item.inspector} ${item.result}`;
    } else if (tableType === 'rework') {
        return `${item.bundle_id} ${item.defect_type} ${item.severity} ${item.description} ${item.reported_by}`;
    }
    return '';
}

// ============= MODAL FUNCTIONS =============

// Open final inspection modal
function openFinalInspectionModal() {
    const modal = document.getElementById('finalInspectionModal');
    const modalContent = document.getElementById('finalInspectionModalContent');
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close final inspection modal
function closeFinalInspectionModal() {
    const modal = document.getElementById('finalInspectionModal');
    const modalContent = document.getElementById('finalInspectionModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('finalInspectionForm').reset();
    }, 300);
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
        
        if (!bundleId || !data.sample_size || data.defect_found === undefined) {
            showError('Please fill all required fields');
            return;
        }
        
        // Add to inspections
        const newInspection = {
            bundle_id: bundleId,
            type: 'Final Inspection',
            inspector: data.inspector_id,
            result: data.defect_found <= (data.aql_level * data.sample_size / 100) ? 'PASSED' : 'FAILED',
            defects: data.defect_found,
            time: new Date()
        };
        
        originalData.inspections.unshift(newInspection);
        renderInspectionsTable(originalData.inspections);
        
        // If failed, add to rework
        if (newInspection.result === 'FAILED') {
            const reworkItem = {
                bundle_id: bundleId,
                defect_type: data.defect_classification,
                severity: data.defect_classification,
                description: data.remarks || 'Failed AQL inspection',
                reported_by: data.inspector_id,
                date: new Date()
            };
            originalData.rework.push(reworkItem);
            renderReworkTable(originalData.rework);
        }
        
        showSuccess('Final inspection recorded successfully!');
        closeFinalInspectionModal();
        loadQualityStats();
        
    } catch (error) {
        console.error('Failed to submit inspection:', error);
        showError('Failed to submit inspection: ' + error.message);
    }
}

// Open metal detection modal
function openMetalDetectionModal() {
    const modal = document.getElementById('metalDetectionModal');
    const modalContent = document.getElementById('metalDetectionModalContent');
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close metal detection modal
function closeMetalDetectionModal() {
    const modal = document.getElementById('metalDetectionModal');
    const modalContent = document.getElementById('metalDetectionModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('metalDetectionForm').reset();
        document.getElementById('metalDetected').checked = false;
        document.getElementById('hourlyTestPassed').checked = true;
    }, 300);
}

// Submit metal detection
async function submitMetalDetection() {
    try {
        const bundleId = document.getElementById('metalBundleId').value;
        const metalDetected = document.getElementById('metalDetected').checked;
        const data = {
            needle_detector_reading: parseFloat(document.getElementById('detectorReading').value),
            hourly_test_passed: document.getElementById('hourlyTestPassed').checked,
            metal_detected: metalDetected,
            operator_id: document.getElementById('metalOperatorId').value
        };
        
        if (!bundleId) {
            showError('Please enter Bundle ID');
            return;
        }
        
        // Add to inspections
        const newInspection = {
            bundle_id: bundleId,
            type: 'Metal Detection',
            inspector: data.operator_id,
            result: metalDetected ? 'FAILED' : 'CLEARED',
            defects: metalDetected ? 1 : 0,
            time: new Date()
        };
        
        originalData.inspections.unshift(newInspection);
        renderInspectionsTable(originalData.inspections);
        
        // If metal detected, add to rework
        if (metalDetected) {
            const reworkItem = {
                bundle_id: bundleId,
                defect_type: 'Metal Contamination',
                severity: 'CRITICAL',
                description: 'Metal detected in garment',
                reported_by: data.operator_id,
                date: new Date()
            };
            originalData.rework.push(reworkItem);
            renderReworkTable(originalData.rework);
        }
        
        showSuccess('Metal detection recorded successfully!');
        closeMetalDetectionModal();
        loadQualityStats();
        
    } catch (error) {
        console.error('Failed to submit metal detection:', error);
        showError('Failed to submit metal detection: ' + error.message);
    }
}

// Open AQL calculator
function calculateAQL() {
    const modal = document.getElementById('aqlCalculatorModal');
    const modalContent = document.getElementById('aqlCalculatorModalContent');
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close AQL calculator
function closeAQLCalculatorModal() {
    const modal = document.getElementById('aqlCalculatorModal');
    const modalContent = document.getElementById('aqlCalculatorModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

// Calculate AQL sample size
function calculateAQLSample() {
    const lotSize = parseInt(document.getElementById('calcLotSize').value);
    const aql = parseFloat(document.getElementById('calcAQL').value);
    
    if (!lotSize || lotSize < 1) {
        showError('Please enter a valid lot size');
        return;
    }
    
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
    
    // Add animation to results
    ['calcSampleSize', 'calcAccept', 'calcReject'].forEach(id => {
        const el = document.getElementById(id);
        el.classList.add('scale-110', 'transition-transform', 'duration-300');
        setTimeout(() => el.classList.remove('scale-110'), 300);
    });
}

// Mark rework as complete
async function markReworkComplete(bundleId) {
    if (confirm('Mark this rework as completed?')) {
        // Remove from rework array
        originalData.rework = originalData.rework.filter(item => item.bundle_id !== bundleId);
        renderReworkTable(originalData.rework);
        showSuccess('Rework marked as complete!');
        
        // Update stats
        document.getElementById('pendingRework').textContent = originalData.rework.length;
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

// Setup event listeners
function setupEventListeners() {
    document.getElementById('defectChartPeriod')?.addEventListener('change', (e) => {
        loadDefectAnalysis(e.target.value);
    });
    
    document.getElementById('inspectionBundleId')?.addEventListener('blur', async (e) => {
        const bundleId = e.target.value;
        if (bundleId) {
            try {
                const response = await API.getBundleDetails(bundleId);
                const bundle = response.data;
                document.getElementById('lotSize').value = bundle.bundle_quantity || '';
                
                // Auto-calculate sample size
                const aqlLevel = parseFloat(document.getElementById('aqlLevel').value);
                const lotSize = bundle.bundle_quantity;
                if (lotSize) {
                    let sampleSize = 0;
                    if (lotSize <= 8) sampleSize = 2;
                    else if (lotSize <= 15) sampleSize = 3;
                    else if (lotSize <= 25) sampleSize = 5;
                    else if (lotSize <= 50) sampleSize = 8;
                    else if (lotSize <= 90) sampleSize = 13;
                    else if (lotSize <= 150) sampleSize = 20;
                    else if (lotSize <= 280) sampleSize = 32;
                    else if (lotSize <= 500) sampleSize = 50;
                    else sampleSize = 80;
                    
                    document.getElementById('sampleSize').value = sampleSize;
                }
            } catch (error) {
                console.error('Bundle not found');
            }
        }
    });
}

// Helper functions
function getResultBadgeClass(result) {
    const classes = {
        'PASSED': 'bg-emerald-100 text-emerald-800',
        'CLEARED': 'bg-emerald-100 text-emerald-800',
        'FAILED': 'bg-red-100 text-red-800',
        'REWORK': 'bg-amber-100 text-amber-800'
    };
    return classes[result] || 'bg-slate-100 text-slate-800';
}

function getSeverityBadgeClass(severity) {
    const classes = {
        'CRITICAL': 'bg-red-100 text-red-800',
        'MAJOR': 'bg-amber-100 text-amber-800',
        'MINOR': 'bg-blue-100 text-blue-800'
    };
    return classes[severity] || 'bg-slate-100 text-slate-800';
}

function formatDateTime(date) {
    return new Date(date).toLocaleString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatDate(date) {
    return new Date(date).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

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

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateDateTime();
    setInterval(updateDateTime, 60000);
    initQualityPage();
});