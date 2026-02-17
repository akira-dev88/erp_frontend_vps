// frontend/js/packing.js
let currentTab = 'cartons';

// Initialize packing page
async function initPackingPage() {
    try {
        showLoading();
        await Promise.all([
            loadPackingStats(),
            loadCartons(),
            loadPackingRecords(),
            loadAudits(),
            loadDropdownOptions()
        ]);
        setupSearchAndFilters();
    } catch (error) {
        console.error('Failed to initialize packing page:', error);
        showError('Failed to load packing data');
    }
}

// Show loading states
function showLoading() {
    const tables = ['cartonsBody', 'packingBody', 'auditsBody'];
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
    
    const tabs = ['cartons', 'packing', 'audits'];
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

// Load packing stats with animation
async function loadPackingStats() {
    try {
        animateNumber('packedToday', 450);
        animateNumber('cartonsToday', 12);
        animateNumber('auditsPassed', 8);
        animateNumber('pendingAudit', 4);
    } catch (error) {
        console.error('Error loading packing stats:', error);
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

// Load cartons
async function loadCartons() {
    try {
        const cartonsData = [
            {
                carton_id: 'CTN-001',
                po_number: 'PO-2024-001',
                carton_number: 1,
                size_ratio: { S: 10, M: 20, L: 15, XL: 5 },
                quantity: 50,
                gross_weight: 12.5,
                shade_sorting: 'SOLID',
                status: 'PACKED'
            },
            {
                carton_id: 'CTN-002',
                po_number: 'PO-2024-001',
                carton_number: 2,
                size_ratio: { S: 8, M: 22, L: 12, XL: 8 },
                quantity: 50,
                gross_weight: 12.8,
                shade_sorting: 'SOLID',
                status: 'AUDITED'
            },
            {
                carton_id: 'CTN-003',
                po_number: 'PO-2024-002',
                carton_number: 1,
                size_ratio: { S: 15, M: 25, L: 10 },
                quantity: 50,
                gross_weight: 11.2,
                shade_sorting: 'MIXED',
                status: 'PACKED'
            }
        ];
        
        const tbody = document.getElementById('cartonsBody');
        const countSpan = document.getElementById('cartonsCount');
        
        countSpan.textContent = `${cartonsData.length} cartons`;
        
        tbody.innerHTML = cartonsData.map(carton => `
            <tr class="hover:bg-slate-50 transition-colors group">
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${carton.carton_id}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${carton.po_number}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${carton.carton_number}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${formatSizeRatio(carton.size_ratio)}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${carton.quantity}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${carton.gross_weight} kg</span>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${carton.shade_sorting === 'SOLID' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}">
                        ${carton.shade_sorting}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${carton.status === 'AUDITED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                        ${carton.status}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <div class="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onclick="viewCarton('${carton.carton_id}')" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="View">
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                        </button>
                        ${carton.status === 'PACKED' ? 
                            `<button onclick="openAuditForCarton('${carton.carton_id}')" class="p-1 text-emerald-600 hover:text-emerald-700 transition-colors" title="Audit">
                                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </button>` : 
                            ''}
                    </div>
                </td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('Error loading cartons:', error);
    }
}

// Load packing records
async function loadPackingRecords() {
    try {
        const packingData = [
            {
                packing_id: 'PCK-001',
                bundle_id: 'BND-001',
                poly_thickness: 0.05,
                hanger_type: 'PLASTIC',
                barcode: 'BC-001-2024',
                barcode_match: true,
                packed_by: 'PACK-001',
                packed_at: new Date().toISOString()
            },
            {
                packing_id: 'PCK-002',
                bundle_id: 'BND-002',
                poly_thickness: 0.05,
                hanger_type: 'WOOD',
                barcode: 'BC-002-2024',
                barcode_match: true,
                packed_by: 'PACK-001',
                packed_at: new Date().toISOString()
            }
        ];
        
        const tbody = document.getElementById('packingBody');
        const countSpan = document.getElementById('packingCount');
        
        countSpan.textContent = `${packingData.length} records`;
        
        tbody.innerHTML = packingData.map(pack => `
            <tr class="hover:bg-slate-50 transition-colors group">
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${pack.packing_id}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${pack.bundle_id}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${pack.poly_thickness} mm</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${pack.hanger_type || 'None'}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm font-mono text-slate-600">${pack.barcode}</span>
                </td>
                <td class="px-6 py-4">
                    ${pack.barcode_match ? 
                        '<span class="inline-flex items-center text-emerald-600"><svg class="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg>Match</span>' : 
                        '<span class="inline-flex items-center text-red-600"><svg class="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>Mismatch</span>'}
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${pack.packed_by}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${formatTime(pack.packed_at)}</span>
                </td>
                <td class="px-6 py-4">
                    <div class="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onclick="viewPacking('${pack.packing_id}')" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="View">
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('Error loading packing records:', error);
    }
}

// Load box audits
async function loadAudits() {
    try {
        const auditsData = [
            {
                carton_id: 'CTN-002',
                marking_verified: true,
                shade_sorting: 'SOLID',
                drop_test_passed: true,
                po_spec_match: true,
                auditor: 'AUDIT-001',
                audit_time: new Date().toISOString(),
                status: 'PASSED'
            },
            {
                carton_id: 'CTN-001',
                marking_verified: false,
                shade_sorting: 'SOLID',
                drop_test_passed: true,
                po_spec_match: true,
                auditor: 'AUDIT-001',
                audit_time: new Date().toISOString(),
                status: 'FAILED'
            }
        ];
        
        const tbody = document.getElementById('auditsBody');
        const countSpan = document.getElementById('auditsCount');
        
        countSpan.textContent = `${auditsData.length} audits`;
        
        tbody.innerHTML = auditsData.map(audit => `
            <tr class="hover:bg-slate-50 transition-colors">
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${audit.carton_id}</span>
                </td>
                <td class="px-6 py-4">
                    ${audit.marking_verified ? 
                        '<span class="inline-flex items-center text-emerald-600"><svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg></span>' : 
                        '<span class="inline-flex items-center text-red-600"><svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg></span>'}
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${audit.shade_sorting}</span>
                </td>
                <td class="px-6 py-4">
                    ${audit.drop_test_passed ? 
                        '<span class="inline-flex items-center text-emerald-600">✓ Passed</span>' : 
                        '<span class="inline-flex items-center text-red-600">✗ Failed</span>'}
                </td>
                <td class="px-6 py-4">
                    ${audit.po_spec_match ? 
                        '<span class="inline-flex items-center text-emerald-600"><svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg></span>' : 
                        '<span class="inline-flex items-center text-red-600"><svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg></span>'}
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${audit.auditor}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${formatTime(audit.audit_time)}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${audit.status === 'PASSED' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}">
                        ${audit.status}
                    </span>
                </td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('Error loading audits:', error);
    }
}

// Load dropdown options
async function loadDropdownOptions() {
    try {
        const packBundle = document.getElementById('packBundle');
        packBundle.innerHTML = '<option value="">Select Bundle</option>' + 
            '<option value="1">BND-001</option>' +
            '<option value="2">BND-002</option>' +
            '<option value="3">BND-003</option>';
        
        const cartonPO = document.getElementById('cartonPO');
        cartonPO.innerHTML = '<option value="">Select PO</option>' + 
            '<option value="1">PO-2024-001</option>' +
            '<option value="2">PO-2024-002</option>';
        
        const cartonBundles = document.getElementById('cartonBundles');
        cartonBundles.innerHTML = '<option value="1">BND-001</option>' +
            '<option value="2">BND-002</option>' +
            '<option value="3">BND-003</option>';
        
        const auditCarton = document.getElementById('auditCarton');
        auditCarton.innerHTML = '<option value="">Select Carton</option>' + 
            '<option value="1">CTN-001</option>' +
            '<option value="2">CTN-002</option>' +
            '<option value="3">CTN-003</option>';
        
    } catch (error) {
        console.error('Error loading dropdown options:', error);
    }
}

// Open packing modal
function openPackingModal() {
    const modal = document.getElementById('packingModal');
    const modalContent = document.getElementById('packingModalContent');
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close packing modal
function closePackingModal() {
    const modal = document.getElementById('packingModal');
    const modalContent = document.getElementById('packingModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('packingForm').reset();
        document.getElementById('barcodeMatch').checked = true;
    }, 300);
}

// Pack garments
async function packGarments() {
    try {
        const packData = {
            bundle_id: parseInt(document.getElementById('packBundle').value),
            poly_thickness: parseFloat(document.getElementById('polyThickness').value),
            hanger_type: document.getElementById('hangerType').value || null,
            barcode_scanned: document.getElementById('barcode').value,
            barcode_match_order: document.getElementById('barcodeMatch').checked,
            packed_by: document.getElementById('packedBy').value
        };
        
        if (!packData.bundle_id || !packData.poly_thickness || !packData.barcode_scanned) {
            showError('Please fill all required fields');
            return;
        }
        
        if (packData.poly_thickness <= 0) {
            showError('Poly thickness must be positive');
            return;
        }
        
        showSuccess('Garments packed successfully!');
        closePackingModal();
        loadPackingRecords();
        loadPackingStats();
        
    } catch (error) {
        console.error('Error packing garments:', error);
        showError('Failed to pack garments');
    }
}

// Open carton modal
function openCartonModal() {
    const modal = document.getElementById('cartonModal');
    const modalContent = document.getElementById('cartonModalContent');
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close carton modal
function closeCartonModal() {
    const modal = document.getElementById('cartonModal');
    const modalContent = document.getElementById('cartonModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('cartonForm').reset();
    }, 300);
}

// Create carton
async function createCarton() {
    try {
        let sizeRatio;
        try {
            sizeRatio = JSON.parse(document.getElementById('sizeRatio').value);
        } catch (e) {
            showError('Invalid JSON format for size ratio');
            return;
        }
        
        const cartonData = {
            po_id: parseInt(document.getElementById('cartonPO').value),
            bundle_ids: Array.from(document.getElementById('cartonBundles').selectedOptions).map(o => parseInt(o.value)),
            size_ratio: sizeRatio,
            quantity: parseInt(document.getElementById('cartonQty').value),
            gross_weight_kg: parseFloat(document.getElementById('grossWeight').value),
            net_weight_kg: document.getElementById('netWeight').value ? parseFloat(document.getElementById('netWeight').value) : null,
            carton_dimensions: document.getElementById('dimensions').value || null,
            packing_slip_qty: parseInt(document.getElementById('packingSlipQty').value),
            shade_sorting: document.getElementById('shadeSorting').value,
            sealed_by: document.getElementById('sealedBy').value,
            total_cartons: parseInt(document.getElementById('totalCartons').value)
        };
        
        if (!cartonData.po_id || cartonData.bundle_ids.length === 0 || !cartonData.quantity || 
            !cartonData.gross_weight_kg || !cartonData.packing_slip_qty || !cartonData.total_cartons) {
            showError('Please fill all required fields');
            return;
        }
        
        const totalBundleQty = cartonData.bundle_ids.length * 50;
        if (cartonData.quantity !== totalBundleQty) {
            if (!confirm(`Carton quantity (${cartonData.quantity}) doesn't match total bundle quantity (${totalBundleQty}). Continue?`)) {
                return;
            }
        }
        
        showSuccess('Carton created successfully!');
        closeCartonModal();
        loadCartons();
        loadPackingStats();
        
    } catch (error) {
        console.error('Error creating carton:', error);
        showError('Failed to create carton');
    }
}

// Open box audit modal
function openBoxAuditModal() {
    const modal = document.getElementById('boxAuditModal');
    const modalContent = document.getElementById('boxAuditModalContent');
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Open audit for specific carton
function openAuditForCarton(cartonId) {
    const auditSelect = document.getElementById('auditCarton');
    for (let i = 0; i < auditSelect.options.length; i++) {
        if (auditSelect.options[i].text.includes(cartonId)) {
            auditSelect.selectedIndex = i;
            break;
        }
    }
    openBoxAuditModal();
}

// Close box audit modal
function closeBoxAuditModal() {
    const modal = document.getElementById('boxAuditModal');
    const modalContent = document.getElementById('boxAuditModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('boxAuditForm').reset();
        document.getElementById('markingVerified').checked = false;
        document.getElementById('dropTestPassed').checked = false;
        document.getElementById('poSpecMatch').checked = false;
    }, 300);
}

// Submit box audit
async function submitBoxAudit() {
    try {
        const markingVerified = document.getElementById('markingVerified').checked;
        const dropTestPassed = document.getElementById('dropTestPassed').checked;
        const poSpecMatch = document.getElementById('poSpecMatch').checked;
        
        const auditData = {
            carton_id: parseInt(document.getElementById('auditCarton').value),
            carton_marking_verified: markingVerified,
            shade_sorting_verified: document.getElementById('shadeVerified').value,
            drop_test_passed: dropTestPassed,
            drop_test_report: document.getElementById('dropTestReport').value,
            po_spec_match: poSpecMatch,
            auditor_id: document.getElementById('auditorId').value
        };
        
        if (!auditData.carton_id) {
            showError('Please select a carton');
            return;
        }
        
        const allChecksPassed = markingVerified && dropTestPassed && poSpecMatch;
        const status = allChecksPassed ? 'PASSED' : 'FAILED';
        
        showSuccess(`Box audit completed: ${status}`);
        closeBoxAuditModal();
        loadAudits();
        loadCartons();
        loadPackingStats();
        
    } catch (error) {
        console.error('Error submitting box audit:', error);
        showError('Failed to submit box audit');
    }
}

// Setup search and filters
function setupSearchAndFilters() {
    const tabs = ['cartons', 'packing', 'audits'];
    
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
        cartons: 'cartonsBody',
        packing: 'packingBody',
        audits: 'auditsBody'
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
function formatSizeRatio(ratio) {
    return Object.entries(ratio)
        .map(([size, qty]) => `${size}:${qty}`)
        .join(', ');
}

function formatTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN');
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
    initPackingPage();
});