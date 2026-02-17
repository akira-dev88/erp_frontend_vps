// frontend/js/sewing.js
let currentTab = 'lines';
let efficiencyChart;

// Initialize sewing page
async function initSewingPage() {
    try {
        showLoading();
        await Promise.all([
            loadSewingStats(),
            loadProductionLines(),
            loadOperationsMaster(),
            loadOperators(),
            loadMachines(),
            loadRecentOperations(),
            loadDropdownOptions()
        ]);
        initEfficiencyChart();
        setupSearchAndFilters();
    } catch (error) {
        console.error('Failed to initialize sewing page:', error);
        showError('Failed to load sewing data');
    }
}

// Show loading states
function showLoading() {
    const tables = ['linesBody', 'operationsBody', 'operatorsBody', 'machinesBody', 'recentOperationsBody'];
    tables.forEach(tableId => {
        const tbody = document.getElementById(tableId);
        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" class="px-6 py-8">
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
    
    const tabs = ['lines', 'operations', 'operators', 'machines'];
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

// Load sewing stats with animation
async function loadSewingStats() {
    try {
        animateNumber('activeLines', 3);
        animateNumber('operatorsActive', 24);
        document.getElementById('todayOutput').textContent = '1,250';
        document.getElementById('avgCycleTime').textContent = '45s';
    } catch (error) {
        console.error('Error loading sewing stats:', error);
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

// Initialize efficiency chart
function initEfficiencyChart() {
    const ctx = document.getElementById('efficiencyChart').getContext('2d');
    
    if (efficiencyChart) {
        efficiencyChart.destroy();
    }
    
    efficiencyChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Line A', 'Line B', 'Line C', 'Line D'],
            datasets: [{
                label: 'Efficiency %',
                data: [85, 92, 78, 88],
                backgroundColor: ['#4f46e5', '#10b981', '#f59e0b', '#8b5cf6'],
                borderRadius: 8,
                barPercentage: 0.6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: '#1e293b',
                    titleColor: '#f8fafc',
                    bodyColor: '#cbd5e1',
                    padding: 12,
                    cornerRadius: 8,
                    callbacks: {
                        label: function(context) {
                            return `Efficiency: ${context.raw}%`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    grid: {
                        color: '#e2e8f0',
                        drawBorder: false
                    },
                    title: {
                        display: true,
                        text: 'Efficiency %',
                        color: '#64748b',
                        font: {
                            size: 12,
                            weight: '500'
                        }
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// Load production lines
async function loadProductionLines() {
    try {
        const linesData = [
            {
                line_id: 'LINE-A',
                line_name: 'Assembly Line A',
                floor: 'Ground Floor',
                supervisor: 'Rajesh Kumar',
                target_sam: 15.5,
                current_load: 450,
                efficiency: 85,
                status: 'ACTIVE'
            },
            {
                line_id: 'LINE-B',
                line_name: 'Assembly Line B',
                floor: 'Ground Floor',
                supervisor: 'Suresh Patel',
                target_sam: 15.5,
                current_load: 500,
                efficiency: 92,
                status: 'ACTIVE'
            },
            {
                line_id: 'LINE-C',
                line_name: 'Premium Line C',
                floor: 'First Floor',
                supervisor: 'Amit Shah',
                target_sam: 18.2,
                current_load: 380,
                efficiency: 78,
                status: 'ACTIVE'
            }
        ];
        
        const tbody = document.getElementById('linesBody');
        const countSpan = document.getElementById('linesCount');
        
        countSpan.textContent = `${linesData.length} lines`;
        
        tbody.innerHTML = linesData.map(line => `
            <tr class="hover:bg-slate-50 transition-colors group">
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${line.line_id}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${line.line_name}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${line.floor}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${line.supervisor}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${line.target_sam} min</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${line.current_load} pcs</span>
                </td>
                <td class="px-6 py-4">
                    <div class="flex items-center space-x-2">
                        <div class="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div class="h-full bg-indigo-600 rounded-full" style="width: ${line.efficiency}%;"></div>
                        </div>
                        <span class="text-xs font-medium ${line.efficiency >= 85 ? 'text-emerald-600' : line.efficiency >= 75 ? 'text-amber-600' : 'text-red-600'}">
                            ${line.efficiency}%
                        </span>
                    </div>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                        ${line.status}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <div class="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onclick="viewLineDetails('${line.line_id}')" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="View Details">
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('Error loading production lines:', error);
    }
}

// Load operations master
async function loadOperationsMaster() {
    try {
        const operationsData = [
            {
                operation_code: 'SEW-01',
                operation_name: 'Shoulder Join',
                category: 'SEWING',
                sam_value: 0.8,
                machine_type: 'Overlock',
                skill_level: 'Junior'
            },
            {
                operation_code: 'SEW-02',
                operation_name: 'Sleeve Attach',
                category: 'SEWING',
                sam_value: 1.2,
                machine_type: 'Lockstitch',
                skill_level: 'Senior'
            },
            {
                operation_code: 'SEW-03',
                operation_name: 'Side Seam',
                category: 'SEWING',
                sam_value: 1.5,
                machine_type: 'Overlock',
                skill_level: 'Junior'
            },
            {
                operation_code: 'SEW-04',
                operation_name: 'Neck Rib Attach',
                category: 'SEWING',
                sam_value: 1.1,
                machine_type: 'Coverstitch',
                skill_level: 'Senior'
            }
        ];
        
        const tbody = document.getElementById('operationsBody');
        
        tbody.innerHTML = operationsData.map(op => `
            <tr class="hover:bg-slate-50 transition-colors group">
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${op.operation_code}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${op.operation_name}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${op.category}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${op.sam_value} min</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${op.machine_type}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                        ${op.skill_level}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <div class="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onclick="editOperation('${op.operation_code}')" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="Edit">
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('Error loading operations master:', error);
    }
}

// Load operators
async function loadOperators() {
    try {
        const operatorsData = [
            {
                operator_id: 'OP-001',
                name: 'Rajesh Kumar',
                designation: 'Senior Tailor',
                skill_level: 'Senior',
                today_output: 85,
                efficiency: 92,
                status: 'ACTIVE'
            },
            {
                operator_id: 'OP-002',
                name: 'Priya Singh',
                designation: 'Tailor',
                skill_level: 'Junior',
                today_output: 72,
                efficiency: 88,
                status: 'ACTIVE'
            },
            {
                operator_id: 'OP-003',
                name: 'Amit Patel',
                designation: 'Master Tailor',
                skill_level: 'Master',
                today_output: 98,
                efficiency: 96,
                status: 'ACTIVE'
            }
        ];
        
        const tbody = document.getElementById('operatorsBody');
        
        tbody.innerHTML = operatorsData.map(op => `
            <tr class="hover:bg-slate-50 transition-colors group">
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${op.operator_id}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${op.name}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${op.designation}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${op.skill_level === 'Master' ? 'bg-purple-100 text-purple-800' : op.skill_level === 'Senior' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-800'}">
                        ${op.skill_level}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${op.today_output} pcs</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm ${op.efficiency >= 90 ? 'text-emerald-600 font-medium' : 'text-slate-600'}">
                        ${op.efficiency}%
                    </span>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                        ${op.status}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <div class="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onclick="viewOperator('${op.operator_id}')" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="View Details">
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                        </button>
                    </div>
                </td>
            </tr>
        `).join();
        
    } catch (error) {
        console.error('Error loading operators:', error);
    }
}

// Load machines
async function loadMachines() {
    try {
        const machinesData = [
            {
                machine_code: 'SNG-001',
                machine_name: 'Single Needle Lockstitch',
                type: 'SEWING',
                model: 'Juki DDL-8700',
                status: 'ACTIVE',
                last_maintenance: '2024-01-15'
            },
            {
                machine_code: 'OVR-001',
                machine_name: 'Overlock Machine',
                type: 'SEWING',
                model: 'Brother M-9523',
                status: 'ACTIVE',
                last_maintenance: '2024-01-20'
            },
            {
                machine_code: 'CVS-001',
                machine_name: 'Coverstitch Machine',
                type: 'SEWING',
                model: 'Juki MF-7523',
                status: 'MAINTENANCE',
                last_maintenance: '2024-02-01'
            }
        ];
        
        const tbody = document.getElementById('machinesBody');
        
        tbody.innerHTML = machinesData.map(machine => `
            <tr class="hover:bg-slate-50 transition-colors group">
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${machine.machine_code}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${machine.machine_name}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${machine.type}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${machine.model}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${machine.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
                        ${machine.status}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${formatDate(machine.last_maintenance)}</span>
                </td>
                <td class="px-6 py-4">
                    <div class="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onclick="viewMachine('${machine.machine_code}')" class="p-1 text-slate-400 hover:text-indigo-600 transition-colors" title="View Details">
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                        </button>
                    </div>
                </td>
            </tr>
        `).join();
        
    } catch (error) {
        console.error('Error loading machines:', error);
    }
}

// Load recent operations
async function loadRecentOperations() {
    try {
        const operationsData = [
            {
                transaction_id: 'SEW-001',
                bundle_id: 'BND-001',
                operation: 'Shoulder Join',
                operator: 'Rajesh Kumar',
                output: 50,
                defects: 1,
                time: new Date().toISOString(),
                status: 'COMPLETED'
            },
            {
                transaction_id: 'SEW-002',
                bundle_id: 'BND-001',
                operation: 'Sleeve Attach',
                operator: 'Priya Singh',
                output: 48,
                defects: 2,
                time: new Date().toISOString(),
                status: 'COMPLETED'
            }
        ];
        
        const tbody = document.getElementById('recentOperationsBody');
        
        tbody.innerHTML = operationsData.map(op => `
            <tr class="hover:bg-slate-50 transition-colors">
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${op.transaction_id}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${op.bundle_id}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${op.operation}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${op.operator}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm font-medium text-slate-900">${op.output}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm ${op.defects > 0 ? 'text-red-600' : 'text-slate-600'}">
                        ${op.defects}
                    </span>
                </td>
                <td class="px-6 py-4">
                    <span class="text-sm text-slate-600">${formatTime(op.time)}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                        ${op.status}
                    </span>
                </td>
            </tr>
        `).join();
        
    } catch (error) {
        console.error('Error loading recent operations:', error);
    }
}

// Load dropdown options
async function loadDropdownOptions() {
    try {
        const lineSelect = document.getElementById('loadingLine');
        lineSelect.innerHTML = '<option value="">Select Line</option>' + 
            '<option value="1">LINE-A - Assembly Line A</option>' +
            '<option value="2">LINE-B - Assembly Line B</option>' +
            '<option value="3">LINE-C - Premium Line C</option>';
        
        const poSelect = document.getElementById('loadingPO');
        poSelect.innerHTML = '<option value="">Select PO</option>' + 
            '<option value="1">PO-2024-001</option>' +
            '<option value="2">PO-2024-002</option>';
        
        const bundleSelect = document.getElementById('loadingBundles');
        bundleSelect.innerHTML = '<option value="1">BND-001</option>' +
            '<option value="2">BND-002</option>' +
            '<option value="3">BND-003</option>';
        
        const opOperation = document.getElementById('opOperation');
        opOperation.innerHTML = '<option value="">Select Operation</option>' + 
            '<option value="1">SEW-01 - Shoulder Join</option>' +
            '<option value="2">SEW-02 - Sleeve Attach</option>' +
            '<option value="3">SEW-03 - Side Seam</option>';
        
        const opOperator = document.getElementById('opOperator');
        opOperator.innerHTML = '<option value="">Select Operator</option>' + 
            '<option value="OP-001">Rajesh Kumar</option>' +
            '<option value="OP-002">Priya Singh</option>' +
            '<option value="OP-003">Amit Patel</option>';
        
        const opMachine = document.getElementById('opMachine');
        opMachine.innerHTML = '<option value="">Select Machine</option>' + 
            '<option value="1">SNG-001 - Juki DDL-8700</option>' +
            '<option value="2">OVR-001 - Brother M-9523</option>';
        
        const opBundle = document.getElementById('opBundle');
        opBundle.innerHTML = '<option value="">Select Bundle</option>' + 
            '<option value="1">BND-001</option>' +
            '<option value="2">BND-002</option>';
        
    } catch (error) {
        console.error('Error loading dropdown options:', error);
    }
}

// Open line loading modal
function openLineLoadingModal() {
    const modal = document.getElementById('lineLoadingModal');
    const modalContent = document.getElementById('lineLoadingModalContent');
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close line loading modal
function closeLineLoadingModal() {
    const modal = document.getElementById('lineLoadingModal');
    const modalContent = document.getElementById('lineLoadingModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('lineLoadingForm').reset();
    }, 300);
}

// Load line
async function loadLine() {
    try {
        const lineData = {
            line_id: parseInt(document.getElementById('loadingLine').value),
            po_id: parseInt(document.getElementById('loadingPO').value),
            bundle_ids: Array.from(document.getElementById('loadingBundles').selectedOptions).map(o => parseInt(o.value)),
            load_qty: parseInt(document.getElementById('loadQty').value),
            plan_qty: parseInt(document.getElementById('planQty').value),
            operator_count: parseInt(document.getElementById('operatorCount').value),
            target_output: document.getElementById('targetOutput').value ? parseInt(document.getElementById('targetOutput').value) : null
        };
        
        if (!lineData.line_id || !lineData.po_id || lineData.bundle_ids.length === 0 || 
            !lineData.load_qty || !lineData.plan_qty || !lineData.operator_count) {
            showError('Please fill all required fields');
            return;
        }
        
        showSuccess('Line loaded successfully!');
        closeLineLoadingModal();
        loadProductionLines();
        
    } catch (error) {
        console.error('Error loading line:', error);
        showError('Failed to load line');
    }
}

// Open operation modal
function openOperationModal() {
    const modal = document.getElementById('operationModal');
    const modalContent = document.getElementById('operationModalContent');
    
    modal.classList.remove('hidden');
    setTimeout(() => {
        modalContent.classList.remove('opacity-0', 'scale-95');
        modalContent.classList.add('opacity-100', 'scale-100');
    }, 10);
}

// Close operation modal
function closeOperationModal() {
    const modal = document.getElementById('operationModal');
    const modalContent = document.getElementById('operationModalContent');
    
    modalContent.classList.remove('opacity-100', 'scale-100');
    modalContent.classList.add('opacity-0', 'scale-95');
    
    setTimeout(() => {
        modal.classList.add('hidden');
        document.getElementById('operationForm').reset();
    }, 300);
}

// Record operation
async function recordOperation() {
    try {
        const opData = {
            bundle_id: parseInt(document.getElementById('opBundle').value),
            operation_id: parseInt(document.getElementById('opOperation').value),
            operator_id: document.getElementById('opOperator').value,
            machine_id: document.getElementById('opMachine').value || null,
            output_qty: parseInt(document.getElementById('opOutput').value),
            defect_qty: parseInt(document.getElementById('opDefects').value),
            rework_flag: document.getElementById('opReworkFlag').checked,
            cycle_time_seconds: document.getElementById('opCycleTime').value ? parseFloat(document.getElementById('opCycleTime').value) : null
        };
        
        if (!opData.bundle_id || !opData.operation_id || !opData.operator_id || !opData.output_qty) {
            showError('Please fill all required fields');
            return;
        }
        
        showSuccess('Sewing operation recorded successfully!');
        closeOperationModal();
        loadRecentOperations();
        loadSewingStats();
        
    } catch (error) {
        console.error('Error recording operation:', error);
        showError('Failed to record operation');
    }
}

// Setup search and filters
function setupSearchAndFilters() {
    const tabs = ['lines', 'operations', 'operators', 'machines'];
    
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
    const tableIds = {
        lines: 'linesBody',
        operations: 'operationsBody',
        operators: 'operatorsBody',
        machines: 'machinesBody'
    };
    
    const tbody = document.getElementById(tableIds[tab]);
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
function formatTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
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
    initSewingPage();
    
    document.getElementById('efficiencyDate')?.addEventListener('change', () => {
        initEfficiencyChart();
    });
});