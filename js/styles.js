// frontend/js/styles.js

// Initialize styles page
async function initStylesPage() {
    try {
        await loadStyles();
    } catch (error) {
        console.error('Failed to initialize styles page:', error);
        showError('Failed to load styles data');
    }
}

// Load all styles
async function loadStyles() {
    try {
        const response = await API.getStyles();
        const styles = response.data || [];
        const tbody = document.getElementById('stylesBody');
        const countSpan = document.getElementById('styleCount');
        
        countSpan.textContent = `${styles.length} styles`;
        
        if (styles.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" style="text-align: center;">No styles found</td></tr>';
            return;
        }
        
        tbody.innerHTML = styles.map(style => `
            <tr>
                <td><strong>${style.style_code}</strong></td>
                <td>${style.style_name}</td>
                <td>${style.category || '-'}</td>
                <td>${style.fabric_type || '-'}</td>
                <td>${style.sam_standard || '-'} min</td>
                <td>
                    <span class="badge badge-${style.status === 'ACTIVE' ? 'success' : 'secondary'}">
                        ${style.status || 'ACTIVE'}
                    </span>
                </td>
                <td>${formatDate(style.created_at)}</td>
                <td>
                    <button class="btn btn-sm" onclick="viewStyleDetails(${style.id})" style="padding: 0.25rem 0.5rem;" title="View Details">
                        👁️
                    </button>
                    <button class="btn btn-sm btn-primary" onclick="openEditStyleModal(${style.id})" style="padding: 0.25rem 0.5rem;" title="Edit">
                        ✏️
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteStyle(${style.id})" style="padding: 0.25rem 0.5rem;" title="Delete">
                        🗑️
                    </button>
                </td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('Error loading styles:', error);
        showError('Failed to load styles');
    }
}

// View style details
async function viewStyleDetails(styleId) {
    try {
        const response = await API.request(`/styles/${styleId}`);
        const style = response.data;
        
        // Get orders for this style
        const ordersResponse = await API.request(`/styles/${styleId}/orders`);
        const orders = ordersResponse.data || [];
        
        // Get production stats
        const statsResponse = await API.request(`/styles/${styleId}/production`);
        const stats = statsResponse.data || {};
        
        let modal = document.getElementById('styleDetailsModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'styleDetailsModal';
            modal.className = 'modal';
            document.body.appendChild(modal);
        }
        
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 800px;">
                <div class="modal-header">
                    <h2>Style Details - ${style.style_name}</h2>
                    <span class="close" onclick="closeStyleDetailsModal()">&times;</span>
                </div>
                <div class="modal-body">
                    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-bottom: 2rem;">
                        <div>
                            <p style="color: #6b7280; font-size: 0.875rem;">Style Code</p>
                            <p style="font-weight: 600;">${style.style_code}</p>
                        </div>
                        <div>
                            <p style="color: #6b7280; font-size: 0.875rem;">Category</p>
                            <p>${style.category || '-'}</p>
                        </div>
                        <div>
                            <p style="color: #6b7280; font-size: 0.875rem;">Fabric Type</p>
                            <p>${style.fabric_type || '-'}</p>
                        </div>
                        <div>
                            <p style="color: #6b7280; font-size: 0.875rem;">SAM Standard</p>
                            <p>${style.sam_standard || '-'} min</p>
                        </div>
                        <div>
                            <p style="color: #6b7280; font-size: 0.875rem;">Status</p>
                            <p><span class="badge badge-${style.status === 'ACTIVE' ? 'success' : 'secondary'}">${style.status}</span></p>
                        </div>
                        <div>
                            <p style="color: #6b7280; font-size: 0.875rem;">Created</p>
                            <p>${formatDate(style.created_at)}</p>
                        </div>
                    </div>
                    
                    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-bottom: 2rem;">
                        <div class="stat-card" style="padding: 1rem;">
                            <div class="stat-info">
                                <h3>Total Ordered</h3>
                                <div class="stat-number">${stats.total_ordered || 0}</div>
                            </div>
                        </div>
                        <div class="stat-card" style="padding: 1rem;">
                            <div class="stat-info">
                                <h3>Total Produced</h3>
                                <div class="stat-number">${stats.total_produced || 0}</div>
                            </div>
                        </div>
                        <div class="stat-card" style="padding: 1rem;">
                            <div class="stat-info">
                                <h3>Total Shipped</h3>
                                <div class="stat-number">${stats.total_shipped || 0}</div>
                            </div>
                        </div>
                    </div>
                    
                    <h3 style="margin-bottom: 1rem;">Orders (${orders.length})</h3>
                    <div class="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>PO Number</th>
                                    <th>Buyer</th>
                                    <th>Order Date</th>
                                    <th>Quantity</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${orders.length > 0 ? orders.map(order => `
                                    <tr>
                                        <td>${order.po_number}</td>
                                        <td>${order.buyer_name}</td>
                                        <td>${formatDate(order.order_date)}</td>
                                        <td>${order.order_quantity}</td>
                                        <td><span class="badge badge-${getStatusBadgeClass(order.status)}">${order.status}</span></td>
                                    </tr>
                                `).join('') : '<tr><td colspan="5" style="text-align: center;">No orders found</td></tr>'}
                            </tbody>
                        </table>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn" onclick="closeStyleDetailsModal()">Close</button>
                    <button class="btn btn-primary" onclick="openEditStyleModal(${style.id})">Edit Style</button>
                </div>
            </div>
        `;
        
        modal.classList.add('active');
        
    } catch (error) {
        console.error('Error viewing style details:', error);
        showError('Failed to load style details');
    }
}

// Close style details modal
function closeStyleDetailsModal() {
    const modal = document.getElementById('styleDetailsModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// Open create style modal
function openCreateStyleModal() {
    document.getElementById('createStyleModal').classList.add('active');
}

// Close create style modal
function closeCreateStyleModal() {
    document.getElementById('createStyleModal').classList.remove('active');
    document.getElementById('createStyleForm').reset();
}

// Create style
async function createStyle() {
    try {
        const styleData = {
            style_code: document.getElementById('styleCode').value,
            style_name: document.getElementById('styleName').value,
            category: document.getElementById('styleCategory').value,
            fabric_type: document.getElementById('styleFabric').value,
            sam_standard: parseFloat(document.getElementById('styleSAM').value) || null,
            status: 'ACTIVE'
        };
        
        if (!styleData.style_code || !styleData.style_name) {
            alert('Style code and name are required');
            return;
        }
        
        const response = await API.request('/styles', {
            method: 'POST',
            body: JSON.stringify(styleData)
        });
        
        if (response.success) {
            alert('Style created successfully!');
            closeCreateStyleModal();
            loadStyles();
        }
        
    } catch (error) {
        console.error('Error creating style:', error);
        showError('Failed to create style: ' + error.message);
    }
}

// Open edit style modal
async function openEditStyleModal(styleId) {
    try {
        const response = await API.request(`/styles/${styleId}`);
        const style = response.data;
        
        document.getElementById('editStyleId').value = style.id;
        document.getElementById('editStyleCode').value = style.style_code;
        document.getElementById('editStyleName').value = style.style_name;
        document.getElementById('editStyleCategory').value = style.category || 'T-Shirt';
        document.getElementById('editStyleFabric').value = style.fabric_type || '';
        document.getElementById('editStyleSAM').value = style.sam_standard || '';
        document.getElementById('editStyleStatus').value = style.status || 'ACTIVE';
        
        document.getElementById('editStyleModal').classList.add('active');
        
    } catch (error) {
        console.error('Error loading style for edit:', error);
        showError('Failed to load style details');
    }
}

// Close edit style modal
function closeEditStyleModal() {
    document.getElementById('editStyleModal').classList.remove('active');
}

// Update style
async function updateStyle() {
    try {
        const styleId = document.getElementById('editStyleId').value;
        const styleData = {
            style_code: document.getElementById('editStyleCode').value,
            style_name: document.getElementById('editStyleName').value,
            category: document.getElementById('editStyleCategory').value,
            fabric_type: document.getElementById('editStyleFabric').value,
            sam_standard: parseFloat(document.getElementById('editStyleSAM').value) || null,
            status: document.getElementById('editStyleStatus').value
        };
        
        const response = await API.request(`/styles/${styleId}`, {
            method: 'PUT',
            body: JSON.stringify(styleData)
        });
        
        if (response.success) {
            alert('Style updated successfully!');
            closeEditStyleModal();
            loadStyles();
        }
        
    } catch (error) {
        console.error('Error updating style:', error);
        showError('Failed to update style: ' + error.message);
    }
}

// Delete style
async function deleteStyle(styleId) {
    if (!confirm('Are you sure you want to delete this style? This action cannot be undone.')) {
        return;
    }
    
    try {
        const response = await API.request(`/styles/${styleId}`, {
            method: 'DELETE'
        });
        
        if (response.success) {
            alert('Style deleted successfully!');
            loadStyles();
        }
        
    } catch (error) {
        console.error('Error deleting style:', error);
        showError('Failed to delete style: ' + error.message);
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
        'SHIPPED': 'success'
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
    initStylesPage();
});