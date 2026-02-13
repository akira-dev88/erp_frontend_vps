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
    const buyers = await API.getBuyers();
    const buyerSelect = document.getElementById('buyerFilter');
    const buyerModalSelect = document.getElementById('buyerId');
    
    const options = '<option value="">All Buyers</option>' + 
        buyers.data.map(b => `<option value="${b.id}">${b.buyer_name}</option>`).join('');
    
    buyerSelect.innerHTML = options;
    buyerModalSelect.innerHTML = '<option value="">Select Buyer</option>' + 
        buyers.data.map(b => `<option value="${b.id}">${b.buyer_name}</option>`).join('');

    // Load styles for modal
    const styles = await API.getStyles();
    const styleSelect = document.getElementById('styleId');
    styleSelect.innerHTML = '<option value="">Select Style</option>' + 
        styles.data.map(s => `<option value="${s.id}">${s.style_name} (${s.style_code})</option>`).join('');
}

// Load orders with filters
async function loadOrders() {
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
                <button class="btn btn-sm" onclick="viewOrderDetails('${order.po_number}')" style="padding: 0.25rem 0.5rem;">
                    👁️
                </button>
                <button class="btn btn-sm btn-primary" onclick="updateOrderStatus('${order.id}')" style="padding: 0.25rem 0.5rem;">
                    ✏️
                </button>
            </td>
        </tr>
    `).join('');
}

// View order details
async function viewOrderDetails(poNumber) {
    // Find order by PO number
    const orders = await API.getOrders();
    const order = orders.data.find(o => o.po_number === poNumber);
    
    if (order) {
        // Navigate to order detail page with ID
        window.location.href = `order-detail.html?id=${order.id}`;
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
    // Set default dates
    const today = new Date().toISOString().split('T')[0];
    const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    document.getElementById('orderDate').value = today;
    document.getElementById('deliveryDate').value = nextMonth;
    
    document.getElementById('createOrderModal').classList.add('active');
}

function closeCreateOrderModal() {
    document.getElementById('createOrderModal').classList.remove('active');
    document.getElementById('createOrderForm').reset();
}

// Create new order
async function createOrder() {
    try {
        const orderData = {
            po_number: document.getElementById('poNumber').value,
            buyer_id: parseInt(document.getElementById('buyerId').value),
            style_id: parseInt(document.getElementById('styleId').value),
            order_date: document.getElementById('orderDate').value,
            delivery_date: document.getElementById('deliveryDate').value,
            order_quantity: parseInt(document.getElementById('orderQuantity').value),
            aql_level: parseFloat(document.getElementById('aqlLevel').value) || 1.5,
            status: 'PENDING'
        };

        // Validate form
        if (!orderData.po_number || !orderData.buyer_id || !orderData.style_id || !orderData.order_quantity) {
            alert('Please fill all required fields');
            return;
        }

        await API.createOrder(orderData);
        
        alert('Order created successfully!');
        closeCreateOrderModal();
        loadOrders(); // Reload orders table
        
    } catch (error) {
        console.error('Failed to create order:', error);
        alert('Failed to create order: ' + error.message);
    }
}

// Update order status
async function updateOrderStatus(orderId) {
    const newStatus = prompt('Enter new status (PENDING, APPROVED, IN_PRODUCTION, COMPLETED, SHIPPED):');
    if (newStatus) {
        try {
            await API.updateOrderStatus(orderId, newStatus);
            loadOrders(); // Reload orders table
        } catch (error) {
            alert('Failed to update order status: ' + error.message);
        }
    }
}

// Helper functions
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN');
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
    document.querySelector('.container').prepend(errorDiv);
    
    setTimeout(() => errorDiv.remove(), 5000);
}

// Update date/time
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

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    updateDateTime();
    setInterval(updateDateTime, 60000);
    initOrdersPage();
});