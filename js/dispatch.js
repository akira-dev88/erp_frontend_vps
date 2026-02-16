// frontend/js/dispatch.js

let currentTab = 'despatches';

// Initialize dispatch page
async function initDispatchPage() {
    try {
        await loadDispatchStats();
        await loadDespatches();
        await loadTracking();
        await loadPendingOrders();
        await loadDropdownOptions();
    } catch (error) {
        console.error('Failed to initialize dispatch page:', error);
        showError('Failed to load dispatch data');
    }
}

// Switch tabs
function switchTab(tab) {
    currentTab = tab;
    
    // Update button styles
    document.getElementById('tabDespatchesBtn').className = tab === 'despatches' ? 'btn btn-primary' : 'btn';
    document.getElementById('tabTrackingBtn').className = tab === 'tracking' ? 'btn btn-primary' : 'btn';
    document.getElementById('tabPendingBtn').className = tab === 'pending' ? 'btn btn-primary' : 'btn';
    
    // Show/hide tabs
    document.getElementById('despatchesTab').style.display = tab === 'despatches' ? 'block' : 'none';
    document.getElementById('trackingTab').style.display = tab === 'tracking' ? 'block' : 'none';
    document.getElementById('pendingTab').style.display = tab === 'pending' ? 'block' : 'none';
}

// Load dispatch stats
async function loadDispatchStats() {
    try {
        // In production, fetch from API
        document.getElementById('despatchesToday').textContent = '2';
        document.getElementById('ordersDispatched').textContent = '3';
        document.getElementById('cartonsShipped').textContent = '15';
        document.getElementById('pendingDespatch').textContent = '2';
    } catch (error) {
        console.error('Error loading dispatch stats:', error);
    }
}

// Load despatches
async function loadDespatches() {
    try {
        const despatchesData = [
            {
                despatch_id: 'DES-001',
                po_number: 'PO-2024-001',
                eway_bill_no: 'EWB-2024-001',
                vehicle_no: 'MH01AB1234',
                lr_no: 'LR-2024-001',
                carton_count: 5,
                transport_name: 'ABC Transport',
                dispatch_time: new Date().toISOString(),
                status: 'DISPATCHED'
            },
            {
                despatch_id: 'DES-002',
                po_number: 'PO-2024-002',
                eway_bill_no: 'EWB-2024-002',
                vehicle_no: 'MH02CD5678',
                lr_no: 'LR-2024-002',
                carton_count: 3,
                transport_name: 'XYZ Logistics',
                dispatch_time: new Date().toISOString(),
                status: 'DISPATCHED'
            }
        ];
        
        const tbody = document.getElementById('despatchesBody');
        document.getElementById('despatchesCount').textContent = `${despatchesData.length} despatches`;
        
        tbody.innerHTML = despatchesData.map(despatch => `
            <tr>
                <td><strong>${despatch.despatch_id}</strong></td>
                <td>${despatch.po_number}</td>
                <td>${despatch.eway_bill_no}</td>
                <td>${despatch.vehicle_no}</td>
                <td>${despatch.lr_no}</td>
                <td>${despatch.carton_count}</td>
                <td>${despatch.transport_name || '-'}</td>
                <td>${formatTime(despatch.dispatch_time)}</td>
                <td><span class="badge badge-success">${despatch.status}</span></td>
                <td>
                    <button class="btn btn-sm" onclick="viewDespatch('${despatch.despatch_id}')" title="View">👁️</button>
                    <button class="btn btn-sm btn-primary" onclick="openTrackingModal('${despatch.despatch_id}')" title="Add Tracking">📍</button>
                </td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('Error loading despatches:', error);
    }
}

// Load tracking information
async function loadTracking() {
    try {
        const trackingData = [
            {
                despatch_id: 'DES-001',
                location: 'Mumbai Warehouse',
                status: 'PICKED_UP',
                update_time: new Date().toISOString(),
                remarks: 'Shipment picked up'
            },
            {
                despatch_id: 'DES-001',
                location: 'Pune Hub',
                status: 'ARRIVED_HUB',
                update_time: new Date().toISOString(),
                remarks: 'Arrived at Pune hub'
            },
            {
                despatch_id: 'DES-002',
                location: 'Delhi Warehouse',
                status: 'OUT_FOR_DELIVERY',
                update_time: new Date().toISOString(),
                remarks: 'Out for delivery'
            }
        ];
        
        const tbody = document.getElementById('trackingBody');
        
        tbody.innerHTML = trackingData.map(track => `
            <tr>
                <td><strong>${track.despatch_id}</strong></td>
                <td>${track.location}</td>
                <td><span class="badge badge-info">${track.status.replace('_', ' ')}</span></td>
                <td>${formatTime(track.update_time)}</td>
                <td>${track.remarks || '-'}</td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('Error loading tracking:', error);
    }
}

// Load pending orders ready for dispatch
async function loadPendingOrders() {
    try {
        const pendingData = [
            {
                po_number: 'PO-2024-003',
                buyer_name: 'ZARA',
                cartons_ready: 4,
                total_quantity: 200,
                delivery_date: '2024-03-15'
            },
            {
                po_number: 'PO-2024-004',
                buyer_name: 'H&M',
                cartons_ready: 2,
                total_quantity: 100,
                delivery_date: '2024-03-16'
            }
        ];
        
        const tbody = document.getElementById('pendingBody');
        document.getElementById('pendingCount').textContent = `${pendingData.length} orders ready`;
        
        tbody.innerHTML = pendingData.map(pending => `
            <tr>
                <td><strong>${pending.po_number}</strong></td>
                <td>${pending.buyer_name}</td>
                <td>${pending.cartons_ready}</td>
                <td>${pending.total_quantity}</td>
                <td>${formatDate(pending.delivery_date)}</td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="prepareDespatch('${pending.po_number}')">🚚 Create Despatch</button>
                </td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('Error loading pending orders:', error);
    }
}

// Load dropdown options
async function loadDropdownOptions() {
    try {
        // PO for despatch
        const despatchPO = document.getElementById('despatchPO');
        despatchPO.innerHTML = '<option value="">Select PO</option>' + 
            '<option value="1">PO-2024-001</option>' +
            '<option value="2">PO-2024-002</option>' +
            '<option value="3">PO-2024-003</option>';
        
        // Cartons for despatch
        const despatchCartons = document.getElementById('despatchCartons');
        despatchCartons.innerHTML = '<option value="1">CTN-001 (PO-2024-001)</option>' +
            '<option value="2">CTN-002 (PO-2024-001)</option>' +
            '<option value="3">CTN-003 (PO-2024-002)</option>' +
            '<option value="4">CTN-004 (PO-2024-002)</option>';
        
    } catch (error) {
        console.error('Error loading dropdown options:', error);
    }
}

// Open despatch modal
function openDespatchModal() {
    document.getElementById('despatchModal').classList.add('active');
}

// Close despatch modal
function closeDespatchModal() {
    document.getElementById('despatchModal').classList.remove('active');
    document.getElementById('despatchForm').reset();
    document.getElementById('paymentTermsMet').checked = true;
}

// Create despatch
async function createDespatch() {
    try {
        const despatchData = {
            po_id: parseInt(document.getElementById('despatchPO').value),
            carton_ids: Array.from(document.getElementById('despatchCartons').selectedOptions).map(o => parseInt(o.value)),
            eway_bill_no: document.getElementById('ewayBill').value,
            vehicle_no: document.getElementById('vehicleNo').value,
            seal_no: document.getElementById('sealNo').value,
            lr_no: document.getElementById('lrNo').value,
            transport_name: document.getElementById('transportName').value || null,
            driver_name: document.getElementById('driverName').value || null,
            driver_phone: document.getElementById('driverPhone').value || null,
            payment_terms_met: document.getElementById('paymentTermsMet').checked,
            dispatched_by: document.getElementById('dispatchedBy').value
        };
        
        // Validate
        if (!despatchData.po_id || despatchData.carton_ids.length === 0 || 
            !despatchData.eway_bill_no || !despatchData.vehicle_no || 
            !despatchData.seal_no || !despatchData.lr_no) {
            alert('Please fill all required fields');
            return;
        }
        
        // Validate e-way bill format (simple check)
        if (!despatchData.eway_bill_no.match(/^EWB-\d{4}-\d{3}$/i)) {
            if (!confirm('E-way bill number format may be incorrect. Continue anyway?')) {
                return;
            }
        }
        
        console.log('Creating despatch:', despatchData);
        alert('Despatch created successfully!');
        closeDespatchModal();
        loadDespatches();
        loadDispatchStats();
        loadPendingOrders();
        
    } catch (error) {
        console.error('Error creating despatch:', error);
        showError('Failed to create despatch');
    }
}

// Open tracking modal
function openTrackingModal(despatchId) {
    document.getElementById('trackingDespatchId').value = despatchId;
    document.getElementById('trackingModal').classList.add('active');
}

// Close tracking modal
function closeTrackingModal() {
    document.getElementById('trackingModal').classList.remove('active');
    document.getElementById('trackingForm').reset();
}

// Add tracking update
async function addTrackingUpdate() {
    try {
        const trackingData = {
            despatch_id: document.getElementById('trackingDespatchId').value,
            location: document.getElementById('trackingLocation').value,
            status: document.getElementById('trackingStatus').value,
            remarks: document.getElementById('trackingRemarks').value
        };
        
        if (!trackingData.location || !trackingData.status) {
            alert('Please fill all required fields');
            return;
        }
        
        console.log('Adding tracking update:', trackingData);
        alert('Tracking update added successfully!');
        closeTrackingModal();
        loadTracking();
        
    } catch (error) {
        console.error('Error adding tracking update:', error);
        showError('Failed to add tracking update');
    }
}

// View despatch details
async function viewDespatch(despatchId) {
    try {
        // In production, fetch from API
        const despatch = {
            despatch_id: despatchId,
            po_number: 'PO-2024-001',
            eway_bill_no: 'EWB-2024-001',
            vehicle_no: 'MH01AB1234',
            seal_no: 'SEAL-001',
            lr_no: 'LR-2024-001',
            transport_name: 'ABC Transport',
            driver_name: 'Rajesh Kumar',
            driver_phone: '+91 9876543210',
            payment_terms_met: true,
            dispatched_by: 'DISP-001',
            dispatch_time: new Date().toISOString(),
            cartons: [
                { id: 'CTN-001', quantity: 50 },
                { id: 'CTN-002', quantity: 50 }
            ],
            tracking: [
                { location: 'Mumbai Warehouse', status: 'PICKED_UP', time: new Date().toISOString() }
            ]
        };
        
        const content = document.getElementById('despatchDetailsContent');
        
        content.innerHTML = `
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; margin-bottom: 2rem;">
                <div>
                    <p style="color: #6b7280; font-size: 0.875rem;">Despatch ID</p>
                    <p style="font-weight: 600;">${despatch.despatch_id}</p>
                </div>
                <div>
                    <p style="color: #6b7280; font-size: 0.875rem;">PO Number</p>
                    <p style="font-weight: 600;">${despatch.po_number}</p>
                </div>
                <div>
                    <p style="color: #6b7280; font-size: 0.875rem;">E-way Bill</p>
                    <p>${despatch.eway_bill_no}</p>
                </div>
                <div>
                    <p style="color: #6b7280; font-size: 0.875rem;">Vehicle No</p>
                    <p>${despatch.vehicle_no}</p>
                </div>
                <div>
                    <p style="color: #6b7280; font-size: 0.875rem;">Seal No</p>
                    <p>${despatch.seal_no}</p>
                </div>
                <div>
                    <p style="color: #6b7280; font-size: 0.875rem;">LR No</p>
                    <p>${despatch.lr_no}</p>
                </div>
                <div>
                    <p style="color: #6b7280; font-size: 0.875rem;">Transport</p>
                    <p>${despatch.transport_name || '-'}</p>
                </div>
                <div>
                    <p style="color: #6b7280; font-size: 0.875rem;">Driver</p>
                    <p>${despatch.driver_name || '-'} ${despatch.driver_phone ? `(${despatch.driver_phone})` : ''}</p>
                </div>
                <div>
                    <p style="color: #6b7280; font-size: 0.875rem;">Payment Terms</p>
                    <p>${despatch.payment_terms_met ? '✅ Met' : '❌ Not Met'}</p>
                </div>
                <div>
                    <p style="color: #6b7280; font-size: 0.875rem;">Dispatch Time</p>
                    <p>${formatDateTime(despatch.dispatch_time)}</p>
                </div>
            </div>
            
            <h3 style="margin-bottom: 1rem;">Cartons (${despatch.cartons.length})</h3>
            <div class="table-container" style="margin-bottom: 2rem;">
                <table>
                    <thead>
                        <tr>
                            <th>Carton ID</th>
                            <th>Quantity</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${despatch.cartons.map(c => `
                            <tr>
                                <td>${c.id}</td>
                                <td>${c.quantity}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            
            <h3 style="margin-bottom: 1rem;">Tracking History</h3>
            <div class="timeline">
                ${despatch.tracking.map(t => `
                    <div class="timeline-item">
                        <div class="timeline-date">${formatDateTime(t.time)}</div>
                        <div class="timeline-title">${t.status.replace('_', ' ')}</div>
                        <div class="timeline-description">${t.location}</div>
                    </div>
                `).join('')}
            </div>
        `;
        
        document.getElementById('viewDespatchModal').classList.add('active');
        
    } catch (error) {
        console.error('Error viewing despatch:', error);
        showError('Failed to load despatch details');
    }
}

// Close view despatch modal
function closeViewDespatchModal() {
    document.getElementById('viewDespatchModal').classList.remove('active');
}

// Prepare despatch for a specific PO
function prepareDespatch(poNumber) {
    // Select the PO in the dropdown
    const poSelect = document.getElementById('despatchPO');
    for (let i = 0; i < poSelect.options.length; i++) {
        if (poSelect.options[i].text.includes(poNumber)) {
            poSelect.selectedIndex = i;
            break;
        }
    }
    openDespatchModal();
}

// Print despatch
function printDespatch() {
    const printContent = document.getElementById('despatchDetailsContent').innerHTML;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
            <head>
                <title>Despatch Details</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 20px; }
                    .header { text-align: center; margin-bottom: 30px; }
                    .details { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px; }
                    .label { font-weight: bold; color: #666; }
                    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                    th { background-color: #f2f2f2; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>Despatch Details</h1>
                    <p>Generated on: ${new Date().toLocaleString()}</p>
                </div>
                ${printContent}
            </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
}

// Helper functions
function formatTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit'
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

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN');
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
    initDispatchPage();
});