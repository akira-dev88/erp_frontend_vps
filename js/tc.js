// frontend/js/tc.js
let currentTCs = [];
let buyers = [];
let orders = [];

// Initialize TC page
async function initTCPage() {
    try {
        showLoading();
        await Promise.all([
            loadTCStats(),
            loadBuyers(),
            loadOrders(),
            loadTCs()
        ]);
        setupEventListeners();
        setupSearchAndFilters();
    } catch (error) {
        console.error('Failed to initialize TC page:', error);
        showError('Failed to load TC data');
    }
}

// Show loading state
function showLoading() {
    const tbody = document.getElementById('tcBody');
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
}

// Load TC statistics
async function loadTCStats() {
    try {
        // In production, fetch from API
        animateNumber('totalTCs', 24);
        animateNumber('pendingTCs', 8);
        animateNumber('approvedTCs', 14);
        animateNumber('rejectedTCs', 2);
    } catch (error) {
        console.error('Error loading TC stats:', error);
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

// Load buyers for dropdown
async function loadBuyers() {
    try {
        const response = await API.getBuyers();
        buyers = response.data || [];
        
        const buyerFilter = document.getElementById('buyerFilter');
        const tcBuyer = document.getElementById('tcBuyer');
        
        if (buyers.length > 0) {
            const options = '<option value="">All Buyers</option>' + 
                buyers.map(b => `<option value="${b.id}">${b.buyer_name}</option>`).join('');
            buyerFilter.innerHTML = options;
            
            const modalOptions = '<option value="">Select Buyer</option>' + 
                buyers.map(b => `<option value="${b.id}">${b.buyer_name}</option>`).join('');
            tcBuyer.innerHTML = modalOptions;
        }
    } catch (error) {
        console.error('Error loading buyers:', error);
    }
}

// Load orders for dropdown
async function loadOrders() {
    try {
        const response = await API.getOrders();
        orders = response.data || [];
        
        const tcPO = document.getElementById('tcPO');
        
        if (orders.length > 0) {
            tcPO.innerHTML = '<option value="">Select PO</option>' + 
                orders.map(o => `<option value="${o.id}">${o.po_number} - ${o.buyer_name}</option>`).join('');
        }
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

// Load TCs
async function loadTCs() {
    try {
        // Sample TC data - in production, fetch from API
        currentTCs = [
            {
                id: 1,
                tc_number: 'TC-2024-001',
                po_number: 'PO-2024-001',
                buyer_name: 'ZARA',
                issue_date: '2024-02-01',
                valid_until: '2024-03-01',
                quantity: 500,
                unit_value: 25.50,
                total_value: 12750,
                description: 'Cotton T-Shirts',
                terms: 'Standard terms apply',
                status: 'APPROVED',
                created_by: 'USER-001',
                created_at: '2024-02-01T10:30:00Z'
            },
            {
                id: 2,
                tc_number: 'TC-2024-002',
                po_number: 'PO-2024-002',
                buyer_name: 'H&M',
                issue_date: '2024-02-05',
                valid_until: '2024-03-05',
                quantity: 300,
                unit_value: 32.00,
                total_value: 9600,
                description: 'Denim Jeans',
                terms: 'Net 30 days',
                status: 'PENDING',
                created_by: 'USER-002',
                created_at: '2024-02-05T14:20:00Z'
            },
            {
                id: 3,
                tc_number: 'TC-2024-003',
                po_number: 'PO-2024-001',
                buyer_name: 'ZARA',
                issue_date: '2024-02-10',
                valid_until: '2024-03-10',
                quantity: 200,
                unit_value: 18.75,
                total_value: 3750,
                description: 'Linen Shirts',
                terms: 'Standard terms apply',
                status: 'REJECTED',
                created_by: 'USER-001',
                created_at: '2024-02-10T09:15:00Z'
            },
            {
                id: 4,
                tc_number: 'TC-2024-004',
                po_number: 'PO-2024-003',
                buyer_name: 'Nike',
                issue_date: '2024-02-12',
                valid_until: '2024-03-12',
                quantity: 1000,
                unit_value: 15.00,
                total_value: 15000,
                description: 'Sports T-Shirts',
                terms: '30 days credit',
                status: 'APPROVED',
                created_by: 'USER-003',
                created_at: '2024-02-12T11:45:00Z'
            },
            {
                id: 5,
                tc_number: 'TC-2024-005',
                po_number: 'PO-2024-004',
                buyer_name: 'Adidas',
                issue_date: '2024-02-15',
                valid_until: '2024-03-15',
                quantity: 750,
                unit_value: 22.50,
                total_value: 16875,
                description: 'Track Pants',
                terms: 'Standard terms apply',
                status: 'PENDING',
                created_by: 'USER-002',
                created_at: '2024-02-15T16:30:00Z'
            }
        ];
        
        renderTCTable(currentTCs);
        updateTCCount();
        
    } catch (error) {
        console.error('Error loading TCs:', error);
    }
}

// Render TC table
function renderTCTable(tcs) {
    const tbody = document.getElementById('tcBody');
    
    if (tcs.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" class="px-6 py-8 text-center text-sm text-slate-500">
                    No Transfer Certificates found
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = tcs.map(tc => `
        <tr class="hover:bg-slate-50 transition-colors group">
            <td class="px-6 py-4">
                <span class="text-sm font-medium text-slate-900">${tc.tc_number}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${tc.po_number}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${tc.buyer_name}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${formatDate(tc.issue_date)}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm ${isExpiringSoon(tc.valid_until) ? 'text-amber-600 font-medium' : 'text-slate-600'}">
                    ${formatDate(tc.valid_until)}
                    ${isExpiringSoon(tc.valid_until) ? ' ⚠️' : ''}
                </span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm text-slate-600">${tc.quantity}</span>
            </td>
            <td class="px-6 py-4">
                <span class="text-sm font-medium text-slate-900">$${formatNumber(tc.total_value)}</span>
            </td>
            <td class="px-6 py-4">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClass(tc.status)}">
                    ${tc.status}
                </span>
            </td>
            <td class="px-6 py-4">
                <div class="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onclick="viewTC(${tc.id})" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="View Details">
                        <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                    </button>
                    
                    ${tc.status === 'PENDING' ? `
                        <button onclick="openApproveTCModal(${tc.id})" class="p-1 text-emerald-600 hover:text-emerald-700 transition-colors" title="Approve">
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                            </svg>
                        </button>
                        <button onclick="openRejectTCModal(${tc.id})" class="p-1 text-red-600 hover:text-red-700 transition-colors" title="Reject">
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    ` : ''}
                    
                    <button onclick="printTC(${tc.id})" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="Print">
                        <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                        </svg>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Update TC count
function updateTCCount() {
    const countSpan = document.getElementById('tcCount');
    countSpan.textContent = `${currentTCs.length} TCs`;
}

// ============= SEARCH AND FILTERS =============

// Setup search and filters
function setupSearchAndFilters() {
    // Add search to header
    const headerDiv = document.querySelector('.bg-white .flex.items-center.justify-between');
    if (headerDiv) {
        const searchContainer = document.createElement('div');
        searchContainer.className = 'flex items-center space-x-2';
        
        const searchInput = document.createElement('input');
        searchInput.type = 'text';
        searchInput.placeholder = 'Search TCs...';
        searchInput.className = 'px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64';
        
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
            filterTCs('');
        };
        
        let debounceTimer;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                const value = e.target.value;
                filterTCs(value);
                
                if (value.length > 0) {
                    clearButton.classList.remove('hidden');
                } else {
                    clearButton.classList.add('hidden');
                }
            }, 300);
        });
        
        searchContainer.appendChild(searchInput);
        searchContainer.appendChild(clearButton);
        headerDiv.appendChild(searchContainer);
    }
}

// Filter TCs based on search term
function filterTCs(searchTerm) {
    const term = searchTerm.toLowerCase().trim();
    
    if (term === '') {
        renderTCTable(currentTCs);
        updateTCCount();
        return;
    }
    
    const filtered = currentTCs.filter(tc => {
        return tc.tc_number.toLowerCase().includes(term) ||
               tc.po_number.toLowerCase().includes(term) ||
               tc.buyer_name.toLowerCase().includes(term) ||
               tc.description.toLowerCase().includes(term) ||
               tc.status.toLowerCase().includes(term);
    });
    
    renderTCTable(filtered);
    document.getElementById('tcCount').textContent = `${filtered.length} TCs (filtered)`;
}

// Apply filters
function applyFilters() {
    const status = document.getElementById('statusFilter').value;
    const buyerId = document.getElementById('buyerFilter').value;
    const date = document.getElementById('dateFilter').value;
    
    let filtered = [...currentTCs];
    
    if (status) {
        filtered = filtered.filter(tc => tc.status === status);
    }
    
    if (buyerId) {
        filtered = filtered.filter(tc => {
            const buyer = buyers.find(b => b.id == buyerId);
            return buyer && tc.buyer_name === buyer.buyer_name;
        });
    }
    
    if (date) {
        filtered = filtered.filter(tc => tc.issue_date === date);
    }
    
    renderTCTable(filtered);
    document.getElementById('tcCount').textContent = `${filtered.length} TCs (filtered)`;
}

// Clear filters
function clearFilters() {
    document.getElementById('statusFilter').value = '';
    document.getElementById('buyerFilter').value = '';
    document.getElementById('dateFilter').value = '';
    renderTCTable(currentTCs);
    updateTCCount();
}

// ============= MODAL FUNCTIONS =============

// Open create TC modal
function openCreateTCModal() {
    const modal = document.getElementById('createTCModal');
    const modalContent = document.getElementById('createTCModalContent');
    
    // Set default dates
    const today = new Date();
    const nextMonth = new Date();
    nextMonth.setMonth(today.getMonth() + 1);
    
    document.getElementById('issueDate').value = today.toISOString().split('T')[0];
    document.getElementById('validUntil').value = nextMonth.toISOString().split('T')[0];
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close create TC modal
function closeCreateTCModal() {
    const modal = document.getElementById('createTCModal');
    const modalContent = document.getElementById('createTCModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('createTCForm').reset();
    }, 300);
}

// Create TC
async function createTC() {
    try {
        const poId = document.getElementById('tcPO').value;
        const buyerId = document.getElementById('tcBuyer').value;
        const issueDate = document.getElementById('issueDate').value;
        const validUntil = document.getElementById('validUntil').value;
        const quantity = parseInt(document.getElementById('tcQuantity').value);
        const unitValue = parseFloat(document.getElementById('unitValue').value);
        const description = document.getElementById('tcDescription').value;
        const terms = document.getElementById('tcTerms').value;
        
        if (!poId || !buyerId || !issueDate || !validUntil || !quantity || !unitValue) {
            showError('Please fill all required fields');
            return;
        }
        
        if (new Date(validUntil) <= new Date(issueDate)) {
            showError('Valid until date must be after issue date');
            return;
        }
        
        // Find PO and buyer details
        const selectedPO = orders.find(o => o.id == poId);
        const selectedBuyer = buyers.find(b => b.id == buyerId);
        
        // Create new TC
        const newTC = {
            id: currentTCs.length + 1,
            tc_number: `TC-${new Date().getFullYear()}-${String(currentTCs.length + 1).padStart(3, '0')}`,
            po_number: selectedPO?.po_number || 'PO-UNKNOWN',
            buyer_name: selectedBuyer?.buyer_name || 'Unknown',
            issue_date: issueDate,
            valid_until: validUntil,
            quantity: quantity,
            unit_value: unitValue,
            total_value: quantity * unitValue,
            description: description || 'No description',
            terms: terms || 'Standard terms apply',
            status: 'PENDING',
            created_by: 'USER-001',
            created_at: new Date().toISOString()
        };
        
        currentTCs.unshift(newTC);
        renderTCTable(currentTCs);
        updateTCCount();
        loadTCStats();
        
        showSuccess('Transfer Certificate created successfully!');
        closeCreateTCModal();
        
    } catch (error) {
        console.error('Error creating TC:', error);
        showError('Failed to create TC');
    }
}

// View TC
function viewTC(tcId) {
    const tc = currentTCs.find(t => t.id === tcId);
    if (!tc) return;
    
    const modal = document.getElementById('viewTCModal');
    const modalContent = document.getElementById('viewTCModalContent');
    const content = document.getElementById('tcDetailsContent');
    
    content.innerHTML = `
        <div class="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            <div class="bg-slate-50 p-3 rounded-lg">
                <p class="text-xs text-slate-500 mb-1">TC Number</p>
                <p class="text-sm font-medium text-slate-900">${tc.tc_number}</p>
            </div>
            <div class="bg-slate-50 p-3 rounded-lg">
                <p class="text-xs text-slate-500 mb-1">PO Number</p>
                <p class="text-sm text-slate-600">${tc.po_number}</p>
            </div>
            <div class="bg-slate-50 p-3 rounded-lg">
                <p class="text-xs text-slate-500 mb-1">Buyer</p>
                <p class="text-sm text-slate-600">${tc.buyer_name}</p>
            </div>
            <div class="bg-slate-50 p-3 rounded-lg">
                <p class="text-xs text-slate-500 mb-1">Issue Date</p>
                <p class="text-sm text-slate-600">${formatDate(tc.issue_date)}</p>
            </div>
            <div class="bg-slate-50 p-3 rounded-lg">
                <p class="text-xs text-slate-500 mb-1">Valid Until</p>
                <p class="text-sm ${isExpiringSoon(tc.valid_until) ? 'text-amber-600 font-medium' : 'text-slate-600'}">
                    ${formatDate(tc.valid_until)}
                    ${isExpiringSoon(tc.valid_until) ? '⚠️' : ''}
                </p>
            </div>
            <div class="bg-slate-50 p-3 rounded-lg">
                <p class="text-xs text-slate-500 mb-1">Status</p>
                <p><span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClass(tc.status)}">${tc.status}</span></p>
            </div>
        </div>
        
        <div class="grid grid-cols-3 gap-4 mb-6">
            <div class="bg-slate-50 p-3 rounded-lg">
                <p class="text-xs text-slate-500 mb-1">Quantity</p>
                <p class="text-lg font-semibold text-slate-900">${tc.quantity}</p>
            </div>
            <div class="bg-slate-50 p-3 rounded-lg">
                <p class="text-xs text-slate-500 mb-1">Unit Value</p>
                <p class="text-lg font-semibold text-slate-900">$${tc.unit_value.toFixed(2)}</p>
            </div>
            <div class="bg-slate-50 p-3 rounded-lg">
                <p class="text-xs text-slate-500 mb-1">Total Value</p>
                <p class="text-lg font-semibold text-indigo-600">$${formatNumber(tc.total_value)}</p>
            </div>
        </div>
        
        <div class="mb-4">
            <p class="text-xs font-medium text-slate-500 mb-2">Description</p>
            <p class="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg">${tc.description || 'No description provided'}</p>
        </div>
        
        <div class="mb-4">
            <p class="text-xs font-medium text-slate-500 mb-2">Terms & Conditions</p>
            <p class="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg">${tc.terms || 'Standard terms apply'}</p>
        </div>
        
        <div class="text-xs text-slate-400 border-t border-slate-200 pt-4 mt-2">
            <p>Created by: ${tc.created_by} on ${formatDateTime(tc.created_at)}</p>
        </div>
    `;
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close view TC modal
function closeViewTCModal() {
    const modal = document.getElementById('viewTCModal');
    const modalContent = document.getElementById('viewTCModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

// Open approve TC modal
function openApproveTCModal(tcId) {
    const modal = document.getElementById('approveTCModal');
    const modalContent = document.getElementById('approveTCModalContent');
    
    document.getElementById('approveTCId').value = tcId;
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close approve TC modal
function closeApproveTCModal() {
    const modal = document.getElementById('approveTCModal');
    const modalContent = document.getElementById('approveTCModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('approveTCForm').reset();
    }, 300);
}

// Approve TC
async function approveTC() {
    const tcId = parseInt(document.getElementById('approveTCId').value);
    const approvedBy = document.getElementById('approvedBy').value;
    const remarks = document.getElementById('approveRemarks').value;
    
    const tc = currentTCs.find(t => t.id === tcId);
    if (tc) {
        tc.status = 'APPROVED';
        renderTCTable(currentTCs);
        loadTCStats();
        showSuccess(`TC ${tc.tc_number} approved successfully!`);
    }
    
    closeApproveTCModal();
}

// Open reject TC modal
function openRejectTCModal(tcId) {
    const modal = document.getElementById('rejectTCModal');
    const modalContent = document.getElementById('rejectTCModalContent');
    
    document.getElementById('rejectTCId').value = tcId;
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close reject TC modal
function closeRejectTCModal() {
    const modal = document.getElementById('rejectTCModal');
    const modalContent = document.getElementById('rejectTCModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('rejectTCForm').reset();
    }, 300);
}

// Reject TC
async function rejectTC() {
    const tcId = parseInt(document.getElementById('rejectTCId').value);
    const reason = document.getElementById('rejectReason').value;
    const rejectedBy = document.getElementById('rejectedBy').value;
    
    if (!reason) {
        showError('Please provide rejection reason');
        return;
    }
    
    const tc = currentTCs.find(t => t.id === tcId);
    if (tc) {
        tc.status = 'REJECTED';
        renderTCTable(currentTCs);
        loadTCStats();
        showSuccess(`TC ${tc.tc_number} rejected`);
    }
    
    closeRejectTCModal();
}

// Print TC
function printTC(tcId) {
    const tc = currentTCs.find(t => t.id === tcId);
    if (!tc) return;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
            <head>
                <title>Transfer Certificate - ${tc.tc_number}</title>
                <style>
                    body { font-family: 'Inter', sans-serif; padding: 40px; background: #fff; }
                    .header { text-align: center; margin-bottom: 40px; }
                    .header h1 { font-size: 24px; color: #1e293b; margin-bottom: 10px; }
                    .header h2 { font-size: 18px; color: #4f46e5; margin-bottom: 5px; }
                    .certificate { border: 2px solid #e2e8f0; padding: 30px; border-radius: 12px; }
                    .section { margin-bottom: 20px; }
                    .section-title { font-size: 14px; font-weight: 600; color: #64748b; text-transform: uppercase; margin-bottom: 10px; }
                    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-bottom: 20px; }
                    .field { background: #f8fafc; padding: 12px; border-radius: 8px; }
                    .field-label { font-size: 12px; color: #64748b; margin-bottom: 4px; }
                    .field-value { font-size: 16px; font-weight: 500; color: #1e293b; }
                    .amount { font-size: 20px; font-weight: 700; color: #4f46e5; }
                    .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #94a3b8; }
                    .status { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }
                    .status-approved { background: #d1fae5; color: #065f46; }
                    .status-pending { background: #fed7aa; color: #92400e; }
                    .status-rejected { background: #fee2e2; color: #991b1b; }
                </style>
            </head>
            <body>
                <div class="certificate">
                    <div class="header">
                        <h1>TRANSFER CERTIFICATE</h1>
                        <h2>${tc.tc_number}</h2>
                        <span class="status status-${tc.status.toLowerCase()}">${tc.status}</span>
                    </div>
                    
                    <div class="grid">
                        <div class="field">
                            <div class="field-label">PO Number</div>
                            <div class="field-value">${tc.po_number}</div>
                        </div>
                        <div class="field">
                            <div class="field-label">Buyer</div>
                            <div class="field-value">${tc.buyer_name}</div>
                        </div>
                        <div class="field">
                            <div class="field-label">Issue Date</div>
                            <div class="field-value">${formatDate(tc.issue_date)}</div>
                        </div>
                        <div class="field">
                            <div class="field-label">Valid Until</div>
                            <div class="field-value">${formatDate(tc.valid_until)}</div>
                        </div>
                        <div class="field">
                            <div class="field-label">Quantity</div>
                            <div class="field-value">${tc.quantity}</div>
                        </div>
                        <div class="field">
                            <div class="field-label">Unit Value</div>
                            <div class="field-value">$${tc.unit_value.toFixed(2)}</div>
                        </div>
                    </div>
                    
                    <div class="section">
                        <div class="section-title">Description</div>
                        <p style="color: #334155; margin: 0;">${tc.description || 'No description provided'}</p>
                    </div>
                    
                    <div class="section">
                        <div class="section-title">Terms & Conditions</div>
                        <p style="color: #334155; margin: 0;">${tc.terms || 'Standard terms apply'}</p>
                    </div>
                    
                    <div style="text-align: right; margin-top: 40px;">
                        <div class="amount">Total Value: $${formatNumber(tc.total_value)}</div>
                    </div>
                    
                    <div class="footer">
                        <p>Generated on: ${formatDateTime(new Date().toISOString())}</p>
                        <p>This is a system-generated certificate. For any queries, please contact the system administrator.</p>
                    </div>
                </div>
            </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
}

// Export TC report
function exportTCReport() {
    const reportData = currentTCs.map(tc => ({
        'TC Number': tc.tc_number,
        'PO Number': tc.po_number,
        'Buyer': tc.buyer_name,
        'Issue Date': tc.issue_date,
        'Valid Until': tc.valid_until,
        'Quantity': tc.quantity,
        'Unit Value': tc.unit_value,
        'Total Value': tc.total_value,
        'Status': tc.status,
        'Description': tc.description
    }));
    
    // Convert to CSV
    const headers = Object.keys(reportData[0]);
    const csvContent = [
        headers.join(','),
        ...reportData.map(row => headers.map(header => `"${row[header]}"`).join(','))
    ].join('\n');
    
    // Download CSV
    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    const filename = `TC_Report_${new Date().toISOString().split('T')[0]}.csv`;
    
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showSuccess('TC Report exported successfully!');
}

// Setup event listeners
function setupEventListeners() {
    // PO selection change - auto-fill buyer
    document.getElementById('tcPO')?.addEventListener('change', (e) => {
        const poId = e.target.value;
        const selectedPO = orders.find(o => o.id == poId);
        if (selectedPO) {
            // Find buyer with matching name
            const buyer = buyers.find(b => b.buyer_name === selectedPO.buyer_name);
            if (buyer) {
                document.getElementById('tcBuyer').value = buyer.id;
            }
        }
    });
}

// ============= HELPER FUNCTIONS =============

function getStatusBadgeClass(status) {
    const classes = {
        'PENDING': 'bg-amber-100 text-amber-800',
        'APPROVED': 'bg-emerald-100 text-emerald-800',
        'REJECTED': 'bg-red-100 text-red-800',
        'ISSUED': 'bg-blue-100 text-blue-800'
    };
    return classes[status] || 'bg-slate-100 text-slate-800';
}

function isExpiringSoon(dateString) {
    if (!dateString) return false;
    const today = new Date();
    const expiry = new Date(dateString);
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 7 && diffDays >= 0;
}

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

function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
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
    initTCPage();
});