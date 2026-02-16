// frontend/js/fabric.js

let currentTab = 'inward';

// Initialize fabric page
async function initFabricPage() {
    try {
        await loadFabricStats();
        await loadSuppliers();
        await loadFabricCatalog();
        await loadFabricInward();
        await loadPOReferences();
    } catch (error) {
        console.error('Failed to initialize fabric page:', error);
        showError('Failed to load fabric data');
    }
}

// Switch tabs
function switchTab(tab) {
    currentTab = tab;
    
    // Update button styles
    document.getElementById('tabInwardBtn').className = tab === 'inward' ? 'btn btn-primary' : 'btn';
    document.getElementById('tabCatalogBtn').className = tab === 'catalog' ? 'btn btn-primary' : 'btn';
    document.getElementById('tabSuppliersBtn').className = tab === 'suppliers' ? 'btn btn-primary' : 'btn';
    
    // Show/hide tabs
    document.getElementById('inwardTab').style.display = tab === 'inward' ? 'block' : 'none';
    document.getElementById('catalogTab').style.display = tab === 'catalog' ? 'block' : 'none';
    document.getElementById('suppliersTab').style.display = tab === 'suppliers' ? 'block' : 'none';
}

// Load fabric stats
async function loadFabricStats() {
    try {
        // This would come from a dashboard endpoint in production
        document.getElementById('pendingInspection').textContent = '3';
        document.getElementById('inRelaxation').textContent = '2';
        document.getElementById('readyForCutting').textContent = '5';
        document.getElementById('todayInward').textContent = '1';
    } catch (error) {
        console.error('Error loading fabric stats:', error);
    }
}

// Load fabric inward entries
async function loadFabricInward() {
    try {
        // For demo, use sample data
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
            }
        ];
        
        const tbody = document.getElementById('inwardBody');
        document.getElementById('inwardCount').textContent = `${inwardData.length} entries`;
        
        tbody.innerHTML = inwardData.map(item => `
            <tr>
                <td><strong>${item.grn_number}</strong></td>
                <td>${item.supplier_name}</td>
                <td>${item.invoice_no}</td>
                <td>${item.roll_id}</td>
                <td>${item.fabric_name}</td>
                <td>${item.shade_name}</td>
                <td>${item.gsm}</td>
                <td>${item.quantity_mtrs}</td>
                <td>
                    <span class="badge badge-${getStatusBadgeClass(item.status)}">
                        ${item.status.replace('_', ' ')}
                    </span>
                </td>
                <td>${formatDate(item.received_date)}</td>
                <td>
                    ${item.status === 'PENDING_INSPECTION' ? 
                        `<button class="btn btn-sm btn-primary" onclick="openInspectionModal('${item.grn_number}')">🔍 Inspect</button>` : 
                        item.status === 'INSPECTED' ?
                        `<button class="btn btn-sm btn-success" onclick="openRelaxationModal('${item.grn_number}')">⏳ Relax</button>` :
                        `<button class="btn btn-sm" onclick="viewFabricDetails('${item.grn_number}')">👁️ View</button>`
                    }
                </td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('Error loading fabric inward:', error);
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
            }
        ];
        
        const tbody = document.getElementById('catalogBody');
        tbody.innerHTML = catalogData.map(item => `
            <tr>
                <td><strong>${item.fabric_code}</strong></td>
                <td>${item.fabric_name}</td>
                <td>${item.composition}</td>
                <td>${item.gsm_min}-${item.gsm_max}</td>
                <td>${item.width_min}-${item.width_max}"</td>
                <td>${item.shrinkage}%</td>
                <td><span class="badge badge-success">${item.status}</span></td>
                <td>
                    <button class="btn btn-sm" onclick="editFabric('${item.fabric_code}')">✏️</button>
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
            }
        ];
        
        const tbody = document.getElementById('suppliersBody');
        tbody.innerHTML = suppliersData.map(item => `
            <tr>
                <td><strong>${item.supplier_code}</strong></td>
                <td>${item.supplier_name}</td>
                <td>${item.contact_person}</td>
                <td>${item.email}</td>
                <td>${item.phone}</td>
                <td>${item.gst_number}</td>
                <td><span class="badge badge-success">${item.status}</span></td>
                <td>
                    <button class="btn btn-sm" onclick="editSupplier('${item.supplier_code}')">✏️</button>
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
    // Load fabric catalog for dropdown
    const fabricSelect = document.getElementById('fabricCode');
    fabricSelect.innerHTML = '<option value="">Select Fabric</option>' + 
        '<option value="1">Cotton Canvas</option>' +
        '<option value="2">Polyester</option>';
    
    // Load shades
    const shadeSelect = document.getElementById('shadeCode');
    shadeSelect.innerHTML = '<option value="">Select Shade</option>' + 
        '<option value="BLK-01">Jet Black</option>' +
        '<option value="WHT-01">Pure White</option>' +
        '<option value="NVY-01">Navy Blue</option>';
    
    // Set default dates
    document.getElementById('invoiceDate').value = new Date().toISOString().split('T')[0];
    
    document.getElementById('fabricInwardModal').classList.add('active');
}

// Close fabric inward modal
function closeFabricInwardModal() {
    document.getElementById('fabricInwardModal').classList.remove('active');
    document.getElementById('fabricInwardForm').reset();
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
            alert('Please fill all required fields');
            return;
        }
        
        // Validate GSM
        if (formData.gsm < 50 || formData.gsm > 500) {
            alert('GSM must be between 50 and 500');
            return;
        }
        
        console.log('Submitting fabric inward:', formData);
        
        // In production: await API.createFabricInward(formData);
        
        alert('Fabric inward entry created successfully!');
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
    document.getElementById('inspectionFabricInwardId').value = grnNumber;
    document.getElementById('fabricInspectionModal').classList.add('active');
}

// Close inspection modal
function closeFabricInspectionModal() {
    document.getElementById('fabricInspectionModal').classList.remove('active');
    document.getElementById('fabricInspectionForm').reset();
}

// Submit fabric inspection
async function submitFabricInspection() {
    try {
        const defectPoints = parseInt(document.getElementById('defectPoints').value);
        const acceptedQty = parseFloat(document.getElementById('acceptedQty').value);
        const rejectedQty = parseFloat(document.getElementById('rejectedQty').value);
        
        // Validate
        if (defectPoints < 0) {
            alert('Defect points cannot be negative');
            return;
        }
        
        // Determine grade
        let grade = 'A';
        if (defectPoints > 24) {
            grade = 'REJECT';
        } else if (defectPoints > 16) {
            grade = 'B';
        } else if (defectPoints > 8) {
            grade = 'A';
        }
        
        const result = defectPoints <= 24 ? 'PASSED' : 'FAILED';
        
        alert(`Inspection completed: ${result} (Grade: ${grade})`);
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
    // Set default times
    const now = new Date();
    const endTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    
    document.getElementById('startTime').value = now.toISOString().slice(0, 16);
    document.getElementById('endTime').value = endTime.toISOString().slice(0, 16);
    
    document.getElementById('relaxationModal').classList.add('active');
}

// Close relaxation modal
function closeRelaxationModal() {
    document.getElementById('relaxationModal').classList.remove('active');
    document.getElementById('relaxationForm').reset();
}

// Start relaxation
async function startRelaxation() {
    alert('Fabric relaxation started. It will be ready for cutting in 24 hours.');
    closeRelaxationModal();
    loadFabricInward();
    loadFabricStats();
}

// Helper functions
function getStatusBadgeClass(status) {
    const classes = {
        'PENDING_INSPECTION': 'warning',
        'INSPECTED': 'info',
        'RELAXING': 'primary',
        'RELAXED': 'success',
        'REJECTED': 'danger'
    };
    return classes[status] || 'secondary';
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
    initFabricPage();
});