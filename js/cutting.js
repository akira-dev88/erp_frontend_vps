// frontend/js/cutting.js
let currentTab = 'markers';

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
        const markersData = [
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
            }
        ];
        
        const tbody = document.getElementById('markersBody');
        const countSpan = document.getElementById('markersCount');
        
        countSpan.textContent = `${markersData.length} markers`;
        
        tbody.innerHTML = markersData.map(marker => `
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
        `).join();
        
    } catch (error) {
        console.error('Error loading markers:', error);
    }
}

// Load spreading records
async function loadSpreading() {
    try {
        const spreadingData = [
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
            }
        ];
        
        const tbody = document.getElementById('spreadingBody');
        const countSpan = document.getElementById('spreadingCount');
        
        countSpan.textContent = `${spreadingData.length} records`;
        
        tbody.innerHTML = spreadingData.map(spread => `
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
        `).join();
        
    } catch (error) {
        console.error('Error loading spreading:', error);
    }
}

// Load cutting records
async function loadCutting() {
    try {
        const cuttingData = [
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
            }
        ];
        
        const tbody = document.getElementById('cuttingBody');
        const countSpan = document.getElementById('cuttingCount');
        
        countSpan.textContent = `${cuttingData.length} records`;
        
        tbody.innerHTML = cuttingData.map(cut => `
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
        `).join();
        
    } catch (error) {
        console.error('Error loading cutting:', error);
    }
}

// Load panel inspections
async function loadPanelInspections() {
    try {
        const inspectionData = [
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
            }
        ];
        
        const tbody = document.getElementById('inspectionBody');
        const countSpan = document.getElementById('inspectionCount');
        
        countSpan.textContent = `${inspectionData.length} inspections`;
        
        tbody.innerHTML = inspectionData.map(insp => `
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
                    <span class="text-sm font-medium ${insp.defect_percent >= 2 ? 'text-red-600' : 'text-emerald-600'}">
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
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${insp.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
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
        `).join();
        
    } catch (error) {
        console.error('Error loading inspections:', error);
    }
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
            '<option value="2">SPR-002</option>';
            
    } catch (error) {
        console.error('Error loading bundle options:', error);
    }
}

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
        
        showSuccess('Marker created successfully!');
        closeMarkerModal();
        loadMarkers();
        
    } catch (error) {
        console.error('Error creating marker:', error);
        showError('Failed to create marker');
    }
}

// Approve marker
function approveMarker(markerId) {
    if (confirm(`Approve marker ${markerId}?`)) {
        showSuccess(`Marker ${markerId} approved successfully!`);
        loadMarkers();
    }
}

// Open spreading modal
function openSpreadingModal() {
    const modal = document.getElementById('spreadingModal');
    const modalContent = document.getElementById('spreadingModalContent');
    
    const markerSelect = document.getElementById('spreadingMarker');
    markerSelect.innerHTML = '<option value="">Select Marker</option>' + 
        '<option value="1">MKR-001</option>' +
        '<option value="2">MKR-002</option>';
    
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
            marker_id: parseInt(document.getElementById('spreadingMarker').value),
            table_no: document.getElementById('tableNo').value,
            actual_plies: actualPlies,
            planned_plies: plannedPlies,
            length_consumed: parseFloat(document.getElementById('lengthConsumed').value),
            operator_id: document.getElementById('spreadingOperator').value
        };
        
        showSuccess('Spreading recorded successfully!');
        closeSpreadingModal();
        loadSpreading();
        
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
            bundle_id: parseInt(document.getElementById('cuttingBundle').value),
            spreading_id: parseInt(document.getElementById('cuttingSpreading').value),
            panel_count: panelCount,
            marker_panel_count: markerPanelCount,
            reject_panels: parseInt(document.getElementById('rejectPanels').value),
            machine_id: document.getElementById('cuttingMachine').value || null,
            operator_id: document.getElementById('cuttingOperator').value
        };
        
        showSuccess('Cutting recorded successfully! Bundle created.');
        closeCuttingRecordModal();
        loadCutting();
        loadPanelInspections();
        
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
        
        if (defectCount > totalPanels) {
            showError('Defect count cannot exceed total panels');
            return;
        }
        
        const defectPercent = (defectCount / totalPanels) * 100;
        let status = defectPercent < 2 ? 'APPROVED' : defectPercent < 5 ? 'REWORK' : 'REJECTED';
        
        showSuccess(`Inspection completed: ${status} (Defect rate: ${defectPercent.toFixed(2)}%)`);
        closePanelInspectionModal();
        loadPanelInspections();
        
    } catch (error) {
        console.error('Error submitting inspection:', error);
        showError('Failed to submit inspection');
    }
}

// Setup search and filters
function setupSearchAndFilters() {
    const tabs = ['markers', 'spreading', 'cutting', 'inspection'];
    
    tabs.forEach(tab => {
        const container = document.querySelector(`#${tab}Tab .bg-white .flex.items-center.justify-between`);
        if (container) {
            const searchInput = document.createElement('input');
            searchInput.type = 'text';
            searchInput.placeholder = `Search ${tab}...`;
            searchInput.className = 'px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500';
            searchInput.setAttribute('data-tab', tab);
            
            searchInput.addEventListener('input', (e) => {
                filterTable(tab, e.target.value);
            });
            
            container.appendChild(searchInput);
        }
    });
}

// Filter table
function filterTable(tab, searchTerm) {
    const tableIds = {
        markers: 'markersBody',
        spreading: 'spreadingBody',
        cutting: 'cuttingBody',
        inspection: 'inspectionBody'
    };
    
    const tbody = document.getElementById(tableIds[tab]);
    const rows = tbody.querySelectorAll('tr');
    const term = searchTerm.toLowerCase();
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        if (text.includes(term) || term === '') {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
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