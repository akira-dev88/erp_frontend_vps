// frontend/js/fabric.js
let currentTab = 'inward';
let originalData = {
    inward: [],
    catalog: [],
    suppliers: []
};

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
    
    // Clear search input when switching tabs
    const searchInput = document.querySelector(`input[data-tab="${tab}"]`);
    if (searchInput) {
        searchInput.value = '';
    }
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
    if (!element) return;
    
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
        originalData.inward = [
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
            },
            {
                grn_number: 'GRN-20240213004',
                supplier_name: 'Arvind Mills',
                invoice_no: 'INV-004',
                roll_id: 'R-004',
                fabric_name: 'Cotton Canvas',
                shade_name: 'White',
                gsm: 200,
                quantity_mtrs: 600,
                status: 'RELAXED',
                received_date: new Date(Date.now() - 259200000).toISOString()
            },
            {
                grn_number: 'GRN-20240212005',
                supplier_name: 'Raymond',
                invoice_no: 'INV-005',
                roll_id: 'R-005',
                fabric_name: 'Wool Blend',
                shade_name: 'Charcoal',
                gsm: 280,
                quantity_mtrs: 350,
                status: 'REJECTED',
                received_date: new Date(Date.now() - 345600000).toISOString()
            }
        ];
        
        renderInwardTable(originalData.inward);
        
    } catch (error) {
        console.error('Error loading fabric inward:', error);
        showError('Failed to load fabric inward data');
    }
}

// Render inward table
function renderInwardTable(data) {
    const tbody = document.getElementById('inwardBody');
    const countSpan = document.getElementById('inwardCount');
    
    countSpan.textContent = `${data.length} entries`;
    
    if (data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="11" class="px-6 py-8 text-center text-sm text-slate-500">
                    No matching records found
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = data.map(item => `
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
}

// Load fabric catalog
async function loadFabricCatalog() {
    try {
        originalData.catalog = [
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
            },
            {
                fabric_code: 'WOL-001',
                fabric_name: 'Wool Blend',
                composition: '80% Wool, 20% Polyester',
                gsm_min: 250,
                gsm_max: 350,
                width_min: 58,
                width_max: 62,
                shrinkage: 2.0,
                status: 'ACTIVE'
            },
            {
                fabric_code: 'DEN-001',
                fabric_name: 'Denim',
                composition: '100% Cotton',
                gsm_min: 300,
                gsm_max: 450,
                width_min: 56,
                width_max: 64,
                shrinkage: 5.0,
                status: 'ACTIVE'
            }
        ];
        
        renderCatalogTable(originalData.catalog);
        
    } catch (error) {
        console.error('Error loading fabric catalog:', error);
    }
}

// Render catalog table
function renderCatalogTable(data) {
    const tbody = document.getElementById('catalogBody');
    
    if (data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="px-6 py-8 text-center text-sm text-slate-500">
                    No matching records found
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = data.map(item => `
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
}

// Load suppliers
async function loadSuppliers() {
    try {
        originalData.suppliers = [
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
            },
            {
                supplier_code: 'SIL-001',
                supplier_name: 'SIL Textiles',
                contact_person: 'Suresh Iyer',
                email: 'suresh@siltextiles.com',
                phone: '+91 9876543213',
                gst_number: '27AAACA1234A1Z8',
                status: 'ACTIVE'
            },
            {
                supplier_code: 'BOM-001',
                supplier_name: 'Bombay Dyeing',
                contact_person: 'Meera Nair',
                email: 'meera@bombaydyeing.com',
                phone: '+91 9876543214',
                gst_number: '27AAACA1234A1Z9',
                status: 'INACTIVE'
            }
        ];
        
        renderSuppliersTable(originalData.suppliers);
        
        // Populate supplier dropdown in modal
        const supplierSelect = document.getElementById('supplierId');
        supplierSelect.innerHTML = '<option value="">Select Supplier</option>' + 
            originalData.suppliers
                .filter(s => s.status === 'ACTIVE')
                .map(s => `<option value="${s.supplier_code}">${s.supplier_name}</option>`)
                .join('');
            
    } catch (error) {
        console.error('Error loading suppliers:', error);
    }
}

// Render suppliers table
function renderSuppliersTable(data) {
    const tbody = document.getElementById('suppliersBody');
    
    if (data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="px-6 py-8 text-center text-sm text-slate-500">
                    No matching records found
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = data.map(item => `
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
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${item.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'}">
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
}

// Load fabrics for dropdown
function loadFabrics() {
    const fabricSelect = document.getElementById('fabricCode');
    fabricSelect.innerHTML = '<option value="">Select Fabric</option>' + 
        '<option value="1">Cotton Canvas</option>' +
        '<option value="2">Polyester</option>' +
        '<option value="3">Linen Blend</option>' +
        '<option value="4">Wool Blend</option>' +
        '<option value="5">Denim</option>';
}

// Load shades for dropdown
function loadShades() {
    const shadeSelect = document.getElementById('shadeCode');
    shadeSelect.innerHTML = '<option value="">Select Shade</option>' + 
        '<option value="BLK-01">Jet Black</option>' +
        '<option value="WHT-01">Pure White</option>' +
        '<option value="NVY-01">Navy Blue</option>' +
        '<option value="BGE-01">Beige</option>' +
        '<option value="CHR-01">Charcoal</option>';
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

// ============= SEARCH FUNCTIONALITY =============

// Setup search and filters
function setupSearchAndFilters() {
    const tabs = ['inward', 'catalog', 'suppliers'];
    
    tabs.forEach(tab => {
        // Find the header container for each tab
        const tabContent = document.getElementById(`${tab}Tab`);
        if (!tabContent) return;
        
        const headerDiv = tabContent.querySelector('.bg-white .flex.items-center.justify-between');
        if (!headerDiv) return;
        
        // Create search container
        const searchContainer = document.createElement('div');
        searchContainer.className = 'flex items-center space-x-2';
        
        // Create search input
        const searchInput = document.createElement('input');
        searchInput.type = 'text';
        searchInput.placeholder = `Search ${tab}...`;
        searchInput.className = 'px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64';
        searchInput.setAttribute('data-tab', tab);
        
        // Create clear button (initially hidden)
        const clearButton = document.createElement('button');
        clearButton.className = 'p-2 text-slate-400 hover:text-slate-600 hidden';
        clearButton.innerHTML = `
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
        `;
        clearButton.onclick = () => {
            searchInput.value = '';
            clearButton.classList.add('hidden');
            filterTable(tab, '');
        };
        
        // Add event listener for search
        searchInput.addEventListener('input', (e) => {
            const value = e.target.value;
            filterTable(tab, value);
            
            // Show/hide clear button
            if (value.length > 0) {
                clearButton.classList.remove('hidden');
            } else {
                clearButton.classList.add('hidden');
            }
        });
        
        // Add debounce for better performance
        let debounceTimer;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                filterTable(tab, e.target.value);
            }, 300);
        });
        
        searchContainer.appendChild(searchInput);
        searchContainer.appendChild(clearButton);
        
        // Add search container to header
        headerDiv.appendChild(searchContainer);
    });
    
    // Add search stats display
    addSearchStats();
}

// Add search stats display
function addSearchStats() {
    const tabs = ['inward', 'catalog', 'suppliers'];
    
    tabs.forEach(tab => {
        const tabContent = document.getElementById(`${tab}Tab`);
        if (!tabContent) return;
        
        const countSpan = document.getElementById(tab === 'inward' ? 'inwardCount' : 
                                                tab === 'catalog' ? null : null);
        
        // Create stats container if needed
        if (tab === 'catalog' || tab === 'suppliers') {
            const headerDiv = tabContent.querySelector('.bg-white .flex.items-center.justify-between');
            if (headerDiv) {
                const statsSpan = document.createElement('span');
                statsSpan.id = `${tab}Count`;
                statsSpan.className = 'text-sm text-slate-600';
                statsSpan.textContent = `${originalData[tab]?.length || 0} records`;
                
                // Check if already exists
                if (!document.getElementById(`${tab}Count`)) {
                    headerDiv.querySelector('h2').nextSibling?.remove();
                    headerDiv.querySelector('h2').insertAdjacentElement('afterend', statsSpan);
                }
            }
        }
    });
}

// Filter table based on search term
function filterTable(tab, searchTerm) {
    const term = searchTerm.toLowerCase().trim();
    
    if (!originalData[tab]) return;
    
    if (term === '') {
        // Show all records
        switch(tab) {
            case 'inward':
                renderInwardTable(originalData.inward);
                break;
            case 'catalog':
                renderCatalogTable(originalData.catalog);
                break;
            case 'suppliers':
                renderSuppliersTable(originalData.suppliers);
                break;
        }
        return;
    }
    
    // Filter records based on search term
    const filteredData = originalData[tab].filter(item => {
        const searchableText = getSearchableText(item, tab).toLowerCase();
        return searchableText.includes(term);
    });
    
    // Render filtered data
    switch(tab) {
        case 'inward':
            renderInwardTable(filteredData);
            break;
        case 'catalog':
            renderCatalogTable(filteredData);
            break;
        case 'suppliers':
            renderSuppliersTable(filteredData);
            break;
    }
}

// Get searchable text from item based on tab
function getSearchableText(item, tab) {
    switch(tab) {
        case 'inward':
            return `${item.grn_number} ${item.supplier_name} ${item.invoice_no} ${item.roll_id} ${item.fabric_name} ${item.shade_name} ${item.status}`;
        case 'catalog':
            return `${item.fabric_code} ${item.fabric_name} ${item.composition} ${item.status}`;
        case 'suppliers':
            return `${item.supplier_code} ${item.supplier_name} ${item.contact_person} ${item.email} ${item.phone} ${item.gst_number} ${item.status}`;
        default:
            return '';
    }
}

// ============= MODAL FUNCTIONS =============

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
        
        // Add to original data
        const newEntry = {
            grn_number: `GRN-${new Date().toISOString().slice(0,10).replace(/-/g,'')}${String(originalData.inward.length + 1).padStart(3,'0')}`,
            supplier_name: document.getElementById('supplierId').selectedOptions[0].text,
            invoice_no: formData.invoice_no,
            roll_id: formData.roll_id,
            fabric_name: document.getElementById('fabricCode').selectedOptions[0].text,
            shade_name: document.getElementById('shadeCode').selectedOptions[0].text,
            gsm: formData.gsm,
            quantity_mtrs: formData.quantity_mtrs,
            status: 'PENDING_INSPECTION',
            received_date: new Date().toISOString()
        };
        
        originalData.inward.unshift(newEntry);
        renderInwardTable(originalData.inward);
        
        showSuccess('Fabric inward entry created successfully!');
        closeFabricInwardModal();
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
    
    // Find the entry to set default accepted quantity
    const entry = originalData.inward.find(item => item.grn_number === grnNumber);
    if (entry) {
        document.getElementById('acceptedQty').value = entry.quantity_mtrs;
        document.getElementById('rejectedQty').value = 0;
    }
    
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
        const grnNumber = document.getElementById('inspectionFabricInwardId').value;
        
        if (defectPoints < 0) {
            showError('Defect points cannot be negative');
            return;
        }
        
        if (acceptedQty + rejectedQty <= 0) {
            showError('Total quantity must be positive');
            return;
        }
        
        let grade = 'A';
        let status = '';
        
        if (defectPoints > 24) {
            grade = 'C';
            status = 'REJECTED';
        } else if (defectPoints > 16) {
            grade = 'B';
            status = 'INSPECTED';
        } else {
            grade = 'A';
            status = 'INSPECTED';
        }
        
        // Update the entry status
        const entry = originalData.inward.find(item => item.grn_number === grnNumber);
        if (entry) {
            entry.status = status;
            renderInwardTable(originalData.inward);
        }
        
        const result = defectPoints <= 24 ? 'PASSED' : 'FAILED';
        showSuccess(`Inspection completed: ${result} (Grade: ${grade})`);
        closeFabricInspectionModal();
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
    document.getElementById('relaxationInspectionId').value = grnNumber;
    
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
    const grnNumber = document.getElementById('relaxationInspectionId').value;
    
    // Update the entry status
    const entry = originalData.inward.find(item => item.grn_number === grnNumber);
    if (entry) {
        entry.status = 'RELAXING';
        renderInwardTable(originalData.inward);
    }
    
    showSuccess('Fabric relaxation started. It will be ready for cutting in 24 hours.');
    closeRelaxationModal();
    loadFabricStats();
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