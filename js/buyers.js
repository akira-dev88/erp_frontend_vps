// frontend/js/buyers.js

// Initialize buyers page
async function initBuyersPage() {
    try {
        await loadBuyers();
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
        
        countSpan.textContent = `${buyers.length} buyers`;
        
        if (buyers.length === 0) {
            tbody.innerHTML = '<tr><td colspan="10" style="text-align: center;">No buyers found</td></tr>';
            return;
        }
        
        tbody.innerHTML = buyers.map(buyer => `
            <tr>
                <td><strong>${buyer.buyer_code}</strong></td>
                <td>${buyer.buyer_name}</td>
                <td>${buyer.country || '-'}</td>
                <td>${buyer.contact_person || '-'}</td>
                <td>${buyer.email || '-'}</td>
                <td>${buyer.phone || '-'}</td>
                <td>${buyer.aql_standard || 1.5}%</td>
                <td>${buyer.payment_terms || 'LC'}</td>
                <td>
                    <span class="badge badge-${buyer.status === 'ACTIVE' ? 'success' : 'secondary'}">
                        ${buyer.status || 'ACTIVE'}
                    </span>
                </td>
                <td>
                    <button class="btn btn-sm" onclick="viewBuyerDetails(${buyer.id})" style="padding: 0.25rem 0.5rem;" title="View Details">
                        👁️
                    </button>
                    <button class="btn btn-sm btn-primary" onclick="openEditBuyerModal(${buyer.id})" style="padding: 0.25rem 0.5rem;" title="Edit">
                        ✏️
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteBuyer(${buyer.id})" style="padding: 0.25rem 0.5rem;" title="Delete">
                        🗑️
                    </button>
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
        
        // Get buyer orders
        const ordersResponse = await API.request(`/buyers/${buyerId}/orders`);
        const orders = ordersResponse.data || [];
        
        // Create modal
        let modal = document.getElementById('buyerDetailsModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'buyerDetailsModal';
            modal.className = 'modal';
            document.body.appendChild(modal);
        }
        
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 800px;">
                <div class="modal-header">
                    <h2>Buyer Details - ${buyer.buyer_name}</h2>
                    <span class="close" onclick="closeBuyerDetailsModal()">&times;</span>
                </div>
                <div class="modal-body">
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; margin-bottom: 2rem;">
                        <div>
                            <p style="color: #6b7280; font-size: 0.875rem;">Buyer Code</p>
                            <p style="font-weight: 600;">${buyer.buyer_code}</p>
                        </div>
                        <div>
                            <p style="color: #6b7280; font-size: 0.875rem;">Country</p>
                            <p>${buyer.country || '-'}</p>
                        </div>
                        <div>
                            <p style="color: #6b7280; font-size: 0.875rem;">Contact Person</p>
                            <p>${buyer.contact_person || '-'}</p>
                        </div>
                        <div>
                            <p style="color: #6b7280; font-size: 0.875rem;">Email</p>
                            <p>${buyer.email || '-'}</p>
                        </div>
                        <div>
                            <p style="color: #6b7280; font-size: 0.875rem;">Phone</p>
                            <p>${buyer.phone || '-'}</p>
                        </div>
                        <div>
                            <p style="color: #6b7280; font-size: 0.875rem;">Payment Terms</p>
                            <p>${buyer.payment_terms || 'LC'}</p>
                        </div>
                        <div>
                            <p style="color: #6b7280; font-size: 0.875rem;">AQL Standard</p>
                            <p>${buyer.aql_standard || 1.5}%</p>
                        </div>
                        <div>
                            <p style="color: #6b7280; font-size: 0.875rem;">Status</p>
                            <p><span class="badge badge-${buyer.status === 'ACTIVE' ? 'success' : 'secondary'}">${buyer.status}</span></p>
                        </div>
                    </div>
                    
                    <h3 style="margin-bottom: 1rem;">Orders (${orders.length})</h3>
                    <div class="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>PO Number</th>
                                    <th>Style</th>
                                    <th>Order Date</th>
                                    <th>Quantity</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${orders.length > 0 ? orders.map(order => `
                                    <tr>
                                        <td>${order.po_number}</td>
                                        <td>${order.style_code}</td>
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
                    <button class="btn" onclick="closeBuyerDetailsModal()">Close</button>
                    <button class="btn btn-primary" onclick="openEditBuyerModal(${buyer.id})">Edit Buyer</button>
                </div>
            </div>
        `;
        
        modal.classList.add('active');
        
    } catch (error) {
        console.error('Error viewing buyer details:', error);
        showError('Failed to load buyer details');
    }
}

// Close buyer details modal
function closeBuyerDetailsModal() {
    const modal = document.getElementById('buyerDetailsModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// Open create buyer modal
function openCreateBuyerModal() {
    document.getElementById('createBuyerModal').classList.add('active');
}

// Close create buyer modal
function closeCreateBuyerModal() {
    document.getElementById('createBuyerModal').classList.remove('active');
    document.getElementById('createBuyerForm').reset();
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
        
        // Validate
        if (!buyerData.buyer_code || !buyerData.buyer_name) {
            alert('Buyer code and name are required');
            return;
        }
        
        const response = await API.request('/buyers', {
            method: 'POST',
            body: JSON.stringify(buyerData)
        });
        
        if (response.success) {
            alert('Buyer created successfully!');
            closeCreateBuyerModal();
            loadBuyers();
        }
        
    } catch (error) {
        console.error('Error creating buyer:', error);
        showError('Failed to create buyer: ' + error.message);
    }
}

// Open edit buyer modal
async function openEditBuyerModal(buyerId) {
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
        
        document.getElementById('editBuyerModal').classList.add('active');
        
    } catch (error) {
        console.error('Error loading buyer for edit:', error);
        showError('Failed to load buyer details');
    }
}

// Close edit buyer modal
function closeEditBuyerModal() {
    document.getElementById('editBuyerModal').classList.remove('active');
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
            alert('Buyer updated successfully!');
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
            alert('Buyer deleted successfully!');
            loadBuyers();
        }
        
    } catch (error) {
        console.error('Error deleting buyer:', error);
        showError('Failed to delete buyer: ' + error.message);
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
    initBuyersPage();
});