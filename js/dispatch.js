// frontend/js/dispatch.js
let currentTab = 'despatches';
let originalData = {
    despatches: [],
    tracking: [],
    pending: []
};

// Initialize dispatch page
async function initDispatchPage() {
    try {
        showLoading();
        await Promise.all([
            loadDispatchStats(),
            loadDespatches(),
            loadTracking(),
            loadPendingOrders(),
            loadDropdownOptions()
        ]);
        setupSearchAndFilters();
    } catch (error) {
        console.error('Failed to initialize dispatch page:', error);
        showError('Failed to load dispatch data');
    }
}

// Show loading states
function showLoading() {
    const tables = ['despatchesBody', 'trackingBody', 'pendingBody'];
    tables.forEach(tableId => {
        const tbody = document.getElementById(tableId);
        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="10" class="px-6 py-8">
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
    
    const tabs = ['despatches', 'tracking', 'pending'];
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

// Load dispatch stats with animation
async function loadDispatchStats() {
    try {
        animateNumber('despatchesToday', 2);
        animateNumber('ordersDispatched', 3);
        animateNumber('cartonsShipped', 15);
        animateNumber('pendingDespatch', 2);
    } catch (error) {
        console.error('Error loading dispatch stats:', error);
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

// Load despatches
async function loadDespatches() {
    try {
        originalData.despatches = [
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
            },
            {
                despatch_id: 'DES-003',
                po_number: 'PO-2024-003',
                eway_bill_no: 'EWB-2024-003',
                vehicle_no: 'MH03EF9012',
                lr_no: 'LR-2024-003',
                carton_count: 8,
                transport_name: 'PQR Transport',
                dispatch_time: new Date().toISOString(),
                status: 'DISPATCHED'
            }
        ];
        
        renderDespatchesTable(originalData.despatches);
        
    } catch (error) {
        console.error('Error loading despatches:', error);
    }
}

// Render despatches table
function renderDespatchesTable(data) {
    const tbody = document.getElementById('despatchesBody');
    const countSpan = document.getElementById('despatchesCount');
    
    countSpan.textContent = `${data.length} despatches`;
    
    if (data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="10" class="px-6 py-8 text-center text-sm text-slate-500">
                    No matching records found
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = data.map(despatch => `
        <tr class="hover:bg-slate-50 transition-colors group">
            <td class="px-6 py-4">
                <span class="text-sm font-medium text-slate-900">${despatch.despatch_id}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${despatch.po_number}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm font-mono text-slate-600">${despatch.eway_bill_no}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm font-mono text-slate-600">${despatch.vehicle_no}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${despatch.lr_no}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm font-medium text-slate-900">${despatch.carton_count}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${despatch.transport_name || '-'}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${formatTime(despatch.dispatch_time)}</span>
            </td>
            <td class="px-6 py-4">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                    ${despatch.status}
                </span>
            </td>
            <td class="px-6 py-4">
                <div class="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onclick="viewDespatch('${despatch.despatch_id}')" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="View Details">
                        <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                    </button>
                    <button onclick="openTrackingModal('${despatch.despatch_id}')" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="Add Tracking">
                        <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Load tracking information
async function loadTracking() {
    try {
        originalData.tracking = [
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
            },
            {
                despatch_id: 'DES-003',
                location: 'Chennai Hub',
                status: 'IN_TRANSIT',
                update_time: new Date().toISOString(),
                remarks: 'In transit to destination'
            },
            {
                despatch_id: 'DES-002',
                location: 'Jaipur Hub',
                status: 'ARRIVED_HUB',
                update_time: new Date().toISOString(),
                remarks: 'Arrived at Jaipur hub'
            }
        ];
        
        renderTrackingTable(originalData.tracking);
        
    } catch (error) {
        console.error('Error loading tracking:', error);
    }
}

// Render tracking table
function renderTrackingTable(data) {
    const tbody = document.getElementById('trackingBody');
    
    if (data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="px-6 py-8 text-center text-sm text-slate-500">
                    No matching tracking records found
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = data.map(track => `
        <tr class="hover:bg-slate-50 transition-colors">
            <td class="px-6 py-4">
                <span class="text-sm font-medium text-slate-900">${track.despatch_id}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${track.location}</span>
            </td>
            <td class="px-6 py-4">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTrackingStatusClass(track.status)}">
                    ${track.status.replace('_', ' ')}
                </span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${formatTime(track.update_time)}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${track.remarks || '-'}</span>
            </td>
        </tr>
    `).join('');
}

// Load pending orders ready for dispatch
async function loadPendingOrders() {
    try {
        originalData.pending = [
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
            },
            {
                po_number: 'PO-2024-005',
                buyer_name: 'Nike',
                cartons_ready: 6,
                total_quantity: 300,
                delivery_date: '2024-03-14'
            },
            {
                po_number: 'PO-2024-006',
                buyer_name: 'Adidas',
                cartons_ready: 3,
                total_quantity: 150,
                delivery_date: '2024-03-18'
            }
        ];
        
        renderPendingTable(originalData.pending);
        
    } catch (error) {
        console.error('Error loading pending orders:', error);
    }
}

// Render pending orders table
function renderPendingTable(data) {
    const tbody = document.getElementById('pendingBody');
    const countSpan = document.getElementById('pendingCount');
    
    countSpan.textContent = `${data.length} orders ready`;
    
    if (data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="px-6 py-8 text-center text-sm text-slate-500">
                    No matching records found
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = data.map(pending => `
        <tr class="hover:bg-slate-50 transition-colors group">
            <td class="px-6 py-4">
                <span class="text-sm font-medium text-slate-900">${pending.po_number}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${pending.buyer_name}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm font-medium text-slate-900">${pending.cartons_ready}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${pending.total_quantity}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm ${isDeliveryNear(pending.delivery_date) ? 'text-amber-600 font-medium' : 'text-slate-600'}">
                    ${formatDate(pending.delivery_date)}
                    ${isDeliveryNear(pending.delivery_date) ? ' ⚠️' : ''}
                </span>
            </td>
            <td class="px-6 py-4">
                <button onclick="prepareDespatch('${pending.po_number}')" class="inline-flex items-center px-3 py-1.5 bg-indigo-100 text-indigo-700 text-sm font-medium rounded-lg hover:bg-indigo-200 transition-colors">
                    <svg class="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                    </svg>
                    Create Despatch
                </button>
            </td>
        </tr>
    `).join('');
}

// Load dropdown options
async function loadDropdownOptions() {
    try {
        const despatchPO = document.getElementById('despatchPO');
        despatchPO.innerHTML = '<option value="">Select PO</option>' + 
            '<option value="1">PO-2024-001</option>' +
            '<option value="2">PO-2024-002</option>' +
            '<option value="3">PO-2024-003</option>';
        
        const despatchCartons = document.getElementById('despatchCartons');
        despatchCartons.innerHTML = '<option value="1">CTN-001 (PO-2024-001)</option>' +
            '<option value="2">CTN-002 (PO-2024-001)</option>' +
            '<option value="3">CTN-003 (PO-2024-002)</option>' +
            '<option value="4">CTN-004 (PO-2024-002)</option>';
        
    } catch (error) {
        console.error('Error loading dropdown options:', error);
    }
}

// ============= SEARCH FUNCTIONALITY =============

// Setup search and filters
function setupSearchAndFilters() {
    const tabs = ['despatches', 'tracking', 'pending'];
    
    tabs.forEach(tab => {
        const tabContent = document.getElementById(`${tab}Tab`);
        if (!tabContent) return;
        
        const headerDiv = tabContent.querySelector('.bg-white .flex.items-center.justify-between, .bg-white .px-6.py-4:has(h2)');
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
            case 'despatches':
                renderDespatchesTable(originalData.despatches);
                break;
            case 'tracking':
                renderTrackingTable(originalData.tracking);
                break;
            case 'pending':
                renderPendingTable(originalData.pending);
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
        case 'despatches':
            renderDespatchesTable(filteredData);
            break;
        case 'tracking':
            renderTrackingTable(filteredData);
            break;
        case 'pending':
            renderPendingTable(filteredData);
            break;
    }
}

// Get searchable text from item based on tab
function getSearchableText(item, tab) {
    switch(tab) {
        case 'despatches':
            return `${item.despatch_id} ${item.po_number} ${item.eway_bill_no} ${item.vehicle_no} ${item.lr_no} ${item.transport_name || ''} ${item.status}`;
        case 'tracking':
            return `${item.despatch_id} ${item.location} ${item.status} ${item.remarks || ''}`;
        case 'pending':
            return `${item.po_number} ${item.buyer_name} ${item.cartons_ready} ${item.total_quantity}`;
        default:
            return '';
    }
}

// ============= MODAL FUNCTIONS =============

// Open despatch modal
function openDespatchModal() {
    const modal = document.getElementById('despatchModal');
    const modalContent = document.getElementById('despatchModalContent');
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close despatch modal
function closeDespatchModal() {
    const modal = document.getElementById('despatchModal');
    const modalContent = document.getElementById('despatchModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('despatchForm').reset();
        document.getElementById('paymentTermsMet').checked = true;
    }, 300);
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
        
        if (!despatchData.po_id || despatchData.carton_ids.length === 0 || 
            !despatchData.eway_bill_no || !despatchData.vehicle_no || 
            !despatchData.seal_no || !despatchData.lr_no) {
            showError('Please fill all required fields');
            return;
        }
        
        if (!despatchData.eway_bill_no.match(/^EWB-\d{4}-\d{3}$/i)) {
            if (!confirm('E-way bill number format may be incorrect. Continue anyway?')) {
                return;
            }
        }
        
        // Add to original data
        const newDespatch = {
            despatch_id: `DES-${String(originalData.despatches.length + 1).padStart(3, '0')}`,
            po_number: `PO-2024-${String(despatchData.po_id).padStart(3, '0')}`,
            eway_bill_no: despatchData.eway_bill_no,
            vehicle_no: despatchData.vehicle_no,
            lr_no: despatchData.lr_no,
            carton_count: despatchData.carton_ids.length,
            transport_name: despatchData.transport_name,
            dispatch_time: new Date().toISOString(),
            status: 'DISPATCHED'
        };
        
        originalData.despatches.unshift(newDespatch);
        renderDespatchesTable(originalData.despatches);
        
        showSuccess('Despatch created successfully!');
        closeDespatchModal();
        loadDispatchStats();
        loadPendingOrders();
        
    } catch (error) {
        console.error('Error creating despatch:', error);
        showError('Failed to create despatch');
    }
}

// Open tracking modal
function openTrackingModal(despatchId) {
    const modal = document.getElementById('trackingModal');
    const modalContent = document.getElementById('trackingModalContent');
    
    document.getElementById('trackingDespatchId').value = despatchId;
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close tracking modal
function closeTrackingModal() {
    const modal = document.getElementById('trackingModal');
    const modalContent = document.getElementById('trackingModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('trackingForm').reset();
    }, 300);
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
            showError('Please fill all required fields');
            return;
        }
        
        // Add to original data
        const newTracking = {
            despatch_id: trackingData.despatch_id,
            location: trackingData.location,
            status: trackingData.status,
            update_time: new Date().toISOString(),
            remarks: trackingData.remarks
        };
        
        originalData.tracking.unshift(newTracking);
        renderTrackingTable(originalData.tracking);
        
        showSuccess('Tracking update added successfully!');
        closeTrackingModal();
        
    } catch (error) {
        console.error('Error adding tracking update:', error);
        showError('Failed to add tracking update');
    }
}

// View despatch details
async function viewDespatch(despatchId) {
    try {
        const despatch = originalData.despatches.find(d => d.despatch_id === despatchId) || {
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
            tracking: originalData.tracking.filter(t => t.despatch_id === despatchId)
        };
        
        const modal = document.getElementById('viewDespatchModal');
        const modalContent = document.getElementById('viewDespatchModalContent');
        const content = document.getElementById('despatchDetailsContent');
        
        content.innerHTML = `
            <div class="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                <div class="bg-slate-50 p-3 rounded-lg">
                    <p class="text-xs text-slate-500 mb-1">Despatch ID</p>
                    <p class="text-sm font-medium text-slate-900">${despatch.despatch_id}</p>
                </div>
                <div class="bg-slate-50 p-3 rounded-lg">
                    <p class="text-xs text-slate-500 mb-1">PO Number</p>
                    <p class="text-sm font-medium text-slate-900">${despatch.po_number}</p>
                </div>
                <div class="bg-slate-50 p-3 rounded-lg">
                    <p class="text-xs text-slate-500 mb-1">E-way Bill</p>
                    <p class="text-sm font-mono text-slate-600">${despatch.eway_bill_no}</p>
                </div>
                <div class="bg-slate-50 p-3 rounded-lg">
                    <p class="text-xs text-slate-500 mb-1">Vehicle No</p>
                    <p class="text-sm font-mono text-slate-600">${despatch.vehicle_no}</p>
                </div>
                <div class="bg-slate-50 p-3 rounded-lg">
                    <p class="text-xs text-slate-500 mb-1">Seal No</p>
                    <p class="text-sm text-slate-600">${despatch.seal_no}</p>
                </div>
                <div class="bg-slate-50 p-3 rounded-lg">
                    <p class="text-xs text-slate-500 mb-1">LR No</p>
                    <p class="text-sm text-slate-600">${despatch.lr_no}</p>
                </div>
                <div class="bg-slate-50 p-3 rounded-lg">
                    <p class="text-xs text-slate-500 mb-1">Transport</p>
                    <p class="text-sm text-slate-600">${despatch.transport_name || '-'}</p>
                </div>
                <div class="bg-slate-50 p-3 rounded-lg">
                    <p class="text-xs text-slate-500 mb-1">Driver</p>
                    <p class="text-sm text-slate-600">${despatch.driver_name || '-'} ${despatch.driver_phone ? `<br><span class="text-xs">${despatch.driver_phone}</span>` : ''}</p>
                </div>
                <div class="bg-slate-50 p-3 rounded-lg">
                    <p class="text-xs text-slate-500 mb-1">Payment Terms</p>
                    <p class="text-sm">
                        ${despatch.payment_terms_met ? 
                            '<span class="inline-flex items-center text-emerald-600"><svg class="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg>Met</span>' : 
                            '<span class="inline-flex items-center text-red-600"><svg class="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>Not Met</span>'}
                    </p>
                </div>
                <div class="bg-slate-50 p-3 rounded-lg">
                    <p class="text-xs text-slate-500 mb-1">Dispatch Time</p>
                    <p class="text-sm text-slate-600">${formatDateTime(despatch.dispatch_time)}</p>
                </div>
            </div>
            
            <h3 class="text-lg font-semibold text-slate-900 mb-3">Cartons (${despatch.cartons?.length || 0})</h3>
            <div class="overflow-x-auto mb-6">
                <table class="w-full">
                    <thead class="bg-slate-50">
                        <tr>
                            <th class="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">Carton ID</th>
                            <th class="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">Quantity</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                        ${despatch.cartons?.map(c => `
                            <tr>
                                <td class="px-4 py-2 text-sm text-slate-600">${c.id}</td>
                                <td class="px-4 py-2 text-sm text-slate-600">${c.quantity}</td>
                            </tr>
                        `).join('') || '<tr><td colspan="2" class="px-4 py-2 text-sm text-slate-500 text-center">No cartons available</td></tr>'}
                    </tbody>
                </table>
            </div>
            
            <h3 class="text-lg font-semibold text-slate-900 mb-3">Tracking History</h3>
            <div class="max-w-2xl">
                ${despatch.tracking?.length > 0 ? 
                    despatch.tracking.map(t => {
                        const statusClass = t.status === 'DELIVERED' ? 'delivered' : 
                                           t.status === 'PICKED_UP' ? 'picked-up' : '';
                        return `
                            <div class="timeline-item ${statusClass}">
                                <div class="text-xs text-slate-500 mb-1">${formatDateTime(t.update_time)}</div>
                                <div class="font-medium text-slate-900">${t.status.replace('_', ' ')}</div>
                                <div class="text-sm text-slate-600 mt-1">${t.location}</div>
                                ${t.remarks ? `<div class="text-xs text-slate-500 mt-1">${t.remarks}</div>` : ''}
                            </div>
                        `;
                    }).join('') : 
                    '<p class="text-sm text-slate-500">No tracking history available</p>'}
            </div>
        `;
        
        modal.classList.remove('hidden');
        setTimeout(() => {
            modalContent.classList.remove('opacity-0', 'scale-95');
            modalContent.classList.add('opacity-100', 'scale-100');
        }, 10);
        
    } catch (error) {
        console.error('Error viewing despatch:', error);
        showError('Failed to load despatch details');
    }
}

// Close view despatch modal
function closeViewDespatchModal() {
    const modal = document.getElementById('viewDespatchModal');
    const modalContent = document.getElementById('viewDespatchModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

// Prepare despatch for a specific PO
function prepareDespatch(poNumber) {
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
                    body { font-family: 'Inter', sans-serif; padding: 20px; background: #fff; }
                    .header { text-align: center; margin-bottom: 30px; }
                    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 20px; }
                    .bg-slate-50 { background-color: #f8fafc; padding: 12px; border-radius: 8px; }
                    .text-xs { font-size: 12px; color: #64748b; }
                    .text-sm { font-size: 14px; }
                    .font-medium { font-weight: 500; }
                    .font-mono { font-family: monospace; }
                    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                    th, td { border: 1px solid #e2e8f0; padding: 8px; text-align: left; }
                    th { background-color: #f8fafc; font-size: 12px; text-transform: uppercase; color: #64748b; }
                    .timeline-item { padding-left: 20px; border-left: 2px solid #e2e8f0; margin-bottom: 15px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1 style="font-size: 24px; margin-bottom: 10px;">Despatch Details</h1>
                    <p style="color: #64748b;">Generated on: ${new Date().toLocaleString()}</p>
                </div>
                ${printContent}
            </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
}

// Helper functions
function getTrackingStatusClass(status) {
    const classes = {
        'PICKED_UP': 'bg-amber-100 text-amber-800',
        'IN_TRANSIT': 'bg-blue-100 text-blue-800',
        'ARRIVED_HUB': 'bg-purple-100 text-purple-800',
        'OUT_FOR_DELIVERY': 'bg-indigo-100 text-indigo-800',
        'DELIVERED': 'bg-emerald-100 text-emerald-800'
    };
    return classes[status] || 'bg-slate-100 text-slate-800';
}

function isDeliveryNear(deliveryDate) {
    if (!deliveryDate) return false;
    const today = new Date();
    const delivery = new Date(deliveryDate);
    const diffTime = delivery - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 3 && diffDays >= 0;
}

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
    return date.toLocaleDateString('en-IN', {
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
    initDispatchPage();
});