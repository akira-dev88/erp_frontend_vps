// frontend/js/buyers.js

// Initialize buyers page
async function initBuyersPage() {
    try {
        await loadBuyers();
        setupSearchAndFilters();
    } catch (error) {
        console.error('Failed to initialize buyers page:', error);
        showError('Failed to load buyers data');
    }
}

// Load all buyers
async function loadBuyers() {
    try {
        const response = await API.getBuyers();
        const buyers = response.data || [];
        const tbody = document.getElementById('buyersBody');
        const countSpan = document.getElementById('buyerCount');

        countSpan.textContent = `${buyers.length} ${buyers.length === 1 ? 'buyer' : 'buyers'}`;

        if (buyers.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="10" class="px-6 py-12 text-center">
                        <div class="flex flex-col items-center justify-center">
                            <svg class="h-12 w-12 text-slate-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                            <p class="text-sm text-slate-500">No buyers found</p>
                            <button onclick="openCreateBuyerModal()" class="mt-3 text-sm text-indigo-600 hover:text-indigo-700 font-medium">
                                Add your first buyer
                            </button>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = buyers.map(buyer => `
            <tr class="hover:bg-slate-50 transition-colors group">
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${buyer.buyer_code}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${buyer.buyer_name}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${buyer.country || '-'}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${buyer.contact_person || '-'}</span>
                </td>
                <td class="px-6 py-4">
                    ${buyer.email ?
                `<a href="mailto:${buyer.email}" class="text-sm text-indigo-600 hover:text-indigo-700">${buyer.email}</a>` :
                '<span class="text-sm text-slate-400">-</span>'
            }
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${buyer.phone || '-'}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${buyer.aql_standard || 1.5}%</span>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                        ${buyer.payment_terms || 'LC'}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${buyer.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'}">
                        ${buyer.status || 'ACTIVE'}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <div class="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onclick="viewBuyerDetails(${buyer.id})" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="View Details">
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                        </button>
                        <button onclick="openEditBuyerModal(${buyer.id})" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="Edit">
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                        </button>
                        <button onclick="deleteBuyer(${buyer.id})" class="p-1 text-slate-400 hover:text-red-600 transition-colors" title="Delete">
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

    } catch (error) {
        console.error('Error loading buyers:', error);
        showError('Failed to load buyers');
    }
}

// View buyer details
async function viewBuyerDetails(buyerId) {
    try {
        const response = await API.request(`/buyers/${buyerId}`);
        const buyer = response.data;

        const ordersResponse = await API.request(`/buyers/${buyerId}/orders`);
        const orders = ordersResponse.data || [];

        const modal = document.getElementById('buyerDetailsModal');
        const modalContent = modal.querySelector('.modal-content');

        modalContent.innerHTML = `
            <div class="flex items-center justify-between px-6 py-4 border-b border-slate-200">
                <h2 class="text-xl font-semibold text-slate-900">Buyer Details</h2>
                <button onclick="closeBuyerDetailsModal()" class="text-slate-400 hover:text-slate-500">
                    <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
            <div class="px-6 py-4">
                <div class="flex items-center space-x-4 mb-6">
                    <div class="h-16 w-16 bg-indigo-100 rounded-xl flex items-center justify-center">
                        <span class="text-2xl font-bold text-indigo-600">${buyer.buyer_name.charAt(0)}</span>
                    </div>
                    <div>
                        <h3 class="text-lg font-semibold text-slate-900">${buyer.buyer_name}</h3>
                        <p class="text-sm text-slate-500">${buyer.buyer_code}</p>
                    </div>
                </div>
                
                <div class="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                    <div class="bg-slate-50 p-3 rounded-lg">
                        <p class="text-xs text-slate-500 mb-1">Country</p>
                        <p class="text-sm font-medium text-slate-900">${buyer.country || '-'}</p>
                    </div>
                    <div class="bg-slate-50 p-3 rounded-lg">
                        <p class="text-xs text-slate-500 mb-1">Contact Person</p>
                        <p class="text-sm font-medium text-slate-900">${buyer.contact_person || '-'}</p>
                    </div>
                    <div class="bg-slate-50 p-3 rounded-lg">
                        <p class="text-xs text-slate-500 mb-1">Email</p>
                        <p class="text-sm font-medium text-slate-900">${buyer.email || '-'}</p>
                    </div>
                    <div class="bg-slate-50 p-3 rounded-lg">
                        <p class="text-xs text-slate-500 mb-1">Phone</p>
                        <p class="text-sm font-medium text-slate-900">${buyer.phone || '-'}</p>
                    </div>
                    <div class="bg-slate-50 p-3 rounded-lg">
                        <p class="text-xs text-slate-500 mb-1">Payment Terms</p>
                        <p class="text-sm font-medium text-slate-900">${buyer.payment_terms || 'LC'}</p>
                    </div>
                    <div class="bg-slate-50 p-3 rounded-lg">
                        <p class="text-xs text-slate-500 mb-1">AQL Standard</p>
                        <p class="text-sm font-medium text-slate-900">${buyer.aql_standard || 1.5}%</p>
                    </div>
                </div>
                
                <h3 class="text-lg font-semibold text-slate-900 mb-3">Recent Orders (${orders.length})</h3>
                <div class="overflow-x-auto">
                    <table class="w-full">
                        <thead class="bg-slate-50">
                            <tr>
                                <th class="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">PO Number</th>
                                <th class="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">Style</th>
                                <th class="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">Order Date</th>
                                <th class="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">Quantity</th>
                                <th class="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100">
                            ${orders.length > 0 ? orders.slice(0, 5).map(order => `
                                <tr>
                                    <td class="px-4 py-2 text-sm font-medium text-slate-900">${order.po_number}</td>
                                    <td class="px-4 py-2 text-sm text-slate-600">${order.style_code}</td>
                                    <td class="px-4 py-2 text-sm text-slate-600">${formatDate(order.order_date)}</td>
                                    <td class="px-4 py-2 text-sm text-slate-600">${order.order_quantity}</td>
                                    <td class="px-4 py-2">
                                        <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClass(order.status)}">
                                            ${order.status}
                                        </span>
                                    </td>
                                </tr>
                            `).join('') : `
                                <tr>
                                    <td colspan="5" class="px-4 py-4 text-center text-sm text-slate-500">No orders found</td>
                                </tr>
                            `}
                        </tbody>
                    </table>
                </div>
            </div>
            <div class="flex items-center justify-end space-x-3 px-6 py-4 border-t border-slate-200">
                <button onclick="closeBuyerDetailsModal()" class="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-800 transition-colors">Close</button>
                <button onclick="openEditBuyerModal(${buyer.id})" class="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors">Edit Buyer</button>
            </div>
        `;

        modal.classList.remove('hidden');
        setTimeout(() => {
            modal.querySelector('.modal-content').classList.add('active');
        }, 10);

    } catch (error) {
        console.error('Error viewing buyer details:', error);
        showError('Failed to load buyer details');
    }
}

// Close buyer details modal
function closeBuyerDetailsModal() {
    const modal = document.getElementById('buyerDetailsModal');
    const modalContent = modal.querySelector('.modal-content');
    modalContent.classList.remove('active');
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

// Open create buyer modal
function openCreateBuyerModal() {
    const modal = document.getElementById('createBuyerModal');
    const modalContent = document.getElementById('createBuyerModalContent');

    modal.classList.remove('hidden');
    // Force reflow
    modalContent.offsetHeight;

    modalContent.classList.remove('opacity-0', 'scale-95');
    modalContent.classList.add('opacity-100', 'scale-100');
}

// Close create buyer modal
function closeCreateBuyerModal() {
    const modal = document.getElementById('createBuyerModal');
    const modalContent = document.getElementById('createBuyerModalContent');

    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');

    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('createBuyerForm').reset();
    }, 300);
}

// Create buyer
async function createBuyer() {
    try {
        const buyerData = {
            buyer_code: document.getElementById('buyerCode').value,
            buyer_name: document.getElementById('buyerName').value,
            country: document.getElementById('buyerCountry').value,
            contact_person: document.getElementById('contactPerson').value,
            email: document.getElementById('buyerEmail').value,
            phone: document.getElementById('buyerPhone').value,
            payment_terms: document.getElementById('paymentTerms').value,
            aql_standard: parseFloat(document.getElementById('buyerAQL').value) || 1.5,
            status: 'ACTIVE'
        };

        if (!buyerData.buyer_code || !buyerData.buyer_name) {
            showError('Buyer code and name are required');
            return;
        }

        const response = await API.request('/buyers', {
            method: 'POST',
            body: JSON.stringify(buyerData)
        });

        if (response.success) {
            showSuccess('Buyer created successfully!');
            closeCreateBuyerModal();
            loadBuyers();
        }

    } catch (error) {
        console.error('Error creating buyer:', error);
        showError('Failed to create buyer: ' + error.message);
    }
}

async function loadBuyerForEdit(buyerId) {
    try {
        const response = await API.request(`/buyers/${buyerId}`);
        const buyer = response.data;

        document.getElementById('editBuyerId').value = buyer.id;
        document.getElementById('editBuyerCode').value = buyer.buyer_code;
        document.getElementById('editBuyerName').value = buyer.buyer_name;
        document.getElementById('editBuyerCountry').value = buyer.country || '';
        document.getElementById('editContactPerson').value = buyer.contact_person || '';
        document.getElementById('editBuyerEmail').value = buyer.email || '';
        document.getElementById('editBuyerPhone').value = buyer.phone || '';
        document.getElementById('editPaymentTerms').value = buyer.payment_terms || 'LC';
        document.getElementById('editBuyerAQL').value = buyer.aql_standard || 1.5;
        document.getElementById('editBuyerStatus').value = buyer.status || 'ACTIVE';

    } catch (error) {
        console.error('Error loading buyer for edit:', error);
        showError('Failed to load buyer details');
        throw error;
    }
}

// Open edit buyer modal
async function openEditBuyerModal(buyerId) {
    const modal = document.getElementById('editBuyerModal');
    const modalContent = document.getElementById('editBuyerModalContent');

    // Load buyer data first
    loadBuyerForEdit(buyerId).then(() => {
        modal.classList.remove('hidden');
        // Force reflow
        modalContent.offsetHeight;

        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    });
}

// Close edit buyer modal
function closeEditBuyerModal() {
    const modal = document.getElementById('editBuyerModal');
    const modalContent = document.getElementById('editBuyerModalContent');

    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');

    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('editBuyerForm').reset();
    }, 300);
}

// Update buyer
async function updateBuyer() {
    try {
        const buyerId = document.getElementById('editBuyerId').value;
        const buyerData = {
            buyer_code: document.getElementById('editBuyerCode').value,
            buyer_name: document.getElementById('editBuyerName').value,
            country: document.getElementById('editBuyerCountry').value,
            contact_person: document.getElementById('editContactPerson').value,
            email: document.getElementById('editBuyerEmail').value,
            phone: document.getElementById('editBuyerPhone').value,
            payment_terms: document.getElementById('editPaymentTerms').value,
            aql_standard: parseFloat(document.getElementById('editBuyerAQL').value),
            status: document.getElementById('editBuyerStatus').value
        };

        const response = await API.request(`/buyers/${buyerId}`, {
            method: 'PUT',
            body: JSON.stringify(buyerData)
        });

        if (response.success) {
            showSuccess('Buyer updated successfully!');
            closeEditBuyerModal();
            loadBuyers();
        }

    } catch (error) {
        console.error('Error updating buyer:', error);
        showError('Failed to update buyer: ' + error.message);
    }
}

// Delete buyer
async function deleteBuyer(buyerId) {
    if (!confirm('Are you sure you want to delete this buyer? This action cannot be undone.')) {
        return;
    }

    try {
        const response = await API.request(`/buyers/${buyerId}`, {
            method: 'DELETE'
        });

        if (response.success) {
            showSuccess('Buyer deleted successfully!');
            loadBuyers();
        }

    } catch (error) {
        console.error('Error deleting buyer:', error);
        showError('Failed to delete buyer: ' + error.message);
    }
}

// Setup search and filters
function setupSearchAndFilters() {
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.placeholder = 'Search buyers...';
    searchInput.className = 'px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500';

    const filterContainer = document.querySelector('.bg-white .flex.items-center.justify-between');
    if (filterContainer) {
        filterContainer.appendChild(searchInput);

        searchInput.addEventListener('input', (e) => {
            filterBuyers(e.target.value);
        });
    }
}

// Filter buyers
function filterBuyers(searchTerm) {
    const rows = document.querySelectorAll('#buyersBody tr');
    const term = searchTerm.toLowerCase();

    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        if (text.includes(term)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// Helper functions
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

function getStatusBadgeClass(status) {
    const classes = {
        'PENDING': 'bg-amber-100 text-amber-800',
        'APPROVED': 'bg-blue-100 text-blue-800',
        'IN_PRODUCTION': 'bg-indigo-100 text-indigo-800',
        'COMPLETED': 'bg-emerald-100 text-emerald-800',
        'SHIPPED': 'bg-emerald-100 text-emerald-800'
    };
    return classes[status] || 'bg-slate-100 text-slate-800';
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
    
    .animate-slide-in {
        animation: slide-in 0.3s ease forwards;
    }
`;
document.head.appendChild(style);

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateDateTime();
    setInterval(updateDateTime, 60000);
    initBuyersPage();
});