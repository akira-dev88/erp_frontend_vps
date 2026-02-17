// frontend/js/styles.js

// Initialize styles page
async function initStylesPage() {
    try {
        await loadStyles();
        setupSearchAndFilters();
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
        
        countSpan.textContent = `${styles.length} ${styles.length === 1 ? 'style' : 'styles'}`;
        
        if (styles.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="8" class="px-6 py-12 text-center">
                        <div class="flex flex-col items-center justify-center">
                            <svg class="h-12 w-12 text-slate-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                            </svg>
                            <p class="text-sm text-slate-500">No styles found</p>
                            <button onclick="openCreateStyleModal()" class="mt-3 text-sm text-indigo-600 hover:text-indigo-700 font-medium">
                                Add your first style
                            </button>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }
        
        tbody.innerHTML = styles.map(style => `
            <tr class="hover:bg-slate-50 transition-colors group">
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${style.style_code}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${style.style_name}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${style.category || '-'}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${style.fabric_type || '-'}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${style.sam_standard || '-'} min</span>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${style.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'}">
                        ${style.status || 'ACTIVE'}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${formatDate(style.created_at)}</span>
                </td>
                <td class="px-6 py-4">
                    <div class="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onclick="viewStyleDetails(${style.id})" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="View Details">
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                        </button>
                        <button onclick="openEditStyleModal(${style.id})" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="Edit">
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                        </button>
                        <button onclick="deleteStyle(${style.id})" class="p-1 text-slate-400 hover:text-red-600 transition-colors" title="Delete">
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                    </div>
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
        
        const ordersResponse = await API.request(`/styles/${styleId}/orders`);
        const orders = ordersResponse.data || [];
        
        const statsResponse = await API.request(`/styles/${styleId}/production`);
        const stats = statsResponse.data || {};
        
        const modal = document.getElementById('styleDetailsModal');
        const modalContent = document.getElementById('styleDetailsModalContent');
        
        modalContent.innerHTML = `
            <div class="flex items-center justify-between px-6 py-4 border-b border-slate-200">
                <h2 class="text-xl font-semibold text-slate-900">Style Details</h2>
                <button onclick="closeStyleDetailsModal()" class="text-slate-400 hover:text-slate-500 transition-colors">
                    <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
            
            <div class="px-6 py-4">
                <div class="flex items-center space-x-4 mb-6">
                    <div class="h-16 w-16 bg-indigo-100 rounded-xl flex items-center justify-center">
                        <svg class="h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                        </svg>
                    </div>
                    <div>
                        <h3 class="text-lg font-semibold text-slate-900">${style.style_name}</h3>
                        <p class="text-sm text-slate-500">${style.style_code}</p>
                    </div>
                </div>
                
                <div class="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                    <div class="bg-slate-50 p-3 rounded-lg">
                        <p class="text-xs text-slate-500 mb-1">Category</p>
                        <p class="text-sm font-medium text-slate-900">${style.category || '-'}</p>
                    </div>
                    <div class="bg-slate-50 p-3 rounded-lg">
                        <p class="text-xs text-slate-500 mb-1">Fabric Type</p>
                        <p class="text-sm font-medium text-slate-900">${style.fabric_type || '-'}</p>
                    </div>
                    <div class="bg-slate-50 p-3 rounded-lg">
                        <p class="text-xs text-slate-500 mb-1">SAM Standard</p>
                        <p class="text-sm font-medium text-slate-900">${style.sam_standard || '-'} min</p>
                    </div>
                    <div class="bg-slate-50 p-3 rounded-lg">
                        <p class="text-xs text-slate-500 mb-1">Status</p>
                        <p class="text-sm font-medium">
                            <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${style.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'}">
                                ${style.status}
                            </span>
                        </p>
                    </div>
                    <div class="bg-slate-50 p-3 rounded-lg">
                        <p class="text-xs text-slate-500 mb-1">Created</p>
                        <p class="text-sm font-medium text-slate-900">${formatDate(style.created_at)}</p>
                    </div>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div class="bg-gradient-to-br from-indigo-50 to-indigo-100 p-4 rounded-xl">
                        <p class="text-xs text-indigo-600 mb-1">Total Ordered</p>
                        <p class="text-2xl font-bold text-indigo-900">${stats.total_ordered || 0}</p>
                    </div>
                    <div class="bg-gradient-to-br from-emerald-50 to-emerald-100 p-4 rounded-xl">
                        <p class="text-xs text-emerald-600 mb-1">Total Produced</p>
                        <p class="text-2xl font-bold text-emerald-900">${stats.total_produced || 0}</p>
                    </div>
                    <div class="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl">
                        <p class="text-xs text-blue-600 mb-1">Total Shipped</p>
                        <p class="text-2xl font-bold text-blue-900">${stats.total_shipped || 0}</p>
                    </div>
                </div>
                
                <h3 class="text-lg font-semibold text-slate-900 mb-3">Recent Orders (${orders.length})</h3>
                <div class="overflow-x-auto">
                    <table class="w-full">
                        <thead class="bg-slate-50">
                            <tr>
                                <th class="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">PO Number</th>
                                <th class="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">Buyer</th>
                                <th class="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">Order Date</th>
                                <th class="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">Quantity</th>
                                <th class="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100">
                            ${orders.length > 0 ? orders.slice(0, 5).map(order => `
                                <tr>
                                    <td class="px-4 py-2 text-sm font-medium text-slate-900">${order.po_number}</td>
                                    <td class="px-4 py-2 text-sm text-slate-600">${order.buyer_name}</td>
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
            
            <div class="flex items-center justify-end space-x-3 px-6 py-4 border-t border-slate-200 bg-slate-50 rounded-b-xl">
                <button onclick="closeStyleDetailsModal()" class="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-800 transition-colors">Close</button>
                <button onclick="openEditStyleModal(${style.id})" class="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors">Edit Style</button>
            </div>
        `;
        
        modal.classList.remove('hidden');
        setTimeout(() => {
            modalContent.classList.remove('opacity-0', 'scale-95');
            modalContent.classList.add('opacity-100', 'scale-100');
        }, 10);
        
    } catch (error) {
        console.error('Error viewing style details:', error);
        showError('Failed to load style details');
    }
}

// Close style details modal
function closeStyleDetailsModal() {
    const modal = document.getElementById('styleDetailsModal');
    const modalContent = document.getElementById('styleDetailsModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

// Open create style modal
function openCreateStyleModal() {
    const modal = document.getElementById('createStyleModal');
    const modalContent = document.getElementById('createStyleModalContent');
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close create style modal
function closeCreateStyleModal() {
    const modal = document.getElementById('createStyleModal');
    const modalContent = document.getElementById('createStyleModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('createStyleForm').reset();
    }, 300);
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
            showError('Style code and name are required');
            return;
        }
        
        const response = await API.request('/styles', {
            method: 'POST',
            body: JSON.stringify(styleData)
        });
        
        if (response.success) {
            showSuccess('Style created successfully!');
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
        
        const modal = document.getElementById('editStyleModal');
        const modalContent = document.getElementById('editStyleModalContent');
        
        modal.classList.remove('hidden');
        setTimeout(() => {
            modalContent.classList.remove('opacity-0', 'scale-95');
            modalContent.classList.add('opacity-100', 'scale-100');
        }, 10);
        
    } catch (error) {
        console.error('Error loading style for edit:', error);
        showError('Failed to load style details');
    }
}

// Close edit style modal
function closeEditStyleModal() {
    const modal = document.getElementById('editStyleModal');
    const modalContent = document.getElementById('editStyleModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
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
            showSuccess('Style updated successfully!');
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
            showSuccess('Style deleted successfully!');
            loadStyles();
        }
        
    } catch (error) {
        console.error('Error deleting style:', error);
        showError('Failed to delete style: ' + error.message);
    }
}

// Setup search and filters
function setupSearchAndFilters() {
    const searchContainer = document.querySelector('.bg-white .flex.items-center.justify-between');
    if (!searchContainer) return;
    
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.placeholder = 'Search styles...';
    searchInput.className = 'px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500';
    
    searchContainer.appendChild(searchInput);
    
    searchInput.addEventListener('input', (e) => {
        filterStyles(e.target.value);
    });
}

// Filter styles
function filterStyles(searchTerm) {
    const rows = document.querySelectorAll('#stylesBody tr');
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
    initStylesPage();
});