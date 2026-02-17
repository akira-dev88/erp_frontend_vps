// frontend/js/bundles.js
let currentBundleId = null;
let stageFilterOptions = [];
let sizeMap = new Map();

// Initialize bundles page
async function initBundlesPage() {
    try {
        showLoading();
        await loadFilterOptions();
        await loadStageStats();
        await loadActiveBundles();
        setupSearchAndFilters();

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

// Show loading states
function showLoading() {
    const tbody = document.getElementById('bundlesBody');
    if (tbody) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" class="px-6 py-8">
                    <div class="flex items-center justify-center space-x-2">
                        <svg class="animate-spin h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24">
                            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span class="text-sm text-slate-500">Loading bundles...</span>
                    </div>
                </td>
            </tr>
        `;
    }
}

// Load filter options
async function loadFilterOptions() {
    try {
        const orders = await API.getOrders();
        const poFilter = document.getElementById('poFilter');
        const poSelect = document.getElementById('bundlePO');

        if (orders.data && orders.data.length > 0) {
            poFilter.innerHTML = '<option value="">All POs</option>' +
                orders.data.map(o => `<option value="${o.id}">${o.po_number}</option>`).join('');

            poSelect.innerHTML = '<option value="">Select PO</option>' +
                orders.data.map(o => `<option value="${o.id}">${o.po_number}</option>`).join('');
        }

        // Load sizes
        try {
            const sizeResponse = await API.getDefaultSizeScale();
            const sizeSelect = document.getElementById('bundleSize');

            if (sizeResponse.data && sizeResponse.data.length > 0) {
                sizeResponse.data.forEach(s => {
                    sizeMap.set(s.size_value, s.id);
                });

                sizeSelect.innerHTML = '<option value="">Select Size</option>' +
                    sizeResponse.data.map(s => `<option value="${s.size_value}">${s.size_value}</option>`).join('');
            } else {
                // Fallback sizes
                sizeMap.set('S', 1);
                sizeMap.set('M', 2);
                sizeMap.set('L', 3);
                sizeMap.set('XL', 4);

                sizeSelect.innerHTML = '<option value="">Select Size</option>' +
                    ['S', 'M', 'L', 'XL'].map(s => `<option value="${s}">${s}</option>`).join('');
            }
        } catch (error) {
            console.log('Size API not available, using fallback');
            sizeMap.set('S', 1);
            sizeMap.set('M', 2);
            sizeMap.set('L', 3);
            sizeMap.set('XL', 4);

            const sizeSelect = document.getElementById('bundleSize');
            sizeSelect.innerHTML = '<option value="">Select Size</option>' +
                ['S', 'M', 'L', 'XL'].map(s => `<option value="${s}">${s}</option>`).join('');
        }

        // Load shades
        try {
            const shadesResponse = await API.getShadeCodes();
            const shadeSelect = document.getElementById('bundleShade');

            if (shadesResponse.data && shadesResponse.data.length > 0) {
                shadeSelect.innerHTML = '<option value="">Select Shade</option>' +
                    shadesResponse.data.map(s => `<option value="${s.shade_code}">${s.shade_name}</option>`).join('');
            } else {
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
    const statsGrid = document.getElementById('stageStats');
    
    if (!stageFilterOptions.length) {
        statsGrid.innerHTML = `
            <div class="bg-white rounded-xl border border-slate-200 p-6 col-span-4">
                <p class="text-sm text-slate-500 text-center">No stage data available</p>
            </div>
        `;
        return;
    }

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

    const activeStats = bundlesAtStage.filter(s => s.count > 0);
    
    if (activeStats.length === 0) {
        statsGrid.innerHTML = `
            <div class="bg-white rounded-xl border border-slate-200 p-6 col-span-4">
                <div class="flex flex-col items-center justify-center">
                    <svg class="h-12 w-12 text-slate-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                    </svg>
                    <p class="text-sm text-slate-500">No active bundles</p>
                </div>
            </div>
        `;
        return;
    }

    const colors = ['indigo', 'emerald', 'amber', 'blue'];
    
    statsGrid.innerHTML = activeStats.slice(0, 4).map((stat, index) => `
        <div onclick="filterByStage('${stat.code}')" class="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-shadow cursor-pointer">
            <div class="flex items-center justify-between">
                <div>
                    <p class="text-sm font-medium text-slate-500">${stat.stage}</p>
                    <p class="text-2xl font-bold text-slate-900 mt-1">${stat.count}</p>
                    <p class="text-xs text-${colors[index % colors.length]}-600 mt-1">Active bundles</p>
                </div>
                <div class="h-12 w-12 bg-${colors[index % colors.length]}-50 rounded-lg flex items-center justify-center">
                    <svg class="h-6 w-6 text-${colors[index % colors.length]}-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                    </svg>
                </div>
            </div>
        </div>
    `).join('');
}

// Load active bundles
async function loadActiveBundles() {
    try {
        let bundles = [];
        const stageCode = document.getElementById('stageFilter').value;
        const poId = document.getElementById('poFilter').value;

        if (stageCode) {
            const data = await API.getBundlesAtStage(stageCode);
            bundles = data.data || [];
        } else {
            const stagePromises = stageFilterOptions.map(s =>
                API.getBundlesAtStage(s.stage_code).catch(() => ({ data: [] }))
            );
            const results = await Promise.all(stagePromises);
            bundles = results.flatMap(r => r.data || []);
        }

        if (poId) {
            bundles = bundles.filter(b => b.po_id == poId);
        }

        const tbody = document.getElementById('bundlesBody');

        if (!bundles || bundles.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" class="px-6 py-12 text-center">
                        <div class="flex flex-col items-center justify-center">
                            <svg class="h-12 w-12 text-slate-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                            </svg>
                            <p class="text-sm text-slate-500">No bundles found</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = bundles.map(bundle => `
            <tr class="hover:bg-slate-50 transition-colors group">
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${bundle.bundle_id}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${bundle.po_number || 'N/A'}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${bundle.size_value || bundle.size || 'N/A'}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${bundle.shade_code || 'N/A'}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${bundle.bundle_quantity || 0}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                        ${bundle.current_stage || bundle.stage_name || 'N/A'}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm ${bundle.age_days > 3 ? 'text-amber-600 font-medium' : 'text-slate-600'}">
                        ${bundle.age_days ? Math.round(bundle.age_days) : 0}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${bundle.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                        ${bundle.status || 'ACTIVE'}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <div class="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onclick="viewBundleDetails('${bundle.bundle_id}')" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="View Details">
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                        </button>
                        <button onclick="openMoveBundleModal('${bundle.bundle_id}')" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="Move to Next Stage">
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                            </svg>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading active bundles:', error);
        showError('Failed to load bundles');
    }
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
        showError('Please enter a Bundle ID');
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

        const detailsCard = document.getElementById('bundleDetailsCard');
        const content = document.getElementById('bundleDetailsContent');

        content.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div class="bg-slate-50 p-4 rounded-lg">
                    <p class="text-xs text-slate-500 mb-1">Bundle ID</p>
                    <p class="text-xl font-bold text-slate-900">${bundle.bundle_id}</p>
                </div>
                <div class="bg-slate-50 p-4 rounded-lg">
                    <p class="text-xs text-slate-500 mb-1">PO Number</p>
                    <p class="text-lg font-semibold text-slate-900">${bundle.po_number}</p>
                </div>
                <div class="bg-slate-50 p-4 rounded-lg">
                    <p class="text-xs text-slate-500 mb-1">Size / Shade</p>
                    <p class="text-lg font-semibold text-slate-900">${bundle.size_value} / ${bundle.shade_code}</p>
                </div>
                <div class="bg-slate-50 p-4 rounded-lg">
                    <p class="text-xs text-slate-500 mb-1">Quantity</p>
                    <p class="text-lg font-semibold text-slate-900">${bundle.bundle_quantity} pcs</p>
                </div>
                <div class="bg-slate-50 p-4 rounded-lg">
                    <p class="text-xs text-slate-500 mb-1">Current Stage</p>
                    <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800">
                        ${bundle.current_stage_name}
                    </span>
                </div>
                <div class="bg-slate-50 p-4 rounded-lg">
                    <p class="text-xs text-slate-500 mb-1">Status</p>
                    <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-emerald-100 text-emerald-800">
                        ${bundle.status}
                    </span>
                </div>
            </div>
            <div class="mt-6 flex flex-wrap gap-3">
                <button onclick="openMoveBundleModal('${bundle.bundle_id}')" class="inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors">
                    <svg class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                    Move to Next Stage
                </button>
                <button onclick="openReworkModal('${bundle.bundle_id}')" class="inline-flex items-center px-4 py-2 bg-amber-600 text-white text-sm font-medium rounded-lg hover:bg-amber-700 transition-colors">
                    <svg class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Mark as Rework
                </button>
                <button onclick="printBundleLabel('${bundle.bundle_id}')" class="inline-flex items-center px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors">
                    <svg class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                    </svg>
                    Print Label
                </button>
            </div>
        `;

        detailsCard.classList.remove('hidden');
        await loadBundleTimeline(bundle.id);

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
            timeline.innerHTML = history.map((item, index) => {
                const statusClass = item.validation_result ? 'success' : 
                                   item.validation_result === false ? 'error' : 'warning';
                
                return `
                    <div class="timeline-item ${statusClass}">
                        <div class="mb-1 text-xs text-slate-500">${new Date(item.processed_at).toLocaleString()}</div>
                        <div class="font-medium text-slate-900">${item.stage_name}</div>
                        <div class="text-sm text-slate-600 mt-1">
                            ${item.validation_result ? '✅ Passed' : '❌ Failed'} - ${item.validation_message || ''}
                        </div>
                        <div class="text-xs text-slate-400 mt-1">
                            Processed by: ${item.processed_by || 'System'}
                        </div>
                    </div>
                `;
            }).join('');

            timelineCard.classList.remove('hidden');
        } else {
            timelineCard.classList.add('hidden');
        }
    } catch (error) {
        console.error('Failed to load timeline:', error);
    }
}

// Hide bundle details
function hideBundleDetails() {
    document.getElementById('bundleDetailsCard').classList.add('hidden');
    document.getElementById('timelineCard').classList.add('hidden');
    window.history.pushState({}, '', window.location.pathname);
}

// Open create bundle modal
function openCreateBundleModal() {
    const modal = document.getElementById('createBundleModal');
    const modalContent = document.getElementById('createBundleModalContent');
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close create bundle modal
function closeCreateBundleModal() {
    const modal = document.getElementById('createBundleModal');
    const modalContent = document.getElementById('createBundleModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('createBundleForm').reset();
    }, 300);
}

// Create bundle
async function createBundle() {
    try {
        const poId = document.getElementById('bundlePO').value;
        const sizeValue = document.getElementById('bundleSize').value;
        const shadeCode = document.getElementById('bundleShade').value;
        const bundleQuantity = document.getElementById('bundleQuantity').value;
        const currentStage = document.getElementById('bundleStage').value;

        if (!poId || !sizeValue || !shadeCode || !bundleQuantity) {
            showError('Please fill all required fields');
            return;
        }

        const sizeId = sizeMap.get(sizeValue);
        if (!sizeId) {
            showError('Invalid size selected');
            return;
        }

        const qty = parseInt(bundleQuantity);
        if (qty !== 25 && qty !== 50) {
            showError('Bundle quantity must be either 25 or 50 pieces');
            return;
        }

        const orders = await API.getOrders();
        const selectedOrder = orders.data.find(o => o.id == poId);
        if (!selectedOrder) {
            showError('Selected PO not found');
            return;
        }

        const bundleData = {
            po_id: parseInt(poId),
            style_id: selectedOrder.style_id,
            size_id: sizeId,
            shade_code: shadeCode,
            bundle_quantity: qty,
            current_stage_code: currentStage || 'FABRIC_INWARD'
        };

        const response = await API.createBundle(bundleData);

        if (response.success) {
            showSuccess('Bundle created successfully!');
            closeCreateBundleModal();
            loadActiveBundles();
            loadStageStats();
        } else {
            showError('Failed to create bundle: ' + (response.message || 'Unknown error'));
        }

    } catch (error) {
        console.error('Failed to create bundle:', error);
        showError('Failed to create bundle: ' + error.message);
    }
}

// Open move bundle modal
async function openMoveBundleModal(bundleId) {
    try {
        const response = await API.getBundleDetails(bundleId);
        const bundle = response.data;

        document.getElementById('moveBundleId').value = bundleId;

        const fieldsContainer = document.getElementById('stageSpecificFields');
        fieldsContainer.innerHTML = ''; // Clear previous fields

        const stageConfigs = {
            'FABRIC_INSPECTION': `
                <div class="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                    <div class="flex items-center space-x-2">
                        <svg class="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span class="text-sm text-blue-700">Maximum 24 points for pass</span>
                    </div>
                </div>
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">Defect Points (4-point system) *</label>
                    <input type="number" id="defectPoints" class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" min="0" max="100" required>
                </div>
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">Accepted Quantity</label>
                    <input type="number" id="acceptedQty" class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" value="${bundle.bundle_quantity}">
                </div>
            `,
            'CUT_PANEL_INSPECTION': `
                <div class="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                    <div class="flex items-center space-x-2">
                        <svg class="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span class="text-sm text-blue-700">Defect rate &lt;2%: APPROVED, &lt;5%: REWORK, &gt;5%: REJECTED</span>
                    </div>
                </div>
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">Total Panels *</label>
                    <input type="number" id="totalPanels" class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" required>
                </div>
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">Defect Count *</label>
                    <input type="number" id="defectCount" class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" min="0" required>
                </div>
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Rework Quantity</label>
                        <input type="number" id="reworkQty" class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" value="0">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Reject Quantity</label>
                        <input type="number" id="rejectQty" class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" value="0">
                    </div>
                </div>
            `,
            'FINAL_CHECKING': `
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">Sample Size *</label>
                    <input type="number" id="sampleSize" class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" required>
                </div>
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">Defects Found *</label>
                    <input type="number" id="defectsFound" class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" min="0" required>
                </div>
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">AQL Level</label>
                    <select id="aqlLevel" class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                        <option value="1.0">1.0%</option>
                        <option value="1.5" selected>1.5%</option>
                        <option value="2.5">2.5%</option>
                    </select>
                </div>
            `,
            'METAL_DETECTION': `
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">Detector Reading</label>
                    <input type="number" id="detectorReading" class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" step="0.1" value="0.0">
                </div>
                <div class="flex items-center space-x-2">
                    <input type="checkbox" id="hourlyTestPassed" class="h-4 w-4 text-indigo-600 border-slate-200 rounded focus:ring-indigo-500" checked>
                    <label for="hourlyTestPassed" class="text-sm text-slate-700">Hourly Test Passed</label>
                </div>
                <div class="flex items-center space-x-2">
                    <input type="checkbox" id="metalDetected" class="h-4 w-4 text-red-600 border-slate-200 rounded focus:ring-red-500">
                    <label for="metalDetected" class="text-sm text-red-600">Metal Detected</label>
                </div>
            `,
            'IRONING': `
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">Moisture % *</label>
                    <input type="number" id="moisturePercent" class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" step="0.1" min="0" max="100" required>
                    <p class="text-xs text-slate-500 mt-1">Maximum 12% for pass</p>
                </div>
                <div>
                    <label class="block text-sm font-medium text-slate-700 mb-1">Temperature (°C)</label>
                    <input type="number" id="temperature" class="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" value="150">
                </div>
            `
        };

        if (stageConfigs[bundle.current_stage_code]) {
            fieldsContainer.innerHTML = stageConfigs[bundle.current_stage_code];
        } else {
            fieldsContainer.innerHTML = '<p class="text-sm text-slate-500">No additional fields required for this stage.</p>';
        }

        const modal = document.getElementById('moveBundleModal');
        const modalContent = document.getElementById('moveBundleModalContent');
        
        modal.classList.remove('hidden');
        setTimeout(() => {
            modalContent.classList.remove('opacity-0', 'scale-95');
            modalContent.classList.add('opacity-100', 'scale-100');
        }, 10);

    } catch (error) {
        console.error('Failed to open move modal:', error);
        showError('Failed to load bundle details');
    }
}

// Close move bundle modal
function closeMoveBundleModal() {
    const modal = document.getElementById('moveBundleModal');
    const modalContent = document.getElementById('moveBundleModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('stageSpecificFields').innerHTML = '';
    }, 300);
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

        showSuccess('Bundle moved to next stage successfully!');
        closeMoveBundleModal();
        viewBundleDetails(bundleId);
        loadActiveBundles();
        loadStageStats();

    } catch (error) {
        console.error('Failed to move bundle:', error);
        showError('Failed to move bundle: ' + error.message);
    }
}

// Open scan bundle modal
function openScanBundleModal() {
    const modal = document.getElementById('scanBundleModal');
    const modalContent = document.getElementById('scanBundleModalContent');
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close scan bundle modal
function closeScanBundleModal() {
    const modal = document.getElementById('scanBundleModal');
    const modalContent = document.getElementById('scanBundleModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('manualBundleId').value = '';
    }, 300);
}

// Scan bundle
function scanBundle() {
    const bundleId = document.getElementById('manualBundleId').value;
    if (bundleId) {
        closeScanBundleModal();
        searchBundle(bundleId);
    } else {
        showError('Please enter a Bundle ID');
    }
}

// Open rework modal
function openReworkModal(bundleId) {
    showSuccess('Rework functionality coming soon');
}

// Print bundle label
function printBundleLabel(bundleId) {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
            <head>
                <title>Bundle Label - ${bundleId}</title>
                <style>
                    body { font-family: 'Inter', sans-serif; padding: 20px; background: #f8fafc; }
                    .label { 
                        border: 2px solid #1e293b; 
                        padding: 24px; 
                        width: 300px; 
                        margin: 0 auto;
                        text-align: center;
                        background: white;
                        border-radius: 12px;
                        box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
                    }
                    .bundle-id { font-size: 24px; font-weight: bold; margin: 10px 0; color: #0f172a; }
                    .qr-code { font-size: 64px; margin: 20px 0; }
                    .company { font-size: 14px; color: #64748b; margin-bottom: 10px; }
                    .date { font-size: 12px; color: #94a3b8; }
                </style>
            </head>
            <body>
                <div class="label">
                    <div class="qr-code">🔖</div>
                    <div class="bundle-id">${bundleId}</div>
                    <div class="company">Garment ERP/MES</div>
                    <div class="date">${new Date().toLocaleDateString()}</div>
                </div>
                <script>
                    window.onload = function() { 
                        setTimeout(() => {
                            window.print(); 
                            window.close();
                        }, 500);
                    }
                <\/script>
            </body>
        </html>
    `);
    printWindow.document.close();
}

// Setup search and filters
function setupSearchAndFilters() {
    const stageFilter = document.getElementById('stageFilter');
    const poFilter = document.getElementById('poFilter');

    if (stageFilter) {
        stageFilter.addEventListener('change', loadActiveBundles);
    }
    if (poFilter) {
        poFilter.addEventListener('change', loadActiveBundles);
    }

    const bundleSearch = document.getElementById('bundleSearch');
    if (bundleSearch) {
        bundleSearch.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') searchBundle();
        });
    }
}

// Show error message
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

// Update date/time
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
    initBundlesPage();
});