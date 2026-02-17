// frontend/js/orders.js
let currentFilters = {};

// Initialize orders page
async function initOrdersPage() {
    try {
        await loadFilterOptions();
        await loadOrders();
        setupSearchAndFilters();

        const urlParams = new URLSearchParams(window.location.search);
        const poNumber = urlParams.get('po');
        if (poNumber) {
            showOrderDetails(poNumber);
        }
    } catch (error) {
        console.error('Failed to initialize orders page:', error);
        showError('Failed to load orders data');
    }
}

// Load filter options (buyers, styles)
async function loadFilterOptions() {
    try {
        const [buyers, styles] = await Promise.all([
            API.getBuyers(),
            API.getStyles()
        ]);

        // Buyer filter
        const buyerSelect = document.getElementById('buyerFilter');
        const buyerModalSelect = document.getElementById('buyerId');

        if (buyers.data && buyers.data.length > 0) {
            const options = '<option value="">All Buyers</option>' +
                buyers.data.map(b => `<option value="${b.id}">${b.buyer_name}</option>`).join('');

            buyerSelect.innerHTML = options;
            buyerModalSelect.innerHTML = '<option value="">Select Buyer</option>' +
                buyers.data.map(b => `<option value="${b.id}">${b.buyer_name}</option>`).join('');
        }

        // Style modal select
        const styleSelect = document.getElementById('styleId');
        if (styles.data && styles.data.length > 0) {
            styleSelect.innerHTML = '<option value="">Select Style</option>' +
                styles.data.filter(s => s.status === 'ACTIVE').map(s => 
                    `<option value="${s.id}">${s.style_code} - ${s.style_name}</option>`
                ).join('');
        }

        // Set default dates in modal
        const today = new Date().toISOString().split('T')[0];
        const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

        document.getElementById('orderDate').value = today;
        document.getElementById('deliveryDate').value = nextMonth;

    } catch (error) {
        console.error('Error loading filter options:', error);
        showError('Failed to load filter options');
    }
}

// Load orders with filters
async function loadOrders() {
    try {
        const orders = await API.getOrders(currentFilters);
        const tbody = document.getElementById('ordersBody');
        const orderCount = document.getElementById('orderCount');

        if (!orders.data || orders.data.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="10" class="px-6 py-12 text-center">
                        <div class="flex flex-col items-center justify-center">
                            <svg class="h-12 w-12 text-slate-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                            <p class="text-sm text-slate-500">No orders found</p>
                            <button onclick="openCreateOrderModal()" class="mt-3 text-sm text-indigo-600 hover:text-indigo-700 font-medium">
                                Create your first order
                            </button>
                        </div>
                    </td>
                </tr>
            `;
            orderCount.textContent = '0 orders';
            return;
        }

        orderCount.textContent = `${orders.data.length} ${orders.data.length === 1 ? 'order' : 'orders'}`;

        tbody.innerHTML = orders.data.map(order => `
            <tr class="hover:bg-slate-50 transition-colors group">
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${order.po_number}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${order.buyer_name}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${order.style_code}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${formatDate(order.order_date)}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm ${isDeliveryNear(order.delivery_date) ? 'text-amber-600 font-medium' : 'text-slate-600'}">
                        ${formatDate(order.delivery_date)}
                        ${isDeliveryNear(order.delivery_date) ? ' ⚠️' : ''}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${order.order_quantity.toLocaleString()}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${(order.produced_quantity || 0).toLocaleString()}</span>
                </td>
                <td class="px-6 py-4">
                    <div class="flex items-center space-x-2">
                        <div class="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div class="h-full bg-indigo-600 rounded-full progress-bar" style="width: ${order.completion_percent || 0}%;"></div>
                        </div>
                        <span class="text-xs font-medium text-slate-600">${order.completion_percent || 0}%</span>
                    </div>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClass(order.status)}">
                        ${order.status || 'PENDING'}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <div class="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onclick="viewOrderDetails('${order.po_number}')" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="View Details">
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                        </button>
                        <button onclick="openUpdateStatusModal('${order.id}', '${order.status}')" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="Update Status">
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

    } catch (error) {
        console.error('Error loading orders:', error);
        showError('Failed to load orders');
    }
}

// View order details
async function viewOrderDetails(poNumber) {
    try {
        const orders = await API.getOrders();
        const order = orders.data.find(o => o.po_number === poNumber);

        if (order) {
            showOrderDetailsModal(order);
        }
    } catch (error) {
        console.error('Error viewing order details:', error);
        showError('Failed to load order details');
    }
}

// Show order details modal
function showOrderDetailsModal(order) {
    const modal = document.getElementById('orderDetailsModal');
    const modalContent = document.getElementById('orderDetailsModalContent');

    modalContent.innerHTML = `
        <div class="flex items-center justify-between px-6 py-4 border-b border-slate-200">
            <h2 class="text-xl font-semibold text-slate-900">Order Details</h2>
            <button onclick="closeOrderDetailsModal()" class="text-slate-400 hover:text-slate-500 transition-colors">
                <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
        
        <div class="px-6 py-4">
            <div class="flex items-center space-x-4 mb-6">
                <div class="h-16 w-16 bg-indigo-100 rounded-xl flex items-center justify-center">
                    <svg class="h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                </div>
                <div>
                    <h3 class="text-lg font-semibold text-slate-900">${order.po_number}</h3>
                    <p class="text-sm text-slate-500">${order.buyer_name} - ${order.style_code}</p>
                </div>
            </div>
            
            <div class="grid grid-cols-2 gap-4 mb-6">
                <div class="bg-slate-50 p-3 rounded-lg">
                    <p class="text-xs text-slate-500 mb-1">Order Date</p>
                    <p class="text-sm font-medium text-slate-900">${formatDate(order.order_date)}</p>
                </div>
                <div class="bg-slate-50 p-3 rounded-lg">
                    <p class="text-xs text-slate-500 mb-1">Delivery Date</p>
                    <p class="text-sm font-medium text-slate-900">${formatDate(order.delivery_date)}</p>
                </div>
                <div class="bg-slate-50 p-3 rounded-lg">
                    <p class="text-xs text-slate-500 mb-1">Order Quantity</p>
                    <p class="text-sm font-medium text-slate-900">${order.order_quantity.toLocaleString()}</p>
                </div>
                <div class="bg-slate-50 p-3 rounded-lg">
                    <p class="text-xs text-slate-500 mb-1">Produced</p>
                    <p class="text-sm font-medium text-slate-900">${(order.produced_quantity || 0).toLocaleString()}</p>
                </div>
                <div class="bg-slate-50 p-3 rounded-lg">
                    <p class="text-xs text-slate-500 mb-1">AQL Level</p>
                    <p class="text-sm font-medium text-slate-900">${order.aql_level || 1.5}%</p>
                </div>
                <div class="bg-slate-50 p-3 rounded-lg">
                    <p class="text-xs text-slate-500 mb-1">Status</p>
                    <p class="text-sm font-medium">
                        <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClass(order.status)}">
                            ${order.status}
                        </span>
                    </p>
                </div>
            </div>
            
            <div class="bg-slate-50 p-4 rounded-lg">
                <p class="text-xs text-slate-500 mb-2">Production Progress</p>
                <div class="flex items-center space-x-2">
                    <div class="flex-1 h-3 bg-slate-200 rounded-full overflow-hidden">
                        <div class="h-full bg-indigo-600 rounded-full progress-bar" style="width: ${order.completion_percent || 0}%;"></div>
                    </div>
                    <span class="text-sm font-medium text-slate-900">${order.completion_percent || 0}%</span>
                </div>
            </div>
        </div>
        
        <div class="flex items-center justify-end space-x-3 px-6 py-4 border-t border-slate-200 bg-slate-50 rounded-b-xl">
            <button onclick="closeOrderDetailsModal()" class="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-800 transition-colors">Close</button>
            <button onclick="openUpdateStatusModal('${order.id}', '${order.status}')" class="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors">Update Status</button>
        </div>
    `;

    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close order details modal
function closeOrderDetailsModal() {
    const modal = document.getElementById('orderDetailsModal');
    const modalContent = document.getElementById('orderDetailsModalContent');

    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');

    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

// Open update status modal
function openUpdateStatusModal(orderId, currentStatus) {
    const modal = document.getElementById('updateStatusModal');
    const modalContent = document.getElementById('updateStatusModalContent');

    const statuses = ['PENDING', 'APPROVED', 'IN_PRODUCTION', 'COMPLETED', 'SHIPPED'];

    modalContent.innerHTML = `
        <div class="flex items-center justify-between px-6 py-4 border-b border-slate-200">
            <h2 class="text-xl font-semibold text-slate-900">Update Order Status</h2>
            <button onclick="closeUpdateStatusModal()" class="text-slate-400 hover:text-slate-500 transition-colors">
                <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
        
        <div class="px-6 py-4">
            <form id="updateStatusForm" onsubmit="event.preventDefault();" class="space-y-4">
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">Current Status</label>
                    <input type="text" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-600" value="${currentStatus}" readonly>
                </div>
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">New Status *</label>
                    <select id="newStatus" class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" required>
                        ${statuses.map(s => `<option value="${s}" ${s === currentStatus ? 'selected' : ''}>${s}</option>`).join('')}
                    </select>
                </div>
                <input type="hidden" id="updateOrderId" value="${orderId}">
            </form>
        </div>
        
        <div class="flex items-center justify-end space-x-3 px-6 py-4 border-t border-slate-200 bg-slate-50 rounded-b-xl">
            <button onclick="closeUpdateStatusModal()" class="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-800 transition-colors">Cancel</button>
            <button onclick="updateOrderStatus()" class="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors">Update Status</button>
        </div>
    `;

    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close update status modal
function closeUpdateStatusModal() {
    const modal = document.getElementById('updateStatusModal');
    const modalContent = document.getElementById('updateStatusModalContent');

    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');

    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

// Update order status
async function updateOrderStatus() {
    try {
        const orderId = document.getElementById('updateOrderId').value;
        const newStatus = document.getElementById('newStatus').value;

        await API.updateOrderStatus(orderId, newStatus);

        showSuccess('Order status updated successfully!');
        closeUpdateStatusModal();
        loadOrders();

    } catch (error) {
        console.error('Failed to update order status:', error);
        showError('Failed to update order status: ' + error.message);
    }
}

// Open create order modal
function openCreateOrderModal() {
    const modal = document.getElementById('createOrderModal');
    const modalContent = document.getElementById('createOrderModalContent');

    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close create order modal
function closeCreateOrderModal() {
    const modal = document.getElementById('createOrderModal');
    const modalContent = document.getElementById('createOrderModalContent');

    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');

    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('createOrderForm').reset();

        const today = new Date().toISOString().split('T')[0];
        const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        document.getElementById('orderDate').value = today;
        document.getElementById('deliveryDate').value = nextMonth;
    }, 300);
}

// Create new order
async function createOrder() {
    try {
        const poNumber = document.getElementById('poNumber').value;
        const buyerId = document.getElementById('buyerId').value;
        const styleId = document.getElementById('styleId').value;
        const orderDate = document.getElementById('orderDate').value;
        const deliveryDate = document.getElementById('deliveryDate').value;
        const orderQuantity = document.getElementById('orderQuantity').value;
        const aqlLevel = document.getElementById('aqlLevel').value;

        if (!poNumber || !buyerId || !styleId || !orderDate || !deliveryDate || !orderQuantity) {
            showError('Please fill all required fields');
            return;
        }

        if (parseInt(orderQuantity) <= 0) {
            showError('Order quantity must be positive');
            return;
        }

        if (new Date(deliveryDate) <= new Date(orderDate)) {
            showError('Delivery date must be after order date');
            return;
        }

        const orderData = {
            po_number: poNumber,
            buyer_id: parseInt(buyerId),
            style_id: parseInt(styleId),
            order_date: orderDate,
            delivery_date: deliveryDate,
            order_quantity: parseInt(orderQuantity),
            aql_level: parseFloat(aqlLevel) || 1.5,
            status: 'PENDING'
        };

        const response = await API.createOrder(orderData);

        if (response.success) {
            showSuccess('Order created successfully!');
            closeCreateOrderModal();
            loadOrders();
        } else {
            showError('Failed to create order: ' + (response.message || 'Unknown error'));
        }

    } catch (error) {
        console.error('Failed to create order:', error);
        showError('Failed to create order: ' + error.message);
    }
}

// Apply filters
function applyFilters() {
    currentFilters = {
        status: document.getElementById('statusFilter').value,
        buyer_id: document.getElementById('buyerFilter').value,
        from_date: document.getElementById('dateFilter').value
    };

    Object.keys(currentFilters).forEach(key => {
        if (!currentFilters[key]) {
            delete currentFilters[key];
        }
    });

    loadOrders();
}

// Clear filters
function clearFilters() {
    document.getElementById('statusFilter').value = '';
    document.getElementById('buyerFilter').value = '';
    document.getElementById('dateFilter').value = '';
    currentFilters = {};
    loadOrders();
}

// Setup search and filters
function setupSearchAndFilters() {
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.placeholder = 'Search orders...';
    searchInput.className = 'px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500';

    const filterContainer = document.querySelector('.bg-white .flex.items-center.justify-between');
    if (filterContainer) {
        filterContainer.appendChild(searchInput);

        searchInput.addEventListener('input', (e) => {
            filterOrders(e.target.value);
        });
    }
}

// Filter orders
function filterOrders(searchTerm) {
    const rows = document.querySelectorAll('#ordersBody tr');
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
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

function isDeliveryNear(deliveryDate) {
    if (!deliveryDate) return false;
    const today = new Date();
    const delivery = new Date(deliveryDate);
    const diffTime = delivery - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 7 && diffDays >= 0;
}

function getStatusBadgeClass(status) {
    const classes = {
        'PENDING': 'bg-amber-100 text-amber-800',
        'APPROVED': 'bg-blue-100 text-blue-800',
        'IN_PRODUCTION': 'bg-indigo-100 text-indigo-800',
        'COMPLETED': 'bg-emerald-100 text-emerald-800',
        'SHIPPED': 'bg-emerald-100 text-emerald-800',
        'DELAYED': 'bg-red-100 text-red-800'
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

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateDateTime();
    setInterval(updateDateTime, 60000);
    initOrdersPage();
});