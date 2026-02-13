// frontend/js/orders.js
let currentFilters = {};

// Initialize orders page
async function initOrdersPage() {
    try {
        // Load filter options
        await loadFilterOptions();

        // Load orders
        await loadOrders();

        // Check for PO parameter in URL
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

// Load filter options (buyers, etc.)
async function loadFilterOptions() {
    try {
        const buyers = await API.getBuyers();
        const buyerSelect = document.getElementById('buyerFilter');
        const buyerModalSelect = document.getElementById('buyerId');

        if (buyers.data && buyers.data.length > 0) {
            const options = '<option value="">All Buyers</option>' +
                buyers.data.map(b => `<option value="${b.id}">${b.buyer_name}</option>`).join('');

            buyerSelect.innerHTML = options;
            buyerModalSelect.innerHTML = '<option value="">Select Buyer</option>' +
                buyers.data.map(b => `<option value="${b.id}">${b.buyer_name}</option>`).join('');
        }

        // Set default dates in modal
        const today = new Date().toISOString().split('T')[0];
        const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

        document.getElementById('orderDate').value = today;
        document.getElementById('deliveryDate').value = nextMonth;

    } catch (error) {
        console.error('Error loading filter options:', error);
    }
}

// Load orders with filters
async function loadOrders() {
    try {
        const orders = await API.getOrders(currentFilters);
        const tbody = document.getElementById('ordersBody');
        const orderCount = document.getElementById('orderCount');

        if (!orders.data || orders.data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="10" style="text-align: center;">No orders found</td></tr>';
            orderCount.textContent = '0 orders';
            return;
        }

        orderCount.textContent = `${orders.data.length} orders`;

        tbody.innerHTML = orders.data.map(order => `
            <tr>
                <td><strong>${order.po_number}</strong></td>
                <td>${order.buyer_name}</td>
                <td>${order.style_code}</td>
                <td>${formatDate(order.order_date)}</td>
                <td>${formatDate(order.delivery_date)}</td>
                <td>${order.order_quantity}</td>
                <td>${order.produced_quantity || 0}</td>
                <td style="width: 150px;">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <div class="progress" style="flex: 1;">
                            <div class="progress-bar" style="width: ${order.completion_percent || 0}%;"></div>
                        </div>
                        <span style="font-size: 0.875rem;">${order.completion_percent || 0}%</span>
                    </div>
                </td>
                <td>
                    <span class="badge badge-${getStatusBadgeClass(order.status)}">
                        ${order.status || 'PENDING'}
                    </span>
                </td>
                <td>
                    <button class="btn btn-sm" onclick="viewOrderDetails('${order.po_number}')" style="padding: 0.25rem 0.5rem;" title="View Details">
                        👁️
                    </button>
                    <button class="btn btn-sm btn-primary" onclick="openUpdateStatusModal('${order.id}', '${order.status}')" style="padding: 0.25rem 0.5rem;" title="Update Status">
                        ✏️
                    </button>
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
        // Find order by PO number
        const orders = await API.getOrders();
        const order = orders.data.find(o => o.po_number === poNumber);

        if (order) {
            // Show order details in a modal or navigate to detail page
            showOrderDetailsModal(order);
        }
    } catch (error) {
        console.error('Error viewing order details:', error);
    }
}

// Show order details modal
function showOrderDetailsModal(order) {
    // Create modal if it doesn't exist
    let modal = document.getElementById('orderDetailsModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'orderDetailsModal';
        modal.className = 'modal';
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>Order Details - ${order.po_number}</h2>
                <span class="close" onclick="closeOrderDetailsModal()">&times;</span>
            </div>
            <div class="modal-body">
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem;">
                    <div>
                        <p style="color: #6b7280; font-size: 0.875rem;">Buyer</p>
                        <p style="font-weight: 600;">${order.buyer_name}</p>
                    </div>
                    <div>
                        <p style="color: #6b7280; font-size: 0.875rem;">Style</p>
                        <p style="font-weight: 600;">${order.style_code}</p>
                    </div>
                    <div>
                        <p style="color: #6b7280; font-size: 0.875rem;">Order Date</p>
                        <p>${formatDate(order.order_date)}</p>
                    </div>
                    <div>
                        <p style="color: #6b7280; font-size: 0.875rem;">Delivery Date</p>
                        <p>${formatDate(order.delivery_date)}</p>
                    </div>
                    <div>
                        <p style="color: #6b7280; font-size: 0.875rem;">Quantity</p>
                        <p>${order.order_quantity}</p>
                    </div>
                    <div>
                        <p style="color: #6b7280; font-size: 0.875rem;">Produced</p>
                        <p>${order.produced_quantity || 0}</p>
                    </div>
                    <div>
                        <p style="color: #6b7280; font-size: 0.875rem;">Status</p>
                        <p><span class="badge badge-${getStatusBadgeClass(order.status)}">${order.status}</span></p>
                    </div>
                    <div>
                        <p style="color: #6b7280; font-size: 0.875rem;">AQL Level</p>
                        <p>${order.aql_level || 1.5}%</p>
                    </div>
                </div>
                <div style="margin-top: 1.5rem;">
                    <p style="color: #6b7280; font-size: 0.875rem;">Progress</p>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <div class="progress" style="flex: 1;">
                            <div class="progress-bar" style="width: ${order.completion_percent || 0}%;"></div>
                        </div>
                        <span>${order.completion_percent || 0}%</span>
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn" onclick="closeOrderDetailsModal()">Close</button>
                <button class="btn btn-primary" onclick="openUpdateStatusModal('${order.id}', '${order.status}')">Update Status</button>
            </div>
        </div>
    `;

    modal.classList.add('active');
}

// Close order details modal
function closeOrderDetailsModal() {
    const modal = document.getElementById('orderDetailsModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// Open update status modal
function openUpdateStatusModal(orderId, currentStatus) {
    // Create modal if it doesn't exist
    let modal = document.getElementById('updateStatusModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'updateStatusModal';
        modal.className = 'modal';
        document.body.appendChild(modal);
    }

    const statuses = ['PENDING', 'APPROVED', 'IN_PRODUCTION', 'COMPLETED', 'SHIPPED'];

    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>Update Order Status</h2>
                <span class="close" onclick="closeUpdateStatusModal()">&times;</span>
            </div>
            <div class="modal-body">
                <form id="updateStatusForm">
                    <div class="form-group">
                        <label class="form-label">Current Status</label>
                        <input type="text" class="form-control" value="${currentStatus}" readonly>
                    </div>
                    <div class="form-group">
                        <label class="form-label">New Status *</label>
                        <select id="newStatus" class="form-control" required>
                            ${statuses.map(s => `<option value="${s}" ${s === currentStatus ? 'selected' : ''}>${s}</option>`).join('')}
                        </select>
                    </div>
                    <input type="hidden" id="updateOrderId" value="${orderId}">
                </form>
            </div>
            <div class="modal-footer">
                <button class="btn" onclick="closeUpdateStatusModal()">Cancel</button>
                <button class="btn btn-primary" onclick="updateOrderStatus()">Update Status</button>
            </div>
        </div>
    `;

    modal.classList.add('active');
}

// Close update status modal
function closeUpdateStatusModal() {
    const modal = document.getElementById('updateStatusModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// Update order status
async function updateOrderStatus() {
    try {
        const orderId = document.getElementById('updateOrderId').value;
        const newStatus = document.getElementById('newStatus').value;

        await API.updateOrderStatus(orderId, newStatus);

        alert('Order status updated successfully!');
        closeUpdateStatusModal();
        loadOrders(); // Reload orders table

    } catch (error) {
        console.error('Failed to update order status:', error);
        alert('Failed to update order status: ' + error.message);
    }
}

// Apply filters
function applyFilters() {
    currentFilters = {
        status: document.getElementById('statusFilter').value,
        buyer_id: document.getElementById('buyerFilter').value,
        from_date: document.getElementById('dateFilter').value
    };

    // Remove empty filters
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

// Modal functions
function openCreateOrderModal() {
    const modal = document.getElementById('createOrderModal');
    if (modal) {
        modal.classList.add('active');
    }
}

function closeCreateOrderModal() {
    const modal = document.getElementById('createOrderModal');
    if (modal) {
        modal.classList.remove('active');
        document.getElementById('createOrderForm').reset();

        // Reset dates to defaults
        const today = new Date().toISOString().split('T')[0];
        const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        document.getElementById('orderDate').value = today;
        document.getElementById('deliveryDate').value = nextMonth;
    }
}

// Create new order
async function createOrder() {
    try {
        // Get form values
        const poNumber = document.getElementById('poNumber').value;
        const buyerId = document.getElementById('buyerId').value;
        const styleId = document.getElementById('styleId').value;
        const orderDate = document.getElementById('orderDate').value;
        const deliveryDate = document.getElementById('deliveryDate').value;
        const orderQuantity = document.getElementById('orderQuantity').value;
        const aqlLevel = document.getElementById('aqlLevel').value;

        // Validate form
        if (!poNumber || !buyerId || !styleId || !orderDate || !deliveryDate || !orderQuantity) {
            alert('Please fill all required fields');
            return;
        }

        if (parseInt(orderQuantity) <= 0) {
            alert('Order quantity must be positive');
            return;
        }

        if (new Date(deliveryDate) <= new Date(orderDate)) {
            alert('Delivery date must be after order date');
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

        console.log('Creating order:', orderData);

        const response = await API.createOrder(orderData);

        if (response.success) {
            alert('Order created successfully!');
            closeCreateOrderModal();
            loadOrders(); // Reload orders table
        } else {
            alert('Failed to create order: ' + (response.message || 'Unknown error'));
        }

    } catch (error) {
        console.error('Failed to create order:', error);
        alert('Failed to create order: ' + error.message);
    }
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
        'PENDING': 'warning',
        'APPROVED': 'info',
        'IN_PRODUCTION': 'primary',
        'COMPLETED': 'success',
        'SHIPPED': 'success',
        'DELAYED': 'danger'
    };
    return classes[status] || 'secondary';
}

function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'alert alert-danger';
    errorDiv.textContent = message;
    errorDiv.style.marginBottom = '1rem';

    const container = document.querySelector('.container');
    container.insertBefore(errorDiv, container.firstChild);

    setTimeout(() => errorDiv.remove(), 5000);
}

// Update date/time
function updateDateTime() {
    const now = new Date();
    const dateTimeElem = document.getElementById('currentDateTime');
    if (dateTimeElem) {
        dateTimeElem.innerHTML = now.toLocaleDateString('en-IN', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateDateTime();
    setInterval(updateDateTime, 60000);
    initOrdersPage();

    // Add click handler for create order button if it exists
    const createBtn = document.querySelector('button[onclick="openCreateOrderModal()"]');
    if (createBtn) {
        createBtn.onclick = openCreateOrderModal;
    }
});