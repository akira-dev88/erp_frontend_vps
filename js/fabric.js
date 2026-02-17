// frontend/js/fabric.js
let currentTab = 'inward';

// Initialize fabric page
async function initFabricPage() {
    try {
        showLoading();
        await Promise.all([
            loadFabricStats(),
            loadSuppliers(),
            loadFabricCatalog(),
            loadFabricInward(),
            loadPOReferences(),
            loadShades(),
            loadFabrics()
        ]);
        setupSearchAndFilters();
    } catch (error) {
        console.error('Failed to initialize fabric page:', error);
        showError('Failed to load fabric data');
    }
}

// Show loading states
function showLoading() {
    const tables = ['inwardBody', 'catalogBody', 'suppliersBody'];
    tables.forEach(tableId => {
        const tbody = document.getElementById(tableId);
        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="11" class="px-6 py-8">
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
    
    const tabs = ['inward', 'catalog', 'suppliers'];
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

// Load fabric stats
async function loadFabricStats() {
    try {
        // In production, fetch from API
        animateNumber('pendingInspection', 3);
        animateNumber('inRelaxation', 2);
        animateNumber('readyForCutting', 5);
        animateNumber('todayInward', 1);
    } catch (error) {
        console.error('Error loading fabric stats:', error);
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

// Load fabric inward entries
async function loadFabricInward() {
    try {
        // Sample data - in production, fetch from API
        const inwardData = [
            {
                grn_number: 'GRN-20240216001',
                supplier_name: 'Arvind Mills',
                invoice_no: 'INV-001',
                roll_id: 'R-001',
                fabric_name: 'Cotton Canvas',
                shade_name: 'Jet Black',
                gsm: 180,
                quantity_mtrs: 500,
                status: 'PENDING_INSPECTION',
                received_date: new Date().toISOString()
            },
            {
                grn_number: 'GRN-20240215002',
                supplier_name: 'Raymond',
                invoice_no: 'INV-002',
                roll_id: 'R-002',
                fabric_name: 'Polyester',
                shade_name: 'Navy Blue',
                gsm: 120,
                quantity_mtrs: 300,
                status: 'INSPECTED',
                received_date: new Date(Date.now() - 86400000).toISOString()
            },
            {
                grn_number: 'GRN-20240214003',
                supplier_name: 'Grasim',
                invoice_no: 'INV-003',
                roll_id: 'R-003',
                fabric_name: 'Linen',
                shade_name: 'Beige',
                gsm: 150,
                quantity_mtrs: 450,
                status: 'RELAXING',
                received_date: new Date(Date.now() - 172800000).toISOString()
            }
        ];
        
        const tbody = document.getElementById('inwardBody');
        const countSpan = document.getElementById('inwardCount');
        
        countSpan.textContent = `${inwardData.length} entries`;
        
        tbody.innerHTML = inwardData.map(item => `
            <tr class="hover:bg-slate-50 transition-colors group">
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${item.grn_number}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${item.supplier_name}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${item.invoice_no}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${item.roll_id}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${item.fabric_name}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${item.shade_name}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${item.gsm}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${item.quantity_mtrs}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeClass(item.status)}">
                        ${item.status.replace('_', ' ')}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${formatDate(item.received_date)}</span>
                </td>
                <td class="px-6 py-4">
                    <div class="flex items-center space-x-2">
                        ${item.status === 'PENDING_INSPECTION' ? 
                            `<button onclick="openInspectionModal('${item.grn_number}')" class="inline-flex items-center px-2 py-1 bg-indigo-100 text-indigo-700 text-xs font-medium rounded hover:bg-indigo-200 transition-colors">
                                <svg class="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                                Inspect
                            </button>` : 
                            item.status === 'INSPECTED' ?
                            `<button onclick="openRelaxationModal('${item.grn_number}')" class="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded hover:bg-blue-200 transition-colors">
                                <svg class="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Relax
                            </button>` :
                            `<button onclick="viewFabricDetails('${item.grn_number}')" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="View Details">
                                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                            </button>`
                        }
                    </div>
                </td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('Error loading fabric inward:', error);
        showError('Failed to load fabric inward data');
    }
}

// Load fabric catalog
async function loadFabricCatalog() {
    try {
        const catalogData = [
            {
                fabric_code: 'CTN-001',
                fabric_name: 'Cotton Canvas',
                composition: '100% Cotton',
                gsm_min: 150,
                gsm_max: 200,
                width_min: 44,
                width_max: 60,
                shrinkage: 3.5,
                status: 'ACTIVE'
            },
            {
                fabric_code: 'POL-001',
                fabric_name: 'Polyester',
                composition: '100% Polyester',
                gsm_min: 100,
                gsm_max: 150,
                width_min: 44,
                width_max: 58,
                shrinkage: 1.5,
                status: 'ACTIVE'
            },
            {
                fabric_code: 'LIN-001',
                fabric_name: 'Linen Blend',
                composition: '70% Linen, 30% Cotton',
                gsm_min: 120,
                gsm_max: 180,
                width_min: 44,
                width_max: 56,
                shrinkage: 4.0,
                status: 'ACTIVE'
            }
        ];
        
        const tbody = document.getElementById('catalogBody');
        tbody.innerHTML = catalogData.map(item => `
            <tr class="hover:bg-slate-50 transition-colors group">
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${item.fabric_code}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${item.fabric_name}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${item.composition}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${item.gsm_min}-${item.gsm_max}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${item.width_min}-${item.width_max}"</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${item.shrinkage}%</span>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                        ${item.status}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <div class="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onclick="editFabric('${item.fabric_code}')" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="Edit">
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('Error loading fabric catalog:', error);
    }
}

// Load suppliers
async function loadSuppliers() {
    try {
        const suppliersData = [
            {
                supplier_code: 'ARV-001',
                supplier_name: 'Arvind Mills',
                contact_person: 'Rajesh Kumar',
                email: 'rajesh@arvind.com',
                phone: '+91 9876543210',
                gst_number: '27AAACA1234A1Z5',
                status: 'ACTIVE'
            },
            {
                supplier_code: 'RAY-001',
                supplier_name: 'Raymond',
                contact_person: 'Amit Shah',
                email: 'amit@raymond.in',
                phone: '+91 9876543211',
                gst_number: '27AAACA1234A1Z6',
                status: 'ACTIVE'
            },
            {
                supplier_code: 'GRA-001',
                supplier_name: 'Grasim',
                contact_person: 'Priya Patel',
                email: 'priya@grasim.com',
                phone: '+91 9876543212',
                gst_number: '27AAACA1234A1Z7',
                status: 'ACTIVE'
            }
        ];
        
        const tbody = document.getElementById('suppliersBody');
        tbody.innerHTML = suppliersData.map(item => `
            <tr class="hover:bg-slate-50 transition-colors group">
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${item.supplier_code}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${item.supplier_name}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${item.contact_person}</span>
                </td>
                <td class="px-6 py-4">
                    <a href="mailto:${item.email}" class="text-sm text-indigo-600 hover:text-indigo-700">${item.email}</a>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${item.phone}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${item.gst_number}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                        ${item.status}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <div class="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onclick="editSupplier('${item.supplier_code}')" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="Edit">
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
        
        // Populate supplier dropdown in modal
        const supplierSelect = document.getElementById('supplierId');
        supplierSelect.innerHTML = '<option value="">Select Supplier</option>' + 
            suppliersData.map(s => `<option value="${s.supplier_code}">${s.supplier_name}</option>`).join('');
            
    } catch (error) {
        console.error('Error loading suppliers:', error);
    }
}

// Load fabrics for dropdown
function loadFabrics() {
    const fabricSelect = document.getElementById('fabricCode');
    fabricSelect.innerHTML = '<option value="">Select Fabric</option>' + 
        '<option value="1">Cotton Canvas</option>' +
        '<option value="2">Polyester</option>' +
        '<option value="3">Linen Blend</option>';
}

// Load shades for dropdown
function loadShades() {
    const shadeSelect = document.getElementById('shadeCode');
    shadeSelect.innerHTML = '<option value="">Select Shade</option>' + 
        '<option value="BLK-01">Jet Black</option>' +
        '<option value="WHT-01">Pure White</option>' +
        '<option value="NVY-01">Navy Blue</option>' +
        '<option value="BGE-01">Beige</option>';
}

// Load PO references
async function loadPOReferences() {
    try {
        const orders = await API.getOrders();
        const poSelect = document.getElementById('poReference');
        
        if (orders.data && orders.data.length > 0) {
            poSelect.innerHTML = '<option value="">Select PO (Optional)</option>' + 
                orders.data.map(o => `<option value="${o.id}">${o.po_number}</option>`).join('');
        }
    } catch (error) {
        console.error('Error loading PO references:', error);
    }
}

// Open fabric inward modal
function openFabricInwardModal() {
    const modal = document.getElementById('fabricInwardModal');
    const modalContent = document.getElementById('fabricInwardModalContent');
    
    // Set default date
    document.getElementById('invoiceDate').value = new Date().toISOString().split('T')[0];
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close fabric inward modal
function closeFabricInwardModal() {
    const modal = document.getElementById('fabricInwardModal');
    const modalContent = document.getElementById('fabricInwardModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('fabricInwardForm').reset();
    }, 300);
}

// Submit fabric inward
async function submitFabricInward() {
    try {
        const formData = {
            supplier_id: document.getElementById('supplierId').value,
            invoice_no: document.getElementById('invoiceNo').value,
            invoice_date: document.getElementById('invoiceDate').value,
            roll_id: document.getElementById('rollId').value,
            fabric_code: parseInt(document.getElementById('fabricCode').value),
            shade_code: document.getElementById('shadeCode').value,
            gsm: parseInt(document.getElementById('gsm').value),
            width: parseInt(document.getElementById('width').value),
            quantity_mtrs: parseFloat(document.getElementById('quantityMtrs').value),
            received_quantity: parseFloat(document.getElementById('receivedQty').value),
            received_by: document.getElementById('receivedBy').value,
            po_id: document.getElementById('poReference').value || null
        };
        
        // Validate
        if (!formData.supplier_id || !formData.invoice_no || !formData.roll_id || 
            !formData.fabric_code || !formData.shade_code || !formData.quantity_mtrs) {
            showError('Please fill all required fields');
            return;
        }
        
        if (formData.gsm < 50 || formData.gsm > 500) {
            showError('GSM must be between 50 and 500');
            return;
        }
        
        // In production: await API.createFabricInward(formData);
        
        showSuccess('Fabric inward entry created successfully!');
        closeFabricInwardModal();
        loadFabricInward();
        loadFabricStats();
        
    } catch (error) {
        console.error('Error creating fabric inward:', error);
        showError('Failed to create fabric inward: ' + error.message);
    }
}

// Open inspection modal
function openInspectionModal(grnNumber) {
    const modal = document.getElementById('fabricInspectionModal');
    const modalContent = document.getElementById('fabricInspectionModalContent');
    
    document.getElementById('inspectionFabricInwardId').value = grnNumber;
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close inspection modal
function closeFabricInspectionModal() {
    const modal = document.getElementById('fabricInspectionModal');
    const modalContent = document.getElementById('fabricInspectionModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('fabricInspectionForm').reset();
    }, 300);
}

// Submit fabric inspection
async function submitFabricInspection() {
    try {
        const defectPoints = parseInt(document.getElementById('defectPoints').value);
        const acceptedQty = parseFloat(document.getElementById('acceptedQty').value);
        const rejectedQty = parseFloat(document.getElementById('rejectedQty').value);
        
        if (defectPoints < 0) {
            showError('Defect points cannot be negative');
            return;
        }
        
        if (acceptedQty + rejectedQty <= 0) {
            showError('Total quantity must be positive');
            return;
        }
        
        let grade = 'A';
        if (defectPoints > 24) {
            grade = 'REJECT';
        } else if (defectPoints > 16) {
            grade = 'B';
        } else if (defectPoints > 8) {
            grade = 'A';
        }
        
        const result = defectPoints <= 24 ? 'PASSED' : 'FAILED';
        
        showSuccess(`Inspection completed: ${result} (Grade: ${grade})`);
        closeFabricInspectionModal();
        loadFabricInward();
        loadFabricStats();
        
    } catch (error) {
        console.error('Error submitting inspection:', error);
        showError('Failed to submit inspection');
    }
}

// Open relaxation modal
function openRelaxationModal(grnNumber) {
    const modal = document.getElementById('relaxationModal');
    const modalContent = document.getElementById('relaxationModalContent');
    
    const now = new Date();
    const endTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    
    document.getElementById('startTime').value = now.toISOString().slice(0, 16);
    document.getElementById('endTime').value = endTime.toISOString().slice(0, 16);
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close relaxation modal
function closeRelaxationModal() {
    const modal = document.getElementById('relaxationModal');
    const modalContent = document.getElementById('relaxationModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('relaxationForm').reset();
    }, 300);
}

// Start relaxation
async function startRelaxation() {
    showSuccess('Fabric relaxation started. It will be ready for cutting in 24 hours.');
    closeRelaxationModal();
    loadFabricInward();
    loadFabricStats();
}

// Setup search and filters
function setupSearchAndFilters() {
    const tabs = ['inward', 'catalog', 'suppliers'];
    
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
    const tbody = document.getElementById(tab === 'inward' ? 'inwardBody' : 
                                        tab === 'catalog' ? 'catalogBody' : 'suppliersBody');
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
function getStatusBadgeClass(status) {
    const classes = {
        'PENDING_INSPECTION': 'bg-amber-100 text-amber-800',
        'INSPECTED': 'bg-blue-100 text-blue-800',
        'RELAXING': 'bg-indigo-100 text-indigo-800',
        'RELAXED': 'bg-emerald-100 text-emerald-800',
        'REJECTED': 'bg-red-100 text-red-800'
    };
    return classes[status] || 'bg-slate-100 text-slate-800';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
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
    initFabricPage();
});