// frontend/js/sewing.js

let currentTab = 'lines';
let efficiencyChart;

// Initialize sewing page
async function initSewingPage() {
    try {
        await loadSewingStats();
        await loadProductionLines();
        await loadOperationsMaster();
        await loadOperators();
        await loadMachines();
        await loadRecentOperations();
        await loadDropdownOptions();
        initEfficiencyChart();
    } catch (error) {
        console.error('Failed to initialize sewing page:', error);
        showError('Failed to load sewing data');
    }
}

// Switch tabs
function switchTab(tab) {
    currentTab = tab;
    
    // Update button styles
    document.getElementById('tabLinesBtn').className = tab === 'lines' ? 'btn btn-primary' : 'btn';
    document.getElementById('tabOperationsBtn').className = tab === 'operations' ? 'btn btn-primary' : 'btn';
    document.getElementById('tabOperatorsBtn').className = tab === 'operators' ? 'btn btn-primary' : 'btn';
    document.getElementById('tabMachinesBtn').className = tab === 'machines' ? 'btn btn-primary' : 'btn';
    
    // Show/hide tabs
    document.getElementById('linesTab').style.display = tab === 'lines' ? 'block' : 'none';
    document.getElementById('operationsTab').style.display = tab === 'operations' ? 'block' : 'none';
    document.getElementById('operatorsTab').style.display = tab === 'operators' ? 'block' : 'none';
    document.getElementById('machinesTab').style.display = tab === 'machines' ? 'block' : 'none';
}

// Load sewing stats
async function loadSewingStats() {
    try {
        document.getElementById('activeLines').textContent = '3';
        document.getElementById('operatorsActive').textContent = '24';
        document.getElementById('todayOutput').textContent = '1,250';
        document.getElementById('avgCycleTime').textContent = '45s';
    } catch (error) {
        console.error('Error loading sewing stats:', error);
    }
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
                backgroundColor: ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6'],
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    title: {
                        display: true,
                        text: 'Efficiency %'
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
        document.getElementById('linesCount').textContent = `${linesData.length} lines`;
        
        tbody.innerHTML = linesData.map(line => `
            <tr>
                <td><strong>${line.line_id}</strong></td>
                <td>${line.line_name}</td>
                <td>${line.floor}</td>
                <td>${line.supervisor}</td>
                <td>${line.target_sam} min</td>
                <td>${line.current_load} pcs</td>
                <td>
                    <div style="display: flex; align-items: center; gap: 5px;">
                        <div class="progress" style="width: 80px;">
                            <div class="progress-bar" style="width: ${line.efficiency}%;"></div>
                        </div>
                        <span>${line.efficiency}%</span>
                    </div>
                </td>
                <td><span class="badge badge-success">${line.status}</span></td>
                <td>
                    <button class="btn btn-sm" onclick="viewLineDetails('${line.line_id}')">👁️</button>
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
            <tr>
                <td><strong>${op.operation_code}</strong></td>
                <td>${op.operation_name}</td>
                <td>${op.category}</td>
                <td>${op.sam_value} min</td>
                <td>${op.machine_type}</td>
                <td><span class="badge badge-info">${op.skill_level}</span></td>
                <td>
                    <button class="btn btn-sm" onclick="editOperation('${op.operation_code}')">✏️</button>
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
            <tr>
                <td><strong>${op.operator_id}</strong></td>
                <td>${op.name}</td>
                <td>${op.designation}</td>
                <td><span class="badge badge-info">${op.skill_level}</span></td>
                <td>${op.today_output} pcs</td>
                <td>${op.efficiency}%</td>
                <td><span class="badge badge-success">${op.status}</span></td>
                <td>
                    <button class="btn btn-sm" onclick="viewOperator('${op.operator_id}')">👁️</button>
                </td>
            </tr>
        `).join('');
        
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
            <tr>
                <td><strong>${machine.machine_code}</strong></td>
                <td>${machine.machine_name}</td>
                <td>${machine.type}</td>
                <td>${machine.model}</td>
                <td>
                    <span class="badge badge-${machine.status === 'ACTIVE' ? 'success' : 'warning'}">
                        ${machine.status}
                    </span>
                </td>
                <td>${machine.last_maintenance}</td>
                <td>
                    <button class="btn btn-sm" onclick="viewMachine('${machine.machine_code}')">👁️</button>
                </td>
            </tr>
        `).join('');
        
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
            <tr>
                <td><strong>${op.transaction_id}</strong></td>
                <td>${op.bundle_id}</td>
                <td>${op.operation}</td>
                <td>${op.operator}</td>
                <td>${op.output}</td>
                <td>${op.defects}</td>
                <td>${formatTime(op.time)}</td>
                <td><span class="badge badge-success">${op.status}</span></td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('Error loading recent operations:', error);
    }
}

// Load dropdown options
async function loadDropdownOptions() {
    try {
        // Lines dropdown
        const lineSelect = document.getElementById('loadingLine');
        lineSelect.innerHTML = '<option value="">Select Line</option>' + 
            '<option value="1">LINE-A - Assembly Line A</option>' +
            '<option value="2">LINE-B - Assembly Line B</option>' +
            '<option value="3">LINE-C - Premium Line C</option>';
        
        // PO dropdown
        const poSelect = document.getElementById('loadingPO');
        poSelect.innerHTML = '<option value="">Select PO</option>' + 
            '<option value="1">PO-2024-001</option>' +
            '<option value="2">PO-2024-002</option>';
        
        // Bundles dropdown
        const bundleSelect = document.getElementById('loadingBundles');
        bundleSelect.innerHTML = '<option value="1">BND-001</option>' +
            '<option value="2">BND-002</option>' +
            '<option value="3">BND-003</option>';
        
        // Operation dropdown for recording
        const opOperation = document.getElementById('opOperation');
        opOperation.innerHTML = '<option value="">Select Operation</option>' + 
            '<option value="1">SEW-01 - Shoulder Join</option>' +
            '<option value="2">SEW-02 - Sleeve Attach</option>' +
            '<option value="3">SEW-03 - Side Seam</option>';
        
        // Operator dropdown
        const opOperator = document.getElementById('opOperator');
        opOperator.innerHTML = '<option value="">Select Operator</option>' + 
            '<option value="OP-001">Rajesh Kumar</option>' +
            '<option value="OP-002">Priya Singh</option>' +
            '<option value="OP-003">Amit Patel</option>';
        
        // Machine dropdown
        const opMachine = document.getElementById('opMachine');
        opMachine.innerHTML = '<option value="">Select Machine</option>' + 
            '<option value="1">SNG-001 - Juki DDL-8700</option>' +
            '<option value="2">OVR-001 - Brother M-9523</option>';
        
        // Bundle for operation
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
    document.getElementById('lineLoadingModal').classList.add('active');
}

// Close line loading modal
function closeLineLoadingModal() {
    document.getElementById('lineLoadingModal').classList.remove('active');
    document.getElementById('lineLoadingForm').reset();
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
            alert('Please fill all required fields');
            return;
        }
        
        console.log('Loading line:', lineData);
        alert('Line loaded successfully!');
        closeLineLoadingModal();
        loadProductionLines();
        
    } catch (error) {
        console.error('Error loading line:', error);
        showError('Failed to load line');
    }
}

// Open operation modal
function openOperationModal() {
    document.getElementById('operationModal').classList.add('active');
}

// Close operation modal
function closeOperationModal() {
    document.getElementById('operationModal').classList.remove('active');
    document.getElementById('operationForm').reset();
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
            alert('Please fill all required fields');
            return;
        }
        
        console.log('Recording operation:', opData);
        alert('Sewing operation recorded successfully!');
        closeOperationModal();
        loadRecentOperations();
        loadSewingStats();
        
    } catch (error) {
        console.error('Error recording operation:', error);
        showError('Failed to record operation');
    }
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
    initSewingPage();
    
    // Efficiency date change
    document.getElementById('efficiencyDate').addEventListener('change', () => {
        initEfficiencyChart();
    });
});