// AI Assistant State
let aiAssistantOpen = false;

// Toggle AI Assistant panel
function toggleAIAssistant() {
    const panel = document.getElementById('aiAssistantPanel');
    const fabIcon = document.getElementById('fabIcon');

    if (aiAssistantOpen) {
        // Close panel
        panel.classList.add('hidden');
        panel.classList.remove('scale-100', 'opacity-100');
        panel.classList.add('scale-95', 'opacity-0');

        // Change icon back to chat
        fabIcon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />`;
    } else {
        // Open panel
        panel.classList.remove('hidden');
        setTimeout(() => {
            panel.classList.remove('scale-95', 'opacity-0');
            panel.classList.add('scale-100', 'opacity-100');
        }, 10);

        // Change icon to close
        fabIcon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />`;
    }

    aiAssistantOpen = !aiAssistantOpen;
}

// Handle Enter key press in input
function handleAIKeyPress(event) {
    if (event.key === 'Enter') {
        sendAIMessage();
    }
}

// Send message to AI
function sendAIMessage() {
    const input = document.getElementById('aiUserInput');
    const message = input.value.trim();

    if (!message) return;

    // Add user message to chat
    addUserMessage(message);
    input.value = '';

    // Show typing indicator
    showAITyping();

    // Simulate AI response after delay
    setTimeout(() => {
        removeAITyping();
        const response = getAIResponse(message);
        addAIMessage(response.text, response.suggestions);
    }, 1500);
}

// Add user message to chat
function addUserMessage(message) {
    const chatArea = document.getElementById('aiChatMessages');

    const messageDiv = document.createElement('div');
    messageDiv.className = 'flex items-start space-x-2 mb-4 justify-end';
    messageDiv.innerHTML = `
        <div class="flex-1 bg-indigo-600 rounded-lg p-3 shadow-sm">
            <p class="text-sm text-white">${escapeHTML(message)}</p>
        </div>
        <div class="h-6 w-6 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0">
            <svg class="h-4 w-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
        </div>
    `;

    chatArea.appendChild(messageDiv);
    chatArea.scrollTop = chatArea.scrollHeight;
}

// Add AI message to chat
function addAIMessage(message, suggestions = []) {
    const chatArea = document.getElementById('aiChatMessages');

    const messageDiv = document.createElement('div');
    messageDiv.className = 'flex items-start space-x-2 mb-4';
    messageDiv.innerHTML = `
        <div class="h-6 w-6 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0">
            <svg class="h-4 w-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
        </div>
        <div class="flex-1 bg-white rounded-lg p-3 shadow-sm">
            <p class="text-sm text-slate-600">${escapeHTML(message)}</p>
            ${suggestions.length > 0 ? `
                <div class="mt-2 flex flex-wrap gap-2">
                    ${suggestions.map(s => `<button onclick="useSuggestedQuestion('${escapeHTML(s)}')" class="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded hover:bg-indigo-100 transition-colors">${escapeHTML(s)}</button>`).join('')}
                </div>
            ` : ''}
        </div>
    `;

    chatArea.appendChild(messageDiv);
    chatArea.scrollTop = chatArea.scrollHeight;
}

// Show typing indicator
function showAITyping() {
    const chatArea = document.getElementById('aiChatMessages');

    const typingDiv = document.createElement('div');
    typingDiv.id = 'aiTypingIndicator';
    typingDiv.className = 'flex items-start space-x-2 mb-4';
    typingDiv.innerHTML = `
        <div class="h-6 w-6 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0">
            <svg class="h-4 w-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
        </div>
        <div class="flex-1 bg-white rounded-lg p-3 shadow-sm">
            <div class="flex space-x-1">
                <div class="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
                <div class="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
                <div class="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
            </div>
        </div>
    `;

    chatArea.appendChild(typingDiv);
    chatArea.scrollTop = chatArea.scrollHeight;
}

// Remove typing indicator
function removeAITyping() {
    const typingDiv = document.getElementById('aiTypingIndicator');
    if (typingDiv) {
        typingDiv.remove();
    }
}

// Use suggested question
function useSuggestedQuestion(question) {
    document.getElementById('aiUserInput').value = question;
    sendAIMessage();
}

// Escape HTML to prevent XSS
function escapeHTML(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Get AI response based on current page and user message
function getAIResponse(message) {
    const currentPage = window.location.pathname.split('/').pop();
    const lowerMessage = message.toLowerCase();

    // Page-specific responses
    if (currentPage.includes('dashboard')) {
        return getDashboardResponse(lowerMessage);
    } else if (currentPage.includes('orders')) {
        return getOrdersResponse(lowerMessage);
    } else if (currentPage.includes('buyers')) {
        return getBuyersResponse(lowerMessage);
    } else if (currentPage.includes('styles')) {
        return getStylesResponse(lowerMessage);
    } else if (currentPage.includes('fabric')) {
        return getFabricResponse(lowerMessage);
    } else if (currentPage.includes('cutting')) {
        return getCuttingResponse(lowerMessage);
    } else if (currentPage.includes('sewing')) {
        return getSewingResponse(lowerMessage);
    } else if (currentPage.includes('bundles')) {
        return getBundlesResponse(lowerMessage);
    } else if (currentPage.includes('quality')) {
        return getQualityResponse(lowerMessage);
    } else if (currentPage.includes('packing')) {
        return getPackingResponse(lowerMessage);
    } else if (currentPage.includes('dispatch')) {
        return getDispatchResponse(lowerMessage);
    } else if (currentPage.includes('reports')) {
        return getReportsResponse(lowerMessage);
    }
    else if (currentPage.includes('tc')) {
        return getTCResponse(lowerMessage);
    }

    // Generic responses
    return getGenericResponse(lowerMessage);
}

// Page-specific response generators
function getDashboardResponse(message) {
    const suggestions = [
        'Show me production summary',
        'What are today\'s stats?',
        'How to track orders?',
        'Explain dashboard widgets'
    ];

    if (message.includes('summary') || message.includes('overview')) {
        return {
            text: 'The dashboard shows key metrics including active orders, production output, quality stats, and stage-wise bundle distribution. You can see real-time updates on order progress and defect analysis.',
            suggestions
        };
    } else if (message.includes('today') || message.includes('current')) {
        return {
            text: 'Today\'s statistics show 3 active orders, 1,250 pieces produced, and a 98.5% quality pass rate. Check the charts for detailed trends.',
            suggestions
        };
    } else if (message.includes('widget') || message.includes('card')) {
        return {
            text: 'Each dashboard card displays a key metric. Click on them to drill down for more details. The charts are interactive - hover to see exact values.',
            suggestions
        };
    }

    return {
        text: 'I can help you understand the dashboard metrics, production statistics, and quality indicators. What specific information would you like?',
        suggestions
    };
}

function getOrdersResponse(message) {
    const suggestions = [
        'How to create a new order?',
        'What order statuses mean?',
        'Track order progress',
        'Update order status'
    ];

    if (message.includes('create')) {
        return {
            text: 'To create a new order, click the "Create New Order" button. Fill in PO number, select buyer and style, set dates and quantity. The system will automatically track progress.',
            suggestions
        };
    } else if (message.includes('status')) {
        return {
            text: 'Order statuses: PENDING (new), APPROVED (ready), IN_PRODUCTION (active), COMPLETED (done), SHIPPED (dispatched). Click the status badge to update.',
            suggestions
        };
    } else if (message.includes('track') || message.includes('progress')) {
        return {
            text: 'Track orders through the progress bar and timeline. Each order shows completion percentage, produced quantity, and current stage in production.',
            suggestions
        };
    }

    return {
        text: 'I can help you manage orders - creating, tracking, updating status, and monitoring progress. What would you like to know?',
        suggestions
    };
}

function getBuyersResponse(message) {
    const suggestions = [
        'Add new buyer',
        'What is AQL standard?',
        'Manage buyer contacts',
        'View buyer orders'
    ];

    if (message.includes('add') || message.includes('new')) {
        return {
            text: 'Click "Add New Buyer" button. Fill in buyer code, name, contact details, and AQL standard. AQL (Acceptable Quality Level) determines inspection criteria.',
            suggestions
        };
    } else if (message.includes('aql')) {
        return {
            text: 'AQL (Acceptable Quality Level) is the maximum percentage of defects allowed. Standard values: 1.0% (high precision), 1.5% (normal), 2.5% (general), 4.0% (loose).',
            suggestions
        };
    } else if (message.includes('contact')) {
        return {
            text: 'You can manage buyer contacts, emails, phone numbers, and payment terms. All buyer information is stored for easy reference and order processing.',
            suggestions
        };
    }

    return {
        text: 'I can help you manage buyer information, AQL standards, and view order history. What do you need?',
        suggestions
    };
}

function getStylesResponse(message) {
    const suggestions = [
        'Create new style',
        'What is SAM?',
        'Style categories',
        'Track style production'
    ];

    if (message.includes('sam')) {
        return {
            text: 'SAM (Standard Allowed Minutes) is the time allowed to complete an operation. It\'s used for production planning, line balancing, and efficiency calculation.',
            suggestions
        };
    } else if (message.includes('category')) {
        return {
            text: 'Styles are categorized by product type: T-Shirt, Shirt, Denim, Activewear, etc. Each category has different production requirements and SAM values.',
            suggestions
        };
    }

    return {
        text: 'Styles define your products - each has a unique code, name, category, fabric type, and SAM value. How can I assist?',
        suggestions
    };
}

function getFabricResponse(message) {
    const suggestions = [
        'Process fabric inward',
        'How to inspect fabric?',
        'What is relaxation?',
        '4-point inspection system'
    ];

    if (message.includes('inward')) {
        return {
            text: 'Fabric Inward (GRN) records incoming fabric. Fill supplier details, invoice, roll ID, fabric type, shade, GSM, and quantity. Status updates through inspection and relaxation.',
            suggestions
        };
    } else if (message.includes('inspect')) {
        return {
            text: 'Fabric inspection uses the 4-point system: Grade A (≤16 points), Grade B (17-24 points), Grade C (>24 points). Record defect points and quantities.',
            suggestions
        };
    } else if (message.includes('relax')) {
        return {
            text: 'Fabric relaxation allows fabric to stabilize for 24 hours after inspection. This prevents shrinkage issues during cutting and sewing.',
            suggestions
        };
    }

    return {
        text: 'I can help with fabric inward, inspection, relaxation, and catalog management. What would you like to know?',
        suggestions
    };
}

function getCuttingResponse(message) {
    const suggestions = [
        'Create CAD marker',
        'Record spreading',
        'Panel inspection rules',
        'Cutting efficiency'
    ];

    if (message.includes('marker')) {
        return {
            text: 'CAD markers define cutting layouts. Efficiency should be ≥82% for optimal fabric utilization. Higher efficiency means less fabric waste.',
            suggestions
        };
    } else if (message.includes('spreading')) {
        return {
            text: 'Spreading records fabric layering before cutting. Actual plies should match planned. Track table number, length consumed, and operator.',
            suggestions
        };
    } else if (message.includes('panel') || message.includes('inspection')) {
        return {
            text: 'Panel inspection checks cut pieces: <2% defects = APPROVED, 2-5% = REWORK, >5% = REJECTED. Record defects, rework, and reject quantities.',
            suggestions
        };
    }

    return {
        text: 'I can guide you through marker creation, spreading, cutting, and panel inspection. What do you need help with?',
        suggestions
    };
}

function getSewingResponse(message) {
    const suggestions = [
        'Load production line',
        'Record operation',
        'Line efficiency',
        'Operator performance'
    ];

    if (message.includes('load') || message.includes('line')) {
        return {
            text: 'Loading a line assigns bundles to production. Select line, PO, bundles, and set operator count. Plan quantity should match load quantity.',
            suggestions
        };
    } else if (message.includes('operation')) {
        return {
            text: 'Record each sewing operation with bundle, operation type, operator, output quantity, and defects. Track cycle times for efficiency.',
            suggestions
        };
    } else if (message.includes('efficiency')) {
        return {
            text: 'Line efficiency = (Actual Output / Target Output) × 100%. Target is 85%+. The efficiency chart shows real-time performance across lines.',
            suggestions
        };
    }

    return {
        text: 'I can help with line loading, operation recording, efficiency tracking, and operator management. How can I assist?',
        suggestions
    };
}

function getBundlesResponse(message) {
    const suggestions = [
        'Create bundle',
        'Move to next stage',
        'Bundle lifecycle',
        'What is rework?'
    ];

    if (message.includes('create')) {
        return {
            text: 'Create bundles from cut panels. Bundle size must be 25 or 50 pieces. Each bundle gets a unique ID for tracking through all stages.',
            suggestions
        };
    } else if (message.includes('move')) {
        return {
            text: 'Bundles move through stages: Fabric → Cutting → Sewing → Finishing → Packing → Dispatch. Each stage requires specific quality checks.',
            suggestions
        };
    } else if (message.includes('rework')) {
        return {
            text: 'Rework bundles are created when defects are found. They return to inspection stage for correction. Track rework count and parent bundle.',
            suggestions
        };
    }

    return {
        text: 'Bundles are the core tracking units. I can help with creation, movement, rework, and lifecycle management. What do you need?',
        suggestions
    };
}

function getQualityResponse(message) {
    const suggestions = [
        'What is AQL?',
        'Final inspection',
        'Metal detection',
        'Defect classification'
    ];

    if (message.includes('aql')) {
        return {
            text: 'AQL (Acceptable Quality Level) determines inspection sample size and acceptance criteria. Use the calculator for quick reference.',
            suggestions
        };
    } else if (message.includes('final')) {
        return {
            text: 'Final inspection checks finished garments against AQL standards. Input lot size, sample size, defects found, and classification.',
            suggestions
        };
    } else if (message.includes('metal')) {
        return {
            text: 'Metal detection ensures no broken needles in garments. Zero metal detected required. Hourly sensitivity tests must pass.',
            suggestions
        };
    }

    return {
        text: 'I can explain AQL standards, inspection procedures, defect classification, and quality metrics. How can I help?',
        suggestions
    };
}

function getPackingResponse(message) {
    const suggestions = [
        'Pack garments',
        'Create carton',
        'Box audit process',
        'Size ratio format'
    ];

    if (message.includes('pack')) {
        return {
            text: 'Packing records individual garment packing. Scan barcode, record poly thickness, and verify matches order specification.',
            suggestions
        };
    } else if (message.includes('carton')) {
        return {
            text: 'Create cartons with multiple bundles. Size ratio format: {"S":10,"M":20,"L":15}. Cartons get unique IDs for tracking.',
            suggestions
        };
    } else if (message.includes('audit')) {
        return {
            text: 'Box audit verifies carton marking, shade sorting, drop test, and PO specification. All checks must pass for approval.',
            suggestions
        };
    }

    return {
        text: 'I can guide you through packing, carton creation, box audit, and quality checks. What do you need help with?',
        suggestions
    };
}

function getDispatchResponse(message) {
    const suggestions = [
        'Create despatch',
        'Add tracking',
        'E-way bill format',
        'Pending orders'
    ];

    if (message.includes('despatch')) {
        return {
            text: 'Create despatch for orders ready to ship. Select PO, cartons, enter e-way bill, vehicle, seal, and LR numbers. Track shipments in real-time.',
            suggestions
        };
    } else if (message.includes('tracking')) {
        return {
            text: 'Add tracking updates at each stage: Picked Up, In Transit, Arrived Hub, Out for Delivery, Delivered. Keep customers informed.',
            suggestions
        };
    } else if (message.includes('eway') || message.includes('e-way')) {
        return {
            text: 'E-way bill format: EWB-YYYY-XXX (e.g., EWB-2024-001). Required for GST compliance. Valid for 15 days from generation.',
            suggestions
        };
    }

    return {
        text: 'I can help with despatch creation, tracking updates, e-way bills, and pending order management. What would you like to know?',
        suggestions
    };
}

function getReportsResponse(message) {
    const suggestions = [
        'Generate production report',
        'Defect analysis',
        'Export options',
        'Custom date range'
    ];

    if (message.includes('production')) {
        return {
            text: 'Production reports show daily output, order completion, and efficiency metrics. Filter by period and export to PDF/Excel.',
            suggestions
        };
    } else if (message.includes('defect')) {
        return {
            text: 'Defect analysis shows defect distribution by type, stage, and severity. Use this to identify quality improvement areas.',
            suggestions
        };
    } else if (message.includes('export')) {
        return {
            text: 'Export reports as PDF for printing or Excel for data analysis. PDF includes charts and formatted tables. Excel provides raw data.',
            suggestions
        };
    }

    return {
        text: 'I can help generate various reports, analyze data, and export in different formats. What report do you need?',
        suggestions
    };
}

function getGenericResponse(message) {
    const suggestions = [
        'How to navigate?',
        'What modules exist?',
        'Get help',
        'Contact support'
    ];

    if (message.includes('navigate') || message.includes('menu')) {
        return {
            text: 'Use the top navigation menu to switch between modules: Dashboard, Buyers, Styles, Orders, Fabric, Cutting, Sewing, Bundles, Quality, Packing, Dispatch, Reports.',
            suggestions
        };
    } else if (message.includes('module')) {
        return {
            text: 'The system has 12 modules covering the entire production lifecycle from fabric inward to dispatch. Each module has specific functions and data tracking.',
            suggestions
        };
    } else if (message.includes('help') || message.includes('support')) {
        return {
            text: 'For assistance, use this AI assistant, check documentation, or contact system administrator. I\'m here to help with any questions!',
            suggestions
        };
    }

    return {
        text: 'I\'m your AI assistant for the Garment ERP/MES system. I can help you understand features, processes, and navigate the system. What would you like to know?',
        suggestions
    };
}

function getTCResponse(message) {
    const suggestions = [
        'What is Transfer Certificate?',
        'How to create TC?',
        'TC approval process',
        'TC validity period'
    ];

    if (message.includes('what is') || message.includes('transfer certificate')) {
        return {
            text: 'A Transfer Certificate (TC) is an official document that certifies the transfer of goods from the manufacturer to the buyer. It includes details like PO number, buyer information, quantity, value, and terms.',
            suggestions
        };
    } else if (message.includes('create')) {
        return {
            text: 'To create a TC, click "Create New TC" button. Fill in PO number, buyer, issue date, valid until date, quantity, unit value, description, and terms. The TC will be created with PENDING status.',
            suggestions
        };
    } else if (message.includes('approv')) {
        return {
            text: 'TCs require approval before they can be issued. Pending TCs can be approved or rejected by authorized personnel. Approved TCs can be printed and shared with buyers.',
            suggestions
        };
    } else if (message.includes('valid')) {
        return {
            text: 'TCs typically have a validity period (usually 30 days from issue date). Expiring TCs are highlighted with a warning icon. Contact the buyer to renew if needed.',
            suggestions
        };
    }

    return {
        text: 'Transfer Certificates document the transfer of goods to buyers. I can help with creation, approval, printing, and tracking. What would you like to know?',
        suggestions
    };
}

// Initialize suggested questions based on page
document.addEventListener('DOMContentLoaded', function () {
    const currentPage = window.location.pathname.split('/').pop();
    const suggestionsContainer = document.getElementById('aiSuggestedQuestions');

    if (!suggestionsContainer) return;

    let questions = [];

    if (currentPage.includes('dashboard')) {
        questions = ['Show summary', 'Today\'s stats', 'How to track?', 'Explain widgets'];
    } else if (currentPage.includes('orders')) {
        questions = ['Create order', 'Order statuses', 'Track progress', 'Update status'];
    } else if (currentPage.includes('buyers')) {
        questions = ['Add buyer', 'What is AQL?', 'Manage contacts', 'View orders'];
    } else if (currentPage.includes('styles')) {
        questions = ['New style', 'What is SAM?', 'Categories', 'Track production'];
    } else if (currentPage.includes('fabric')) {
        questions = ['Fabric inward', 'How to inspect?', 'Relaxation', '4-point system'];
    } else if (currentPage.includes('cutting')) {
        questions = ['CAD marker', 'Record spreading', 'Panel inspection', 'Efficiency'];
    } else if (currentPage.includes('sewing')) {
        questions = ['Load line', 'Record operation', 'Line efficiency', 'Operators'];
    } else if (currentPage.includes('bundles')) {
        questions = ['Create bundle', 'Move stage', 'Lifecycle', 'Rework'];
    } else if (currentPage.includes('quality')) {
        questions = ['What is AQL?', 'Final inspection', 'Metal detection', 'Defects'];
    } else if (currentPage.includes('packing')) {
        questions = ['Pack garments', 'Create carton', 'Box audit', 'Size ratio'];
    } else if (currentPage.includes('dispatch')) {
        questions = ['Create despatch', 'Add tracking', 'E-way bill', 'Pending orders'];
    } else if (currentPage.includes('reports')) {
        questions = ['Production report', 'Defect analysis', 'Export', 'Custom range'];
    } else {
        questions = ['How to navigate?', 'What modules?', 'Get help', 'Contact support'];
    }

    suggestionsContainer.innerHTML = questions.map(q =>
        `<button onclick="useSuggestedQuestion('${escapeHTML(q)}')" class="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded hover:bg-indigo-100 transition-colors">${escapeHTML(q)}</button>`
    ).join('');
});