// frontend/js/cutting.js
let currentTab = 'markers';
let originalData = {
    markers: [],
    spreading: [],
    cutting: [],
    inspection: []
};

// Initialize cutting page
async function initCuttingPage() {
    try {
        showLoading();
        await Promise.all([
            loadCuttingStats(),
            loadMarkers(),
            loadSpreading(),
            loadCutting(),
            loadPanelInspections(),
            loadPOOptions(),
            loadBundleOptions()
        ]);
        setupSearchAndFilters();
    } catch (error) {
        console.error('Failed to initialize cutting page:', error);
        showError('Failed to load cutting data');
    }
}

// Show loading states
function showLoading() {
    const tables = ['markersBody', 'spreadingBody', 'cuttingBody', 'inspectionBody'];
    tables.forEach(tableId => {
        const tbody = document.getElementById(tableId);
        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" class="px-6 py-8">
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

// Switch tabs
function switchTab(tab) {
    currentTab = tab;
    
    const tabs = ['markers', 'spreading', 'cutting', 'inspection'];
    tabs.forEach(t => {
        const btn = document.getElementById(`tab${t.charAt(0).toUpperCase() + t.slice(1)}Btn`);
        const content = document.getElementById(`${t}Tab`);
        
        if (t === tab) {
            btn.className = 'px-4 py-2 text-sm font-medium border-b-2 border-indigo-600 text-indigo-600';
            content.classList.remove('hidden');
        } else {
            btn.className = 'px-4 py-2 text-sm font-medium text-slate-500 hover:text-slate-700';
            content.classList.add('hidden');
        }
    });
    
    // Clear search input when switching tabs
    const searchInput = document.querySelector(`input[data-tab="${tab}"]`);
    if (searchInput) {
        searchInput.value = '';
    }
}

// Load cutting stats
async function loadCuttingStats() {
    try {
        // In production, fetch from API
        animateNumber('approvedMarkers', 5);
        animateNumber('todaySpreads', 3);
        animateNumber('todayCuts', 8);
        document.getElementById('rejectRate').textContent = '2.5%';
    } catch (error) {
        console.error('Error loading cutting stats:', error);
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

// Load markers
async function loadMarkers() {
    try {
        originalData.markers = [
            {
                marker_id: 'MKR-001',
                po_number: 'PO-2024-001',
                style_code: 'TS-BSC-01',
                efficiency: 85.5,
                ply_height: 100,
                table_length: 20,
                status: 'APPROVED',
                created_at: new Date().toISOString()
            },
            {
                marker_id: 'MKR-002',
                po_number: 'PO-2024-002',
                style_code: 'SH-FML-01',
                efficiency: 82.3,
                ply_height: 80,
                table_length: 18,
                status: 'PENDING',
                created_at: new Date().toISOString()
            },
            {
                marker_id: 'MKR-003',
                po_number: 'PO-2024-003',
                style_code: 'DN-CLS-01',
                efficiency: 78.5,
                ply_height: 60,
                table_length: 15,
                status: 'PENDING',
                created_at: new Date().toISOString()
            },
            {
                marker_id: 'MKR-004',
                po_number: 'PO-2024-004',
                style_code: 'PL-POL-01',
                efficiency: 91.2,
                ply_height: 120,
                table_length: 22,
                status: 'APPROVED',
                created_at: new Date().toISOString()
            },
            {
                marker_id: 'MKR-005',
                po_number: 'PO-2024-005',
                style_code: 'TR-TRK-01',
                efficiency: 88.7,
                ply_height: 90,
                table_length: 19,
                status: 'APPROVED',
                created_at: new Date().toISOString()
            }
        ];
        
        renderMarkersTable(originalData.markers);
        
    } catch (error) {
        console.error('Error loading markers:', error);
    }
}

// Render markers table
function renderMarkersTable(data) {
    const tbody = document.getElementById('markersBody');
    const countSpan = document.getElementById('markersCount');
    
    countSpan.textContent = `${data.length} markers`;
    
    if (data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" class="px-6 py-8 text-center text-sm text-slate-500">
                    No matching records found
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = data.map(marker => `
        <tr class="hover:bg-slate-50 transition-colors group">
            <td class="px-6 py-4">
                <span class="text-sm font-medium text-slate-900">${marker.marker_id}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${marker.po_number}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${marker.style_code}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm font-medium ${marker.efficiency < 82 ? 'text-red-600' : 'text-emerald-600'}">
                    ${marker.efficiency}%
                    ${marker.efficiency < 82 ? 
                        '<span class="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">Below 82%</span>' : 
                        ''}
                </span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${marker.ply_height}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${marker.table_length}m</span>
            </td>
            <td class="px-6 py-4">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${marker.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                    ${marker.status}
                </span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${formatDate(marker.created_at)}</span>
            </td>
            <td class="px-6 py-4">
                <div class="flex items-center space-x-2">
                    ${marker.status === 'PENDING' ? 
                        `<button onclick="approveMarker('${marker.marker_id}')" class="inline-flex items-center px-2 py-1 bg-emerald-100 text-emerald-700 text-xs font-medium rounded hover:bg-emerald-200 transition-colors">
                            <svg class="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                            </svg>
                            Approve
                        </button>` : 
                        `<button onclick="viewMarker('${marker.marker_id}')" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="View">
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                        </button>`
                    }
                </div>
            </td>
        </tr>
    `).join('');
}

// Load spreading records
async function loadSpreading() {
    try {
        originalData.spreading = [
            {
                spreading_id: 'SPR-001',
                marker_id: 'MKR-001',
                table_no: 'TBL-01',
                actual_plies: 100,
                planned_plies: 100,
                length_consumed: 500,
                operator_name: 'Rajesh',
                start_time: new Date().toISOString()
            },
            {
                spreading_id: 'SPR-002',
                marker_id: 'MKR-001',
                table_no: 'TBL-02',
                actual_plies: 95,
                planned_plies: 100,
                length_consumed: 475,
                operator_name: 'Suresh',
                start_time: new Date().toISOString()
            },
            {
                spreading_id: 'SPR-003',
                marker_id: 'MKR-002',
                table_no: 'TBL-01',
                actual_plies: 80,
                planned_plies: 80,
                length_consumed: 400,
                operator_name: 'Ramesh',
                start_time: new Date().toISOString()
            },
            {
                spreading_id: 'SPR-004',
                marker_id: 'MKR-003',
                table_no: 'TBL-03',
                actual_plies: 60,
                planned_plies: 60,
                length_consumed: 300,
                operator_name: 'Dinesh',
                start_time: new Date().toISOString()
            }
        ];
        
        renderSpreadingTable(originalData.spreading);
        
    } catch (error) {
        console.error('Error loading spreading:', error);
    }
}

// Render spreading table
function renderSpreadingTable(data) {
    const tbody = document.getElementById('spreadingBody');
    const countSpan = document.getElementById('spreadingCount');
    
    countSpan.textContent = `${data.length} records`;
    
    if (data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" class="px-6 py-8 text-center text-sm text-slate-500">
                    No matching records found
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = data.map(spread => `
        <tr class="hover:bg-slate-50 transition-colors group">
            <td class="px-6 py-4">
                <span class="text-sm font-medium text-slate-900">${spread.spreading_id}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${spread.marker_id}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${spread.table_no}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm font-medium ${spread.actual_plies !== spread.planned_plies ? 'text-amber-600' : 'text-emerald-600'}">
                    ${spread.actual_plies}
                    ${spread.actual_plies !== spread.planned_plies ? ' ⚠️' : ''}
                </span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${spread.planned_plies}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${spread.length_consumed}m</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${spread.operator_name}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${formatDate(spread.start_time)}</span>
            </td>
            <td class="px-6 py-4">
                <div class="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onclick="viewSpreading('${spread.spreading_id}')" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="View">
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

// Load cutting records
async function loadCutting() {
    try {
        originalData.cutting = [
            {
                cutting_id: 'CUT-001',
                bundle_id: 'BND-001',
                panel_count: 8,
                marker_panel_count: 8,
                reject_panels: 0,
                machine_name: 'Cutting Machine 1',
                operator_name: 'Ramesh',
                cutting_time: new Date().toISOString()
            },
            {
                cutting_id: 'CUT-002',
                bundle_id: 'BND-002',
                panel_count: 8,
                marker_panel_count: 8,
                reject_panels: 1,
                machine_name: 'Cutting Machine 2',
                operator_name: 'Dinesh',
                cutting_time: new Date().toISOString()
            },
            {
                cutting_id: 'CUT-003',
                bundle_id: 'BND-003',
                panel_count: 6,
                marker_panel_count: 6,
                reject_panels: 0,
                machine_name: 'Cutting Machine 1',
                operator_name: 'Ramesh',
                cutting_time: new Date().toISOString()
            },
            {
                cutting_id: 'CUT-004',
                bundle_id: 'BND-004',
                panel_count: 8,
                marker_panel_count: 8,
                reject_panels: 2,
                machine_name: 'Cutting Machine 3',
                operator_name: 'Mahesh',
                cutting_time: new Date().toISOString()
            }
        ];
        
        renderCuttingTable(originalData.cutting);
        
    } catch (error) {
        console.error('Error loading cutting:', error);
    }
}

// Render cutting table
function renderCuttingTable(data) {
    const tbody = document.getElementById('cuttingBody');
    const countSpan = document.getElementById('cuttingCount');
    
    countSpan.textContent = `${data.length} records`;
    
    if (data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" class="px-6 py-8 text-center text-sm text-slate-500">
                    No matching records found
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = data.map(cut => `
        <tr class="hover:bg-slate-50 transition-colors group">
            <td class="px-6 py-4">
                <span class="text-sm font-medium text-slate-900">${cut.cutting_id}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${cut.bundle_id}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm font-medium ${cut.panel_count !== cut.marker_panel_count ? 'text-amber-600' : 'text-emerald-600'}">
                    ${cut.panel_count}
                </span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${cut.marker_panel_count}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm ${cut.reject_panels > 0 ? 'text-red-600 font-medium' : 'text-slate-600'}">
                    ${cut.reject_panels}
                </span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${cut.machine_name}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${cut.operator_name}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${formatDate(cut.cutting_time)}</span>
            </td>
            <td class="px-6 py-4">
                <div class="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onclick="viewCutting('${cut.cutting_id}')" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="View">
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

// Load panel inspections
async function loadPanelInspections() {
    try {
        originalData.inspection = [
            {
                bundle_id: 'BND-001',
                total_panels: 500,
                defect_count: 5,
                defect_percent: 1.0,
                rework_qty: 3,
                reject_qty: 2,
                status: 'APPROVED',
                inspector_name: 'QC-001'
            },
            {
                bundle_id: 'BND-002',
                total_panels: 400,
                defect_count: 10,
                defect_percent: 2.5,
                rework_qty: 8,
                reject_qty: 2,
                status: 'REWORK',
                inspector_name: 'QC-002'
            },
            {
                bundle_id: 'BND-003',
                total_panels: 600,
                defect_count: 4,
                defect_percent: 0.67,
                rework_qty: 2,
                reject_qty: 2,
                status: 'APPROVED',
                inspector_name: 'QC-001'
            },
            {
                bundle_id: 'BND-004',
                total_panels: 350,
                defect_count: 12,
                defect_percent: 3.43,
                rework_qty: 10,
                reject_qty: 2,
                status: 'REWORK',
                inspector_name: 'QC-003'
            },
            {
                bundle_id: 'BND-005',
                total_panels: 450,
                defect_count: 25,
                defect_percent: 5.56,
                rework_qty: 0,
                reject_qty: 25,
                status: 'REJECTED',
                inspector_name: 'QC-002'
            }
        ];
        
        renderInspectionTable(originalData.inspection);
        
    } catch (error) {
        console.error('Error loading inspections:', error);
    }
}

// Render inspection table
function renderInspectionTable(data) {
    const tbody = document.getElementById('inspectionBody');
    const countSpan = document.getElementById('inspectionCount');
    
    countSpan.textContent = `${data.length} inspections`;
    
    if (data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" class="px-6 py-8 text-center text-sm text-slate-500">
                    No matching records found
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = data.map(insp => {
        const statusClass = insp.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                           insp.status === 'REWORK' ? 'bg-amber-100 text-amber-800' :
                           'bg-red-100 text-red-800';
        
        return `
            <tr class="hover:bg-slate-50 transition-colors group">
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${insp.bundle_id}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${insp.total_panels}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${insp.defect_count}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm font-medium ${insp.defect_percent >= 5 ? 'text-red-600' : insp.defect_percent >= 2 ? 'text-amber-600' : 'text-emerald-600'}">
                        ${insp.defect_percent}%
                    </span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${insp.rework_qty}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${insp.reject_qty}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClass}">
                        ${insp.status}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${insp.inspector_name}</span>
                </td>
                <td class="px-6 py-4">
                    <div class="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onclick="viewInspection('${insp.bundle_id}')" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="View">
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// Load PO options for marker modal
async function loadPOOptions() {
    try {
        const orders = await API.getOrders();
        const poSelect = document.getElementById('markerPO');
        
        if (orders.data && orders.data.length > 0) {
            poSelect.innerHTML = '<option value="">Select PO</option>' + 
                orders.data.map(o => `<option value="${o.id}">${o.po_number} - ${o.style_code}</option>`).join('');
        }
    } catch (error) {
        console.error('Error loading PO options:', error);
    }
}

// Load bundle options for cutting modal
async function loadBundleOptions() {
    try {
        const bundles = await API.request('/bundles');
        const bundleSelect = document.getElementById('cuttingBundle');
        const spreadingSelect = document.getElementById('cuttingSpreading');
        
        if (bundles.data && bundles.data.length > 0) {
            bundleSelect.innerHTML = '<option value="">Select Bundle</option>' + 
                bundles.data.map(b => `<option value="${b.id}">${b.bundle_id}</option>`).join('');
        }
        
        spreadingSelect.innerHTML = '<option value="">Select Spreading</option>' + 
            '<option value="1">SPR-001</option>' +
            '<option value="2">SPR-002</option>' +
            '<option value="3">SPR-003</option>';
            
    } catch (error) {
        console.error('Error loading bundle options:', error);
    }
}

// ============= SEARCH FUNCTIONALITY =============

// Setup search and filters
function setupSearchAndFilters() {
    const tabs = ['markers', 'spreading', 'cutting', 'inspection'];
    
    tabs.forEach(tab => {
        const tabContent = document.getElementById(`${tab}Tab`);
        if (!tabContent) return;
        
        const headerDiv = tabContent.querySelector('.bg-white .flex.items-center.justify-between');
        if (!headerDiv) return;
        
        // Create search container
        const searchContainer = document.createElement('div');
        searchContainer.className = 'flex items-center space-x-2';
        
        // Create search input
        const searchInput = document.createElement('input');
        searchInput.type = 'text';
        searchInput.placeholder = `Search ${tab}...`;
        searchInput.className = 'px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64';
        searchInput.setAttribute('data-tab', tab);
        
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
            filterTable(tab, '');
        };
        
        // Add event listener for search with debounce
        let debounceTimer;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                const value = e.target.value;
                filterTable(tab, value);
                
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
        
        // Add search container to header
        headerDiv.appendChild(searchContainer);
    });
}

// Filter table based on search term
function filterTable(tab, searchTerm) {
    const term = searchTerm.toLowerCase().trim();
    
    if (!originalData[tab]) return;
    
    if (term === '') {
        // Show all records
        switch(tab) {
            case 'markers':
                renderMarkersTable(originalData.markers);
                break;
            case 'spreading':
                renderSpreadingTable(originalData.spreading);
                break;
            case 'cutting':
                renderCuttingTable(originalData.cutting);
                break;
            case 'inspection':
                renderInspectionTable(originalData.inspection);
                break;
        }
        return;
    }
    
    // Filter records based on search term
    const filteredData = originalData[tab].filter(item => {
        const searchableText = getSearchableText(item, tab).toLowerCase();
        return searchableText.includes(term);
    });
    
    // Render filtered data
    switch(tab) {
        case 'markers':
            renderMarkersTable(filteredData);
            break;
        case 'spreading':
            renderSpreadingTable(filteredData);
            break;
        case 'cutting':
            renderCuttingTable(filteredData);
            break;
        case 'inspection':
            renderInspectionTable(filteredData);
            break;
    }
}

// Get searchable text from item based on tab
function getSearchableText(item, tab) {
    switch(tab) {
        case 'markers':
            return `${item.marker_id} ${item.po_number} ${item.style_code} ${item.status}`;
        case 'spreading':
            return `${item.spreading_id} ${item.marker_id} ${item.table_no} ${item.operator_name}`;
        case 'cutting':
            return `${item.cutting_id} ${item.bundle_id} ${item.machine_name} ${item.operator_name}`;
        case 'inspection':
            return `${item.bundle_id} ${item.status} ${item.inspector_name}`;
        default:
            return '';
    }
}

// ============= MODAL FUNCTIONS =============

// Open marker modal
function openMarkerModal() {
    const modal = document.getElementById('markerModal');
    const modalContent = document.getElementById('markerModalContent');
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close marker modal
function closeMarkerModal() {
    const modal = document.getElementById('markerModal');
    const modalContent = document.getElementById('markerModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('markerForm').reset();
    }, 300);
}

// Create marker
async function createMarker() {
    try {
        const efficiency = parseFloat(document.getElementById('efficiency').value);
        
        if (efficiency < 82) {
            if (!confirm(`Efficiency ${efficiency}% is below minimum 82%. Continue anyway?`)) {
                return;
            }
        }
        
        const markerData = {
            po_id: parseInt(document.getElementById('markerPO').value),
            marker_name: document.getElementById('markerName').value,
            efficiency_percent: efficiency,
            ply_height: parseInt(document.getElementById('plyHeight').value),
            table_length: parseFloat(document.getElementById('tableLength').value),
            fabric_width: parseInt(document.getElementById('fabricWidth').value),
            created_by: document.getElementById('markerCreatedBy').value
        };
        
        if (!markerData.po_id || !markerData.efficiency_percent || !markerData.ply_height || 
            !markerData.table_length || !markerData.fabric_width) {
            showError('Please fill all required fields');
            return;
        }
        
        // Add to original data
        const newMarker = {
            marker_id: `MKR-${String(originalData.markers.length + 1).padStart(3, '0')}`,
            po_number: document.getElementById('markerPO').selectedOptions[0].text.split(' - ')[0],
            style_code: document.getElementById('markerPO').selectedOptions[0].text.split(' - ')[1] || 'N/A',
            efficiency: efficiency,
            ply_height: markerData.ply_height,
            table_length: markerData.table_length,
            status: 'PENDING',
            created_at: new Date().toISOString()
        };
        
        originalData.markers.push(newMarker);
        renderMarkersTable(originalData.markers);
        
        showSuccess('Marker created successfully!');
        closeMarkerModal();
        
    } catch (error) {
        console.error('Error creating marker:', error);
        showError('Failed to create marker');
    }
}

// Approve marker
function approveMarker(markerId) {
    if (confirm(`Approve marker ${markerId}?`)) {
        const marker = originalData.markers.find(m => m.marker_id === markerId);
        if (marker) {
            marker.status = 'APPROVED';
            renderMarkersTable(originalData.markers);
            showSuccess(`Marker ${markerId} approved successfully!`);
        }
    }
}

// Open spreading modal
function openSpreadingModal() {
    const modal = document.getElementById('spreadingModal');
    const modalContent = document.getElementById('spreadingModalContent');
    
    const markerSelect = document.getElementById('spreadingMarker');
    markerSelect.innerHTML = '<option value="">Select Marker</option>' + 
        originalData.markers.map(m => `<option value="${m.marker_id}">${m.marker_id}</option>`).join('');
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close spreading modal
function closeSpreadingModal() {
    const modal = document.getElementById('spreadingModal');
    const modalContent = document.getElementById('spreadingModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('spreadingForm').reset();
    }, 300);
}

// Record spreading
async function recordSpreading() {
    try {
        const actualPlies = parseInt(document.getElementById('actualPlies').value);
        const plannedPlies = parseInt(document.getElementById('plannedPlies').value);
        
        if (actualPlies !== plannedPlies) {
            if (!confirm(`Actual plies (${actualPlies}) differ from planned (${plannedPlies}). Continue?`)) {
                return;
            }
        }
        
        const spreadingData = {
            spreading_id: `SPR-${String(originalData.spreading.length + 1).padStart(3, '0')}`,
            marker_id: document.getElementById('spreadingMarker').value,
            table_no: document.getElementById('tableNo').value,
            actual_plies: actualPlies,
            planned_plies: plannedPlies,
            length_consumed: parseFloat(document.getElementById('lengthConsumed').value),
            operator_name: document.getElementById('spreadingOperator').value,
            start_time: new Date().toISOString()
        };
        
        originalData.spreading.push(spreadingData);
        renderSpreadingTable(originalData.spreading);
        
        showSuccess('Spreading recorded successfully!');
        closeSpreadingModal();
        
    } catch (error) {
        console.error('Error recording spreading:', error);
        showError('Failed to record spreading');
    }
}

// Open cutting record modal
function openCuttingRecordModal() {
    const modal = document.getElementById('cuttingRecordModal');
    const modalContent = document.getElementById('cuttingRecordModalContent');
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close cutting record modal
function closeCuttingRecordModal() {
    const modal = document.getElementById('cuttingRecordModal');
    const modalContent = document.getElementById('cuttingRecordModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('cuttingRecordForm').reset();
    }, 300);
}

// Record cutting
async function recordCutting() {
    try {
        const panelCount = parseInt(document.getElementById('panelCount').value);
        const markerPanelCount = parseInt(document.getElementById('markerPanelCount').value);
        
        if (panelCount !== markerPanelCount) {
            if (!confirm(`Panel count (${panelCount}) differs from marker (${markerPanelCount}). Continue?`)) {
                return;
            }
        }
        
        const cuttingData = {
            cutting_id: `CUT-${String(originalData.cutting.length + 1).padStart(3, '0')}`,
            bundle_id: document.getElementById('cuttingBundle').selectedOptions[0].text,
            panel_count: panelCount,
            marker_panel_count: markerPanelCount,
            reject_panels: parseInt(document.getElementById('rejectPanels').value),
            machine_name: document.getElementById('cuttingMachine').selectedOptions[0]?.text || 'Unknown',
            operator_name: document.getElementById('cuttingOperator').value,
            cutting_time: new Date().toISOString()
        };
        
        originalData.cutting.push(cuttingData);
        renderCuttingTable(originalData.cutting);
        
        showSuccess('Cutting recorded successfully!');
        closeCuttingRecordModal();
        
    } catch (error) {
        console.error('Error recording cutting:', error);
        showError('Failed to record cutting');
    }
}

// Open panel inspection modal
function openPanelInspectionModal(bundleId) {
    const modal = document.getElementById('panelInspectionModal');
    const modalContent = document.getElementById('panelInspectionModalContent');
    
    document.getElementById('inspectionBundleId').value = bundleId;
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close panel inspection modal
function closePanelInspectionModal() {
    const modal = document.getElementById('panelInspectionModal');
    const modalContent = document.getElementById('panelInspectionModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('panelInspectionForm').reset();
    }, 300);
}

// Submit panel inspection
async function submitPanelInspection() {
    try {
        const totalPanels = parseInt(document.getElementById('totalPanels').value);
        const defectCount = parseInt(document.getElementById('defectCount').value);
        const bundleId = document.getElementById('inspectionBundleId').value;
        
        if (defectCount > totalPanels) {
            showError('Defect count cannot exceed total panels');
            return;
        }
        
        const defectPercent = (defectCount / totalPanels) * 100;
        let status = defectPercent < 2 ? 'APPROVED' : defectPercent < 5 ? 'REWORK' : 'REJECTED';
        
        // Add inspection record
        const inspectionData = {
            bundle_id: bundleId,
            total_panels: totalPanels,
            defect_count: defectCount,
            defect_percent: parseFloat(defectPercent.toFixed(2)),
            rework_qty: parseInt(document.getElementById('reworkQty').value),
            reject_qty: parseInt(document.getElementById('rejectQty').value),
            status: status,
            inspector_name: document.getElementById('panelInspector').value,
            remarks: document.getElementById('panelRemarks').value
        };
        
        originalData.inspection.push(inspectionData);
        renderInspectionTable(originalData.inspection);
        
        showSuccess(`Inspection completed: ${status} (Defect rate: ${defectPercent.toFixed(2)}%)`);
        closePanelInspectionModal();
        
    } catch (error) {
        console.error('Error submitting inspection:', error);
        showError('Failed to submit inspection');
    }
}

// View functions (placeholder)
function viewMarker(markerId) {
    showInfo(`Viewing marker: ${markerId}`);
}

function viewSpreading(spreadingId) {
    showInfo(`Viewing spreading: ${spreadingId}`);
}

function viewCutting(cuttingId) {
    showInfo(`Viewing cutting: ${cuttingId}`);
}

function viewInspection(bundleId) {
    showInfo(`Viewing inspection for bundle: ${bundleId}`);
}

// Helper functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function showError(message) {
    showToast(message, 'error');
}

function showSuccess(message) {
    showToast(message, 'success');
}

function showInfo(message) {
    showToast(message, 'info');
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
    initCuttingPage();
});