// frontend/js/packing.js

let currentTab = 'cartons';

// Initialize packing page
async function initPackingPage() {
    try {
        await loadPackingStats();
        await loadCartons();
        await loadPackingRecords();
        await loadAudits();
        await loadDropdownOptions();
    } catch (error) {
        console.error('Failed to initialize packing page:', error);
        showError('Failed to load packing data');
    }
}

// Switch tabs
function switchTab(tab) {
    currentTab = tab;
    
    // Update button styles
    document.getElementById('tabCartonsBtn').className = tab === 'cartons' ? 'btn btn-primary' : 'btn';
    document.getElementById('tabPackingBtn').className = tab === 'packing' ? 'btn btn-primary' : 'btn';
    document.getElementById('tabAuditsBtn').className = tab === 'audits' ? 'btn btn-primary' : 'btn';
    
    // Show/hide tabs
    document.getElementById('cartonsTab').style.display = tab === 'cartons' ? 'block' : 'none';
    document.getElementById('packingTab').style.display = tab === 'packing' ? 'block' : 'none';
    document.getElementById('auditsTab').style.display = tab === 'audits' ? 'block' : 'none';
}

// Load packing stats
async function loadPackingStats() {
    try {
        // In production, fetch from API
        document.getElementById('packedToday').textContent = '450';
        document.getElementById('cartonsToday').textContent = '12';
        document.getElementById('auditsPassed').textContent = '8';
        document.getElementById('pendingAudit').textContent = '4';
    } catch (error) {
        console.error('Error loading packing stats:', error);
    }
}

// Load cartons
async function loadCartons() {
    try {
        const cartonsData = [
            {
                carton_id: 'CTN-001',
                po_number: 'PO-2024-001',
                carton_number: 1,
                size_ratio: { S: 10, M: 20, L: 15, XL: 5 },
                quantity: 50,
                gross_weight: 12.5,
                shade_sorting: 'SOLID',
                status: 'PACKED'
            },
            {
                carton_id: 'CTN-002',
                po_number: 'PO-2024-001',
                carton_number: 2,
                size_ratio: { S: 8, M: 22, L: 12, XL: 8 },
                quantity: 50,
                gross_weight: 12.8,
                shade_sorting: 'SOLID',
                status: 'AUDITED'
            },
            {
                carton_id: 'CTN-003',
                po_number: 'PO-2024-002',
                carton_number: 1,
                size_ratio: { S: 15, M: 25, L: 10 },
                quantity: 50,
                gross_weight: 11.2,
                shade_sorting: 'MIXED',
                status: 'PACKED'
            }
        ];
        
        const tbody = document.getElementById('cartonsBody');
        document.getElementById('cartonsCount').textContent = `${cartonsData.length} cartons`;
        
        tbody.innerHTML = cartonsData.map(carton => `
            <tr>
                <td><strong>${carton.carton_id}</strong></td>
                <td>${carton.po_number}</td>
                <td>${carton.carton_number}</td>
                <td>${formatSizeRatio(carton.size_ratio)}</td>
                <td>${carton.quantity}</td>
                <td>${carton.gross_weight} kg</td>
                <td>${carton.shade_sorting}</td>
                <td>
                    <span class="badge badge-${carton.status === 'AUDITED' ? 'success' : 'warning'}">
                        ${carton.status}
                    </span>
                </td>
                <td>
                    <button class="btn btn-sm" onclick="viewCarton('${carton.carton_id}')" title="View">👁️</button>
                    ${carton.status === 'PACKED' ? 
                        `<button class="btn btn-sm btn-success" onclick="openAuditForCarton('${carton.carton_id}')" title="Audit">✅</button>` : 
                        ''}
                </td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('Error loading cartons:', error);
    }
}

// Load packing records
async function loadPackingRecords() {
    try {
        const packingData = [
            {
                packing_id: 'PCK-001',
                bundle_id: 'BND-001',
                poly_thickness: 0.05,
                hanger_type: 'PLASTIC',
                barcode: 'BC-001-2024',
                barcode_match: true,
                packed_by: 'PACK-001',
                packed_at: new Date().toISOString()
            },
            {
                packing_id: 'PCK-002',
                bundle_id: 'BND-002',
                poly_thickness: 0.05,
                hanger_type: 'WOOD',
                barcode: 'BC-002-2024',
                barcode_match: true,
                packed_by: 'PACK-001',
                packed_at: new Date().toISOString()
            }
        ];
        
        const tbody = document.getElementById('packingBody');
        document.getElementById('packingCount').textContent = `${packingData.length} records`;
        
        tbody.innerHTML = packingData.map(pack => `
            <tr>
                <td><strong>${pack.packing_id}</strong></td>
                <td>${pack.bundle_id}</td>
                <td>${pack.poly_thickness} mm</td>
                <td>${pack.hanger_type || 'None'}</td>
                <td>${pack.barcode}</td>
                <td>
                    ${pack.barcode_match ? 
                        '<span style="color: #10b981;">✓ Match</span>' : 
                        '<span style="color: #ef4444;">✗ Mismatch</span>'}
                </td>
                <td>${pack.packed_by}</td>
                <td>${formatTime(pack.packed_at)}</td>
                <td>
                    <button class="btn btn-sm" onclick="viewPacking('${pack.packing_id}')">👁️</button>
                </td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('Error loading packing records:', error);
    }
}

// Load box audits
async function loadAudits() {
    try {
        const auditsData = [
            {
                carton_id: 'CTN-002',
                marking_verified: true,
                shade_sorting: 'SOLID',
                drop_test_passed: true,
                po_spec_match: true,
                auditor: 'AUDIT-001',
                audit_time: new Date().toISOString(),
                status: 'PASSED'
            },
            {
                carton_id: 'CTN-001',
                marking_verified: false,
                shade_sorting: 'SOLID',
                drop_test_passed: true,
                po_spec_match: true,
                auditor: 'AUDIT-001',
                audit_time: new Date().toISOString(),
                status: 'FAILED'
            }
        ];
        
        const tbody = document.getElementById('auditsBody');
        document.getElementById('auditsCount').textContent = `${auditsData.length} audits`;
        
        tbody.innerHTML = auditsData.map(audit => `
            <tr>
                <td><strong>${audit.carton_id}</strong></td>
                <td>${audit.marking_verified ? '✓' : '✗'}</td>
                <td>${audit.shade_sorting}</td>
                <td>${audit.drop_test_passed ? '✓ Passed' : '✗ Failed'}</td>
                <td>${audit.po_spec_match ? '✓' : '✗'}</td>
                <td>${audit.auditor}</td>
                <td>${formatTime(audit.audit_time)}</td>
                <td>
                    <span class="badge badge-${audit.status === 'PASSED' ? 'success' : 'danger'}">
                        ${audit.status}
                    </span>
                </td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('Error loading audits:', error);
    }
}

// Load dropdown options
async function loadDropdownOptions() {
    try {
        // Bundles for packing
        const packBundle = document.getElementById('packBundle');
        packBundle.innerHTML = '<option value="">Select Bundle</option>' + 
            '<option value="1">BND-001</option>' +
            '<option value="2">BND-002</option>' +
            '<option value="3">BND-003</option>';
        
        // PO for carton
        const cartonPO = document.getElementById('cartonPO');
        cartonPO.innerHTML = '<option value="">Select PO</option>' + 
            '<option value="1">PO-2024-001</option>' +
            '<option value="2">PO-2024-002</option>';
        
        // Bundles for carton
        const cartonBundles = document.getElementById('cartonBundles');
        cartonBundles.innerHTML = '<option value="1">BND-001</option>' +
            '<option value="2">BND-002</option>' +
            '<option value="3">BND-003</option>';
        
        // Cartons for audit
        const auditCarton = document.getElementById('auditCarton');
        auditCarton.innerHTML = '<option value="">Select Carton</option>' + 
            '<option value="1">CTN-001</option>' +
            '<option value="2">CTN-002</option>' +
            '<option value="3">CTN-003</option>';
        
    } catch (error) {
        console.error('Error loading dropdown options:', error);
    }
}

// Open packing modal
function openPackingModal() {
    document.getElementById('packingModal').classList.add('active');
}

// Close packing modal
function closePackingModal() {
    document.getElementById('packingModal').classList.remove('active');
    document.getElementById('packingForm').reset();
    document.getElementById('barcodeMatch').checked = true;
}

// Pack garments
async function packGarments() {
    try {
        const packData = {
            bundle_id: parseInt(document.getElementById('packBundle').value),
            poly_thickness: parseFloat(document.getElementById('polyThickness').value),
            hanger_type: document.getElementById('hangerType').value || null,
            barcode_scanned: document.getElementById('barcode').value,
            barcode_match_order: document.getElementById('barcodeMatch').checked,
            packed_by: document.getElementById('packedBy').value
        };
        
        // Validate
        if (!packData.bundle_id || !packData.poly_thickness || !packData.barcode_scanned) {
            alert('Please fill all required fields');
            return;
        }
        
        if (packData.poly_thickness <= 0) {
            alert('Poly thickness must be positive');
            return;
        }
        
        console.log('Packing garments:', packData);
        alert('Garments packed successfully!');
        closePackingModal();
        loadPackingRecords();
        loadPackingStats();
        
    } catch (error) {
        console.error('Error packing garments:', error);
        showError('Failed to pack garments');
    }
}

// Open carton modal
function openCartonModal() {
    document.getElementById('cartonModal').classList.add('active');
}

// Close carton modal
function closeCartonModal() {
    document.getElementById('cartonModal').classList.remove('active');
    document.getElementById('cartonForm').reset();
}

// Create carton
async function createCarton() {
    try {
        let sizeRatio;
        try {
            sizeRatio = JSON.parse(document.getElementById('sizeRatio').value);
        } catch (e) {
            alert('Invalid JSON format for size ratio');
            return;
        }
        
        const cartonData = {
            po_id: parseInt(document.getElementById('cartonPO').value),
            bundle_ids: Array.from(document.getElementById('cartonBundles').selectedOptions).map(o => parseInt(o.value)),
            size_ratio: sizeRatio,
            quantity: parseInt(document.getElementById('cartonQty').value),
            gross_weight_kg: parseFloat(document.getElementById('grossWeight').value),
            net_weight_kg: document.getElementById('netWeight').value ? parseFloat(document.getElementById('netWeight').value) : null,
            carton_dimensions: document.getElementById('dimensions').value || null,
            packing_slip_qty: parseInt(document.getElementById('packingSlipQty').value),
            shade_sorting: document.getElementById('shadeSorting').value,
            sealed_by: document.getElementById('sealedBy').value,
            total_cartons: parseInt(document.getElementById('totalCartons').value)
        };
        
        // Validate
        if (!cartonData.po_id || cartonData.bundle_ids.length === 0 || !cartonData.quantity || 
            !cartonData.gross_weight_kg || !cartonData.packing_slip_qty || !cartonData.total_cartons) {
            alert('Please fill all required fields');
            return;
        }
        
        // Validate total quantity matches bundle quantities
        const totalBundleQty = cartonData.bundle_ids.length * 50; // Assuming each bundle has 50 pieces
        if (cartonData.quantity !== totalBundleQty) {
            if (!confirm(`Carton quantity (${cartonData.quantity}) doesn't match total bundle quantity (${totalBundleQty}). Continue?`)) {
                return;
            }
        }
        
        console.log('Creating carton:', cartonData);
        alert('Carton created successfully!');
        closeCartonModal();
        loadCartons();
        loadPackingStats();
        
    } catch (error) {
        console.error('Error creating carton:', error);
        showError('Failed to create carton');
    }
}

// Open box audit modal
function openBoxAuditModal() {
    document.getElementById('boxAuditModal').classList.add('active');
}

// Open audit for specific carton
function openAuditForCarton(cartonId) {
    const auditSelect = document.getElementById('auditCarton');
    // Find and select the carton
    for (let i = 0; i < auditSelect.options.length; i++) {
        if (auditSelect.options[i].text.includes(cartonId)) {
            auditSelect.selectedIndex = i;
            break;
        }
    }
    openBoxAuditModal();
}

// Close box audit modal
function closeBoxAuditModal() {
    document.getElementById('boxAuditModal').classList.remove('active');
    document.getElementById('boxAuditForm').reset();
    document.getElementById('markingVerified').checked = false;
    document.getElementById('dropTestPassed').checked = false;
    document.getElementById('poSpecMatch').checked = false;
}

// Submit box audit
async function submitBoxAudit() {
    try {
        const markingVerified = document.getElementById('markingVerified').checked;
        const dropTestPassed = document.getElementById('dropTestPassed').checked;
        const poSpecMatch = document.getElementById('poSpecMatch').checked;
        
        const auditData = {
            carton_id: parseInt(document.getElementById('auditCarton').value),
            carton_marking_verified: markingVerified,
            shade_sorting_verified: document.getElementById('shadeVerified').value,
            drop_test_passed: dropTestPassed,
            drop_test_report: document.getElementById('dropTestReport').value,
            po_spec_match: poSpecMatch,
            auditor_id: document.getElementById('auditorId').value
        };
        
        if (!auditData.carton_id) {
            alert('Please select a carton');
            return;
        }
        
        const allChecksPassed = markingVerified && dropTestPassed && poSpecMatch;
        const status = allChecksPassed ? 'PASSED' : 'FAILED';
        
        console.log('Submitting box audit:', auditData);
        alert(`Box audit completed: ${status}`);
        closeBoxAuditModal();
        loadAudits();
        loadCartons();
        loadPackingStats();
        
    } catch (error) {
        console.error('Error submitting box audit:', error);
        showError('Failed to submit box audit');
    }
}

// Helper functions
function formatSizeRatio(ratio) {
    return Object.entries(ratio)
        .map(([size, qty]) => `${size}:${qty}`)
        .join(', ');
}

function formatTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN');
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
    initPackingPage();
});