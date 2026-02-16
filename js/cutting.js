// frontend/js/cutting.js

let currentTab = 'markers';

// Initialize cutting page
async function initCuttingPage() {
    try {
        await loadCuttingStats();
        await loadMarkers();
        await loadSpreading();
        await loadCutting();
        await loadPanelInspections();
        await loadPOOptions();
        await loadBundleOptions();
    } catch (error) {
        console.error('Failed to initialize cutting page:', error);
        showError('Failed to load cutting data');
    }
}

// Switch tabs
function switchTab(tab) {
    currentTab = tab;
    
    // Update button styles
    document.getElementById('tabMarkersBtn').className = tab === 'markers' ? 'btn btn-primary' : 'btn';
    document.getElementById('tabSpreadingBtn').className = tab === 'spreading' ? 'btn btn-primary' : 'btn';
    document.getElementById('tabCuttingBtn').className = tab === 'cutting' ? 'btn btn-primary' : 'btn';
    document.getElementById('tabInspectionBtn').className = tab === 'inspection' ? 'btn btn-primary' : 'btn';
    
    // Show/hide tabs
    document.getElementById('markersTab').style.display = tab === 'markers' ? 'block' : 'none';
    document.getElementById('spreadingTab').style.display = tab === 'spreading' ? 'block' : 'none';
    document.getElementById('cuttingTab').style.display = tab === 'cutting' ? 'block' : 'none';
    document.getElementById('inspectionTab').style.display = tab === 'inspection' ? 'block' : 'none';
}

// Load cutting stats
async function loadCuttingStats() {
    try {
        // In production, fetch from API
        document.getElementById('approvedMarkers').textContent = '5';
        document.getElementById('todaySpreads').textContent = '3';
        document.getElementById('todayCuts').textContent = '8';
        document.getElementById('rejectRate').textContent = '2.5%';
    } catch (error) {
        console.error('Error loading cutting stats:', error);
    }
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
            }
        ];
        
        const tbody = document.getElementById('markersBody');
        document.getElementById('markersCount').textContent = `${markersData.length} markers`;
        
        tbody.innerHTML = markersData.map(marker => `
            <tr>
                <td><strong>${marker.marker_id}</strong></td>
                <td>${marker.po_number}</td>
                <td>${marker.style_code}</td>
                <td>
                    ${marker.efficiency}%
                    ${marker.efficiency < 82 ? 
                        '<span style="color: #ef4444; margin-left: 5px;">⚠️ Below 82%</span>' : 
                        ''}
                </td>
                <td>${marker.ply_height}</td>
                <td>${marker.table_length}m</td>
                <td>
                    <span class="badge badge-${marker.status === 'APPROVED' ? 'success' : 'warning'}">
                        ${marker.status}
                    </span>
                </td>
                <td>${formatDate(marker.created_at)}</td>
                <td>
                    ${marker.status === 'PENDING' ? 
                        `<button class="btn btn-sm btn-success" onclick="approveMarker('${marker.marker_id}')">✓ Approve</button>` : 
                        `<button class="btn btn-sm" onclick="viewMarker('${marker.marker_id}')">👁️ View</button>`
                    }
                </td>
            </tr>
        `).join('');
        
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
        document.getElementById('spreadingCount').textContent = `${spreadingData.length} records`;
        
        tbody.innerHTML = spreadingData.map(spread => `
            <tr>
                <td><strong>${spread.spreading_id}</strong></td>
                <td>${spread.marker_id}</td>
                <td>${spread.table_no}</td>
                <td>${spread.actual_plies}</td>
                <td>${spread.planned_plies}</td>
                <td>${spread.length_consumed}m</td>
                <td>${spread.operator_name}</td>
                <td>${formatDate(spread.start_time)}</td>
                <td>
                    <button class="btn btn-sm" onclick="viewSpreading('${spread.spreading_id}')">👁️</button>
                </td>
            </tr>
        `).join('');
        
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
        document.getElementById('cuttingCount').textContent = `${cuttingData.length} records`;
        
        tbody.innerHTML = cuttingData.map(cut => `
            <tr>
                <td><strong>${cut.cutting_id}</strong></td>
                <td>${cut.bundle_id}</td>
                <td>${cut.panel_count}</td>
                <td>${cut.marker_panel_count}</td>
                <td>${cut.reject_panels}</td>
                <td>${cut.machine_name}</td>
                <td>${cut.operator_name}</td>
                <td>${formatDate(cut.cutting_time)}</td>
                <td>
                    <button class="btn btn-sm" onclick="viewCutting('${cut.cutting_id}')">👁️</button>
                </td>
            </tr>
        `).join('');
        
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
        document.getElementById('inspectionCount').textContent = `${inspectionData.length} inspections`;
        
        tbody.innerHTML = inspectionData.map(insp => `
            <tr>
                <td><strong>${insp.bundle_id}</strong></td>
                <td>${insp.total_panels}</td>
                <td>${insp.defect_count}</td>
                <td>
                    <span style="color: ${insp.defect_percent >= 2 ? '#ef4444' : '#10b981'};">
                        ${insp.defect_percent}%
                    </span>
                </td>
                <td>${insp.rework_qty}</td>
                <td>${insp.reject_qty}</td>
                <td>
                    <span class="badge badge-${insp.status === 'APPROVED' ? 'success' : 'warning'}">
                        ${insp.status}
                    </span>
                </td>
                <td>${insp.inspector_name}</td>
                <td>
                    <button class="btn btn-sm" onclick="viewInspection('${insp.bundle_id}')">👁️</button>
                </td>
            </tr>
        `).join('');
        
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
        const bundles = await API.request('/bundles'); // You'll need to add this endpoint
        const bundleSelect = document.getElementById('cuttingBundle');
        const spreadingSelect = document.getElementById('cuttingSpreading');
        
        if (bundles.data && bundles.data.length > 0) {
            bundleSelect.innerHTML = '<option value="">Select Bundle</option>' + 
                bundles.data.map(b => `<option value="${b.id}">${b.bundle_id}</option>`).join('');
        }
        
        // Load spreading records
        spreadingSelect.innerHTML = '<option value="">Select Spreading</option>' + 
            '<option value="1">SPR-001</option>' +
            '<option value="2">SPR-002</option>';
            
    } catch (error) {
        console.error('Error loading bundle options:', error);
    }
}

// Open marker modal
function openMarkerModal() {
    document.getElementById('markerModal').classList.add('active');
}

// Close marker modal
function closeMarkerModal() {
    document.getElementById('markerModal').classList.remove('active');
    document.getElementById('markerForm').reset();
}

// Create marker
async function createMarker() {
    try {
        const efficiency = parseFloat(document.getElementById('efficiency').value);
        
        // Validate efficiency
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
        
        // Validate
        if (!markerData.po_id || !markerData.efficiency_percent || !markerData.ply_height || 
            !markerData.table_length || !markerData.fabric_width) {
            alert('Please fill all required fields');
            return;
        }
        
        console.log('Creating marker:', markerData);
        alert('Marker created successfully!');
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
        alert(`Marker ${markerId} approved successfully!`);
        loadMarkers();
    }
}

// Open spreading modal
function openSpreadingModal() {
    // Load markers for dropdown
    const markerSelect = document.getElementById('spreadingMarker');
    markerSelect.innerHTML = '<option value="">Select Marker</option>' + 
        '<option value="1">MKR-001</option>' +
        '<option value="2">MKR-002</option>';
    
    document.getElementById('spreadingModal').classList.add('active');
}

// Close spreading modal
function closeSpreadingModal() {
    document.getElementById('spreadingModal').classList.remove('active');
    document.getElementById('spreadingForm').reset();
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
        
        console.log('Recording spreading:', spreadingData);
        alert('Spreading recorded successfully!');
        closeSpreadingModal();
        loadSpreading();
        
    } catch (error) {
        console.error('Error recording spreading:', error);
        showError('Failed to record spreading');
    }
}

// Open cutting record modal
function openCuttingRecordModal() {
    document.getElementById('cuttingRecordModal').classList.add('active');
}

// Close cutting record modal
function closeCuttingRecordModal() {
    document.getElementById('cuttingRecordModal').classList.remove('active');
    document.getElementById('cuttingRecordForm').reset();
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
        
        console.log('Recording cutting:', cuttingData);
        alert('Cutting recorded successfully! Bundle created.');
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
    document.getElementById('inspectionBundleId').value = bundleId;
    document.getElementById('panelInspectionModal').classList.add('active');
}

// Close panel inspection modal
function closePanelInspectionModal() {
    document.getElementById('panelInspectionModal').classList.remove('active');
    document.getElementById('panelInspectionForm').reset();
}

// Submit panel inspection
async function submitPanelInspection() {
    try {
        const totalPanels = parseInt(document.getElementById('totalPanels').value);
        const defectCount = parseInt(document.getElementById('defectCount').value);
        
        const defectPercent = (defectCount / totalPanels) * 100;
        let status = defectPercent < 2 ? 'APPROVED' : defectPercent < 5 ? 'REWORK' : 'REJECTED';
        
        alert(`Inspection completed: ${status} (Defect rate: ${defectPercent.toFixed(2)}%)`);
        closePanelInspectionModal();
        loadPanelInspections();
        
    } catch (error) {
        console.error('Error submitting inspection:', error);
        showError('Failed to submit inspection');
    }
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
    const errorDiv = document.createElement('div');
    errorDiv.className = 'alert alert-danger';
    errorDiv.textContent = message;
    document.querySelector('.container').prepend(errorDiv);
    setTimeout(() => errorDiv.remove(), 5000);
}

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

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateDateTime();
    setInterval(updateDateTime, 60000);
    initCuttingPage();
});