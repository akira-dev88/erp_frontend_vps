// frontend/js/bundles.js
let currentBundleId = null;
let stageFilterOptions = [];

// Initialize bundles page
async function initBundlesPage() {
    try {
        // Load filter options
        await loadFilterOptions();

        // Load stage stats
        await loadStageStats();

        // Load active bundles
        await loadActiveBundles();

        // Check for bundle ID in URL
        const urlParams = new URLSearchParams(window.location.search);
        const bundleId = urlParams.get('id');
        if (bundleId) {
            searchBundle(bundleId);
        }
    } catch (error) {
        console.error('Failed to initialize bundles page:', error);
        showError('Failed to load bundle data');
    }
}

// Load filter options
async function loadFilterOptions() {
    try {
        // Load POs for filter
        const orders = await API.getOrders();
        const poFilter = document.getElementById('poFilter');
        const poSelect = document.getElementById('bundlePO');

        if (orders.data && orders.data.length > 0) {
            poFilter.innerHTML = '<option value="">All POs</option>' +
                orders.data.map(o => `<option value="${o.id}">${o.po_number}</option>`).join('');

            poSelect.innerHTML = '<option value="">Select PO</option>' +
                orders.data.map(o => `<option value="${o.id}">${o.po_number}</option>`).join('');
        }

        // Load sizes - try API first, fallback to hardcoded
        try {
            const sizeResponse = await API.request('/size-scales/default');
            const sizeSelect = document.getElementById('bundleSize');
            if (sizeResponse.data && sizeResponse.data.length > 0) {
                sizeSelect.innerHTML = '<option value="">Select Size</option>' +
                    sizeResponse.data.map(s => `<option value="${s.id}">${s.size_value}</option>`).join('');
            } else {
                // Fallback to hardcoded sizes
                sizeSelect.innerHTML = '<option value="">Select Size</option>' +
                    ['S', 'M', 'L', 'XL'].map(s => `<option value="${s}">${s}</option>`).join('');
            }
        } catch (error) {
            console.log('Size API not available, using fallback');
            const sizeSelect = document.getElementById('bundleSize');
            sizeSelect.innerHTML = '<option value="">Select Size</option>' +
                ['S', 'M', 'L', 'XL'].map(s => `<option value="${s}">${s}</option>`).join('');
        }

        // Load shades - try API first, fallback to hardcoded
        try {
            const shadesResponse = await API.request('/shade-codes');
            const shadeSelect = document.getElementById('bundleShade');
            if (shadesResponse.data && shadesResponse.data.length > 0) {
                shadeSelect.innerHTML = '<option value="">Select Shade</option>' +
                    shadesResponse.data.map(s => `<option value="${s.shade_code}">${s.shade_name}</option>`).join('');
            } else {
                // Fallback to hardcoded shades
                shadeSelect.innerHTML = '<option value="">Select Shade</option>' +
                    '<option value="BLK-01">Jet Black</option>' +
                    '<option value="WHT-01">Pure White</option>' +
                    '<option value="NVY-01">Navy Blue</option>';
            }
        } catch (error) {
            console.log('Shade API not available, using fallback');
            const shadeSelect = document.getElementById('bundleShade');
            shadeSelect.innerHTML = '<option value="">Select Shade</option>' +
                '<option value="BLK-01">Jet Black</option>' +
                '<option value="WHT-01">Pure White</option>' +
                '<option value="NVY-01">Navy Blue</option>';
        }

        // Load stages for filter
        const workflow = await API.getWorkflow();
        const stageFilter = document.getElementById('stageFilter');
        if (workflow.data) {
            stageFilterOptions = workflow.data;
            stageFilter.innerHTML = '<option value="">All Stages</option>' +
                workflow.data.map(s => `<option value="${s.stage_code}">${s.stage_name}</option>`).join('');
        }
    } catch (error) {
        console.error('Error loading filter options:', error);
        showError('Failed to load some filter options');
    }
}

// Load stage statistics
async function loadStageStats() {
    const bundlesAtStage = await Promise.all(
        stageFilterOptions.map(async stage => {
            try {
                const data = await API.getBundlesAtStage(stage.stage_code);
                return {
                    stage: stage.stage_name,
                    code: stage.stage_code,
                    count: data.count || 0
                };
            } catch (error) {
                return { stage: stage.stage_name, code: stage.stage_code, count: 0 };
            }
        })
    );

    const statsGrid = document.getElementById('stageStats');
    statsGrid.innerHTML = bundlesAtStage
        .filter(s => s.count > 0)
        .slice(0, 4)
        .map(stat => `
            <div class="stat-card" onclick="filterByStage('${stat.code}')" style="cursor: pointer;">
                <div class="stat-info">
                    <h3>${stat.stage}</h3>
                    <div class="stat-number">${stat.count}</div>
                </div>
                <div class="stat-icon">🔖</div>
            </div>
        `).join('') || '<div class="stat-card"><div class="stat-info"><h3>No Active Bundles</h3></div></div>';
}

// Load active bundles
async function loadActiveBundles() {
    let bundles = [];

    // Get stage filter
    const stageCode = document.getElementById('stageFilter').value;
    const poId = document.getElementById('poFilter').value;

    if (stageCode) {
        const data = await API.getBundlesAtStage(stageCode);
        bundles = data.data || [];
    } else {
        // Load from all stages
        const stagePromises = stageFilterOptions.map(s =>
            API.getBundlesAtStage(s.stage_code).catch(() => ({ data: [] }))
        );
        const results = await Promise.all(stagePromises);
        bundles = results.flatMap(r => r.data || []);
    }

    // Filter by PO if selected
    if (poId) {
        bundles = bundles.filter(b => b.po_id == poId);
    }

    const tbody = document.getElementById('bundlesBody');

    if (!bundles || bundles.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center;">No active bundles found</td></tr>';
        return;
    }

    tbody.innerHTML = bundles.map(bundle => `
        <tr>
            <td><strong>${bundle.bundle_id}</strong></td>
            <td>${bundle.po_number || 'N/A'}</td>
            <td>${bundle.size_value || bundle.size || 'N/A'}</td>
            <td>${bundle.shade_code || 'N/A'}</td>
            <td>${bundle.bundle_quantity || 0}</td>
            <td>
                <span class="badge badge-info">${bundle.current_stage || bundle.stage_name || 'N/A'}</span>
            </td>
            <td>${bundle.age_days ? Math.round(bundle.age_days) : 0}</td>
            <td>
                <span class="badge badge-${bundle.status === 'ACTIVE' ? 'success' : 'warning'}">
                    ${bundle.status || 'ACTIVE'}
                </span>
            </td>
            <td>
                <button class="btn btn-sm" onclick="viewBundleDetails('${bundle.bundle_id}')" style="padding: 0.25rem 0.5rem;">
                    👁️
                </button>
                <button class="btn btn-sm btn-primary" onclick="openMoveBundleModal('${bundle.bundle_id}')" style="padding: 0.25rem 0.5rem;">
                    ➡️
                </button>
            </td>
        </tr>
    `).join('');
}

// Filter by stage
function filterByStage(stageCode) {
    document.getElementById('stageFilter').value = stageCode;
    loadActiveBundles();
}

// Search bundle
async function searchBundle(bundleId) {
    const searchInput = document.getElementById('bundleSearch');
    const id = bundleId || searchInput.value;

    if (!id) {
        alert('Please enter a Bundle ID');
        return;
    }

    await viewBundleDetails(id);
}

// View bundle details
async function viewBundleDetails(bundleId) {
    try {
        const response = await API.getBundleDetails(bundleId);
        const bundle = response.data;

        currentBundleId = bundle.id;

        // Show details card
        const detailsCard = document.getElementById('bundleDetailsCard');
        const content = document.getElementById('bundleDetailsContent');

        content.innerHTML = `
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem;">
                <div>
                    <p style="color: #6b7280; font-size: 0.875rem;">Bundle ID</p>
                    <p style="font-weight: 600; font-size: 1.25rem;">${bundle.bundle_id}</p>
                </div>
                <div>
                    <p style="color: #6b7280; font-size: 0.875rem;">PO Number</p>
                    <p style="font-weight: 600;">${bundle.po_number}</p>
                </div>
                <div>
                    <p style="color: #6b7280; font-size: 0.875rem;">Size / Shade</p>
                    <p style="font-weight: 600;">${bundle.size_value} / ${bundle.shade_code}</p>
                </div>
                <div>
                    <p style="color: #6b7280; font-size: 0.875rem;">Quantity</p>
                    <p style="font-weight: 600;">${bundle.bundle_quantity} pcs</p>
                </div>
                <div>
                    <p style="color: #6b7280; font-size: 0.875rem;">Current Stage</p>
                    <p><span class="badge badge-info">${bundle.current_stage_name}</span></p>
                </div>
                <div>
                    <p style="color: #6b7280; font-size: 0.875rem;">Status</p>
                    <p><span class="badge badge-success">${bundle.status}</span></p>
                </div>
            </div>
            <div style="margin-top: 1.5rem; display: flex; gap: 1rem;">
                <button class="btn btn-primary" onclick="openMoveBundleModal('${bundle.bundle_id}')">
                    ➡️ Move to Next Stage
                </button>
                <button class="btn btn-warning" onclick="openReworkModal('${bundle.bundle_id}')">
                    🔧 Mark as Rework
                </button>
                <button class="btn" onclick="printBundleLabel('${bundle.bundle_id}')">
                    🏷️ Print Label
                </button>
            </div>
        `;

        detailsCard.style.display = 'block';

        // Load timeline
        await loadBundleTimeline(bundle.id);

        // Update URL
        window.history.pushState({}, '', `?id=${bundle.bundle_id}`);

    } catch (error) {
        console.error('Failed to load bundle details:', error);
        showError('Bundle not found');
    }
}

// Load bundle timeline
async function loadBundleTimeline(bundleId) {
    try {
        const response = await API.request(`/bundles/${bundleId}/history`);
        const history = response.data;

        const timelineCard = document.getElementById('timelineCard');
        const timeline = document.getElementById('bundleTimeline');

        if (history && history.length > 0) {
            timeline.innerHTML = history.map(item => `
                <div class="timeline-item">
                    <div class="timeline-date">${new Date(item.processed_at).toLocaleString()}</div>
                    <div class="timeline-title">${item.stage_name}</div>
                    <div class="timeline-description">
                        ${item.validation_result ? '✅ Passed' : '❌ Failed'} - ${item.validation_message || ''}
                    </div>
                    <div style="font-size: 0.75rem; color: #6b7280; margin-top: 0.25rem;">
                        Processed by: ${item.processed_by || 'System'}
                    </div>
                </div>
            `).join('');

            timelineCard.style.display = 'block';
        } else {
            timelineCard.style.display = 'none';
        }
    } catch (error) {
        console.error('Failed to load timeline:', error);
    }
}

// Hide bundle details
function hideBundleDetails() {
    document.getElementById('bundleDetailsCard').style.display = 'none';
    document.getElementById('timelineCard').style.display = 'none';
    window.history.pushState({}, '', window.location.pathname);
}

// Open create bundle modal
function openCreateBundleModal() {
    document.getElementById('createBundleModal').classList.add('active');
}

// Close create bundle modal
function closeCreateBundleModal() {
    document.getElementById('createBundleModal').classList.remove('active');
    document.getElementById('createBundleForm').reset();
}

// Create bundle
async function createBundle() {
    try {
        const bundleData = {
            po_id: parseInt(document.getElementById('bundlePO').value),
            size_id: document.getElementById('bundleSize').value,
            shade_code: document.getElementById('bundleShade').value,
            bundle_quantity: parseInt(document.getElementById('bundleQuantity').value),
            current_stage_code: document.getElementById('bundleStage').value
        };

        // Validate
        if (!bundleData.po_id || !bundleData.size_id || !bundleData.shade_code || !bundleData.bundle_quantity) {
            alert('Please fill all required fields');
            return;
        }

        await API.createBundle(bundleData);

        alert('Bundle created successfully!');
        closeCreateBundleModal();
        loadActiveBundles();
        loadStageStats();

    } catch (error) {
        console.error('Failed to create bundle:', error);
        alert('Failed to create bundle: ' + error.message);
    }
}

// Open move bundle modal
async function openMoveBundleModal(bundleId) {
    try {
        const response = await API.getBundleDetails(bundleId);
        const bundle = response.data;

        document.getElementById('moveBundleId').value = bundleId;

        // Generate stage-specific fields
        const fieldsContainer = document.getElementById('stageSpecificFields');

        switch (bundle.current_stage_code) {
            case 'FABRIC_INSPECTION':
                fieldsContainer.innerHTML = `
                    <div class="form-group">
                        <label class="form-label">Defect Points (4-point system) *</label>
                        <input type="number" id="defectPoints" class="form-control" min="0" max="100" required>
                        <small>Maximum 24 points for pass</small>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Accepted Quantity</label>
                        <input type="number" id="acceptedQty" class="form-control" value="${bundle.bundle_quantity}">
                    </div>
                `;
                break;

            case 'CUT_PANEL_INSPECTION':
                fieldsContainer.innerHTML = `
                    <div class="form-group">
                        <label class="form-label">Total Panels *</label>
                        <input type="number" id="totalPanels" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Defect Count *</label>
                        <input type="number" id="defectCount" class="form-control" min="0" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Rework Quantity</label>
                        <input type="number" id="reworkQty" class="form-control" value="0">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Reject Quantity</label>
                        <input type="number" id="rejectQty" class="form-control" value="0">
                    </div>
                `;
                break;

            case 'FINAL_CHECKING':
                fieldsContainer.innerHTML = `
                    <div class="form-group">
                        <label class="form-label">Sample Size *</label>
                        <input type="number" id="sampleSize" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Defects Found *</label>
                        <input type="number" id="defectsFound" class="form-control" min="0" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">AQL Level</label>
                        <select id="aqlLevel" class="form-control">
                            <option value="1.0">1.0%</option>
                            <option value="1.5" selected>1.5%</option>
                            <option value="2.5">2.5%</option>
                        </select>
                    </div>
                `;
                break;

            case 'METAL_DETECTION':
                fieldsContainer.innerHTML = `
                    <div class="form-group">
                        <label class="form-label">Detector Reading</label>
                        <input type="number" id="detectorReading" class="form-control" step="0.1" value="0.0">
                    </div>
                    <div class="form-group">
                        <label class="form-check">
                            <input type="checkbox" id="hourlyTestPassed" checked>
                            <label>Hourly Test Passed</label>
                        </label>
                    </div>
                    <div class="form-group">
                        <label class="form-check">
                            <input type="checkbox" id="metalDetected">
                            <label style="color: #ef4444;">Metal Detected</label>
                        </label>
                    </div>
                `;
                break;

            case 'IRONING':
                fieldsContainer.innerHTML = `
                    <div class="form-group">
                        <label class="form-label">Moisture % *</label>
                        <input type="number" id="moisturePercent" class="form-control" step="0.1" min="0" max="100" required>
                        <small>Maximum 12% for pass</small>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Temperature (°C)</label>
                        <input type="number" id="temperature" class="form-control" value="150">
                    </div>
                `;
                break;

            default:
                fieldsContainer.innerHTML = '<p>No additional fields required for this stage.</p>';
        }

        document.getElementById('moveBundleModal').classList.add('active');

    } catch (error) {
        console.error('Failed to open move modal:', error);
        alert('Failed to load bundle details');
    }
}

// Close move bundle modal
function closeMoveBundleModal() {
    document.getElementById('moveBundleModal').classList.remove('active');
    document.getElementById('stageSpecificFields').innerHTML = '';
}

// Move bundle to next stage
async function moveBundle() {
    try {
        const bundleId = document.getElementById('moveBundleId').value;
        const response = await API.getBundleDetails(bundleId);
        const bundle = response.data;

        const stageData = {
            current_stage_code: bundle.current_stage_code,
            processed_by: 'OPERATOR-001'
        };

        // Add stage-specific data
        switch (bundle.current_stage_code) {
            case 'FABRIC_INSPECTION':
                stageData.defect_points = parseInt(document.getElementById('defectPoints').value);
                stageData.accepted_qty = parseInt(document.getElementById('acceptedQty').value);
                break;
            case 'CUT_PANEL_INSPECTION':
                stageData.total_panels = parseInt(document.getElementById('totalPanels').value);
                stageData.defect_count = parseInt(document.getElementById('defectCount').value);
                stageData.rework_qty = parseInt(document.getElementById('reworkQty').value);
                stageData.reject_qty = parseInt(document.getElementById('rejectQty').value);
                break;
            case 'FINAL_CHECKING':
                stageData.sample_size = parseInt(document.getElementById('sampleSize').value);
                stageData.defect_found = parseInt(document.getElementById('defectsFound').value);
                stageData.aql_level = parseFloat(document.getElementById('aqlLevel').value);
                break;
            case 'METAL_DETECTION':
                stageData.needle_detector_reading = parseFloat(document.getElementById('detectorReading').value);
                stageData.hourly_test_passed = document.getElementById('hourlyTestPassed').checked;
                stageData.metal_detected = document.getElementById('metalDetected').checked;
                break;
            case 'IRONING':
                stageData.moisture_percent = parseFloat(document.getElementById('moisturePercent').value);
                stageData.temperature_celsius = parseInt(document.getElementById('temperature').value);
                break;
        }

        await API.moveBundleToNextStage(bundle.id, stageData);

        alert('Bundle moved to next stage successfully!');
        closeMoveBundleModal();
        viewBundleDetails(bundleId);
        loadActiveBundles();
        loadStageStats();

    } catch (error) {
        console.error('Failed to move bundle:', error);
        alert('Failed to move bundle: ' + error.message);
    }
}

// Open scan bundle modal
function openScanBundleModal() {
    document.getElementById('scanBundleModal').classList.add('active');
}

// Close scan bundle modal
function closeScanBundleModal() {
    document.getElementById('scanBundleModal').classList.remove('active');
    document.getElementById('manualBundleId').value = '';
}

// Scan bundle
function scanBundle() {
    const bundleId = document.getElementById('manualBundleId').value;
    if (bundleId) {
        closeScanBundleModal();
        searchBundle(bundleId);
    }
}

// Print bundle label
function printBundleLabel(bundleId) {
    // Create a new window for printing
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
            <head>
                <title>Bundle Label - ${bundleId}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 20px; }
                    .label { 
                        border: 2px solid #000; 
                        padding: 20px; 
                        width: 300px; 
                        margin: 0 auto;
                        text-align: center;
                    }
                    .bundle-id { font-size: 24px; font-weight: bold; margin: 10px 0; }
                    .qr-code { font-size: 48px; margin: 20px 0; }
                </style>
            </head>
            <body>
                <div class="label">
                    <div class="qr-code">🔖</div>
                    <div class="bundle-id">${bundleId}</div>
                    <div>Garment ERP/MES</div>
                    <div style="margin-top: 10px; font-size: 12px;">${new Date().toLocaleDateString()}</div>
                </div>
                <script>
                    window.onload = function() { window.print(); window.close(); }
                </script>
            </body>
        </html>
    `);
    printWindow.document.close();
}

// Show error message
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

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    updateDateTime();
    setInterval(updateDateTime, 60000);
    initBundlesPage();

    // Filter change listeners
    document.getElementById('stageFilter').addEventListener('change', loadActiveBundles);
    document.getElementById('poFilter').addEventListener('change', loadActiveBundles);

    // Search on enter
    document.getElementById('bundleSearch').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchBundle();
    });
});