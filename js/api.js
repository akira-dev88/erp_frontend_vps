// frontend/js/api.js
const API_BASE = 'http://localhost:5000/api/v1';

class GarmentAPI {
    constructor() {
        this.baseUrl = API_BASE;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        try {
            const response = await fetch(url, { ...options, headers });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'API request failed');
            }

            return data;
        } catch (error) {
            console.error(`API Error (${endpoint}):`, error);
            throw error;
        }
    }

    // Dashboard
    async getDashboardSummary() {
        return this.request('/dashboard/production-summary');
    }

    async getOrderProgressChart() {
        return this.request('/dashboard/order-progress-chart');
    }

    async getDefectAnalysis(period = 'week') {
        return this.request(`/dashboard/defect-analysis?period=${period}`);
    }

    // Orders
    async getOrders(filters = {}) {
        const params = new URLSearchParams(filters).toString();
        return this.request(`/orders${params ? `?${params}` : ''}`);
    }

    async getOrderDetails(id) {
        return this.request(`/orders/${id}`);
    }

    async createOrder(orderData) {
        return this.request('/orders', {
            method: 'POST',
            body: JSON.stringify(orderData)
        });
    }

    async updateOrderStatus(id, status) {
        return this.request(`/orders/${id}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status })
        });
    }

    // Bundles
    async getBundlesByPO(poId) {
        return this.request(`/bundles/po/${poId}`);
    }

    async getBundleDetails(id) {
        return this.request(`/bundles/${id}`);
    }

    async createBundle(bundleData) {
        return this.request('/bundles', {
            method: 'POST',
            body: JSON.stringify(bundleData)
        });
    }

    async moveBundleToNextStage(id, stageData) {
        return this.request(`/bundles/${id}/move`, {
            method: 'POST',
            body: JSON.stringify(stageData)
        });
    }

    async markBundleAsRework(id, defectData) {
        return this.request(`/bundles/${id}/rework`, {
            method: 'POST',
            body: JSON.stringify(defectData)
        });
    }

    async getBundlesAtStage(stageCode) {
        return this.request(`/bundles/stage/${stageCode}`);
    }

    // Buyers
    async getBuyers() {
        return this.request('/buyers');
    }

    async getBuyerByCode(code) {
        return this.request(`/buyers/code/${code}`);
    }

    // Styles
    async getStyles() {
        return this.request('/styles');
    }

    async getStyleByCode(code) {
        return this.request(`/styles/code/${code}`);
    }

    // Process Stages
    async getWorkflow() {
        return this.request('/process-stages/workflow');
    }

    async getQualityGates() {
        return this.request('/process-stages/quality-gates');
    }

    // Quality
    async recordFinalChecking(bundleId, data) {
        return this.request(`/quality/final-check/${bundleId}`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async recordMetalDetection(bundleId, data) {
        return this.request(`/quality/metal-detection/${bundleId}`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    // Packing
    async createCarton(cartonData) {
        return this.request('/packing/cartons', {
            method: 'POST',
            body: JSON.stringify(cartonData)
        });
    }

    async getCartonDetails(id) {
        return this.request(`/packing/cartons/${id}`);
    }

    // Dispatch
    async createDespatch(despatchData) {
        return this.request('/dispatch', {
            method: 'POST',
            body: JSON.stringify(despatchData)
        });
    }

    // Shade Codes
    async getShadeCodes() {
        return this.request('/shade-codes');
    }

    async getShadeByCode(code) {
        return this.request(`/shade-codes/code/${code}`);
    }

    // Size Scales
    async getSizeScales() {
        return this.request('/size-scales/scales');
    }

    async getDefaultSizeScale() {
        return this.request('/size-scales/default');
    }

    async getSizeIdByValue(sizeValue) {
        return this.request(`/size-scales/size/${sizeValue}`);
    }

    // ============= BUYER ENDPOINTS =============
    async getBuyers() {
        return this.request('/buyers');
    }

    async getBuyerById(id) {
        return this.request(`/buyers/${id}`);
    }

    async getBuyerByCode(code) {
        return this.request(`/buyers/code/${code}`);
    }

    async getBuyerOrders(buyerId) {
        return this.request(`/buyers/${buyerId}/orders`);
    }

    // ============= STYLE ENDPOINTS =============
    async getStyles() {
        return this.request('/styles');
    }

    async getStyleById(id) {
        return this.request(`/styles/${id}`);
    }

    async getStyleByCode(code) {
        return this.request(`/styles/code/${code}`);
    }

    async getStylesByCategory(category) {
        return this.request(`/styles/category/${category}`);
    }

    // ============= FABRIC ENDPOINTS =============
    async getFabricCatalog() {
        return this.request('/fabric/catalog');
    }

    async createFabricInward(data) {
        return this.request('/fabric/inward', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async inspectFabric(fabricInwardId, data) {
        return this.request(`/fabric/${fabricInwardId}/inspect`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async startRelaxation(fabricInspectionId, data) {
        return this.request(`/fabric/${fabricInspectionId}/relaxation`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    // ============= CUTTING ENDPOINTS =============
    async getCuttingDashboard() {
        return this.request('/cutting/dashboard');
    }

    async createMarker(data) {
        return this.request('/cutting/markers', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async getMarkersByPO(poId) {
        return this.request(`/cutting/markers/po/${poId}`);
    }

    async approveMarker(markerId, approvedBy) {
        return this.request(`/cutting/markers/${markerId}/approve`, {
            method: 'POST',
            body: JSON.stringify({ approved_by: approvedBy })
        });
    }

    async createSpreading(data) {
        return this.request('/cutting/spreading', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async recordCutting(data) {
        return this.request('/cutting/record', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    // ============= SEWING ENDPOINTS =============
    async getSewingDashboard() {
        return this.request('/sewing/dashboard');
    }

    async getProductionLines() {
        return this.request('/sewing/lines');
    }

    async getOperationsMaster() {
        return this.request('/sewing/operations');
    }

    async loadLine(data) {
        return this.request('/sewing/load-line', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async recordSewingOperation(data) {
        return this.request('/sewing/operations', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async getLineEfficiency(lineId, date) {
        const url = date ? `/sewing/lines/${lineId}/efficiency?date=${date}` : `/sewing/lines/${lineId}/efficiency`;
        return this.request(url);
    }

    // ============= QUALITY ENDPOINTS =============
    async getQualityDashboard() {
        return this.request('/quality/dashboard');
    }

    async recordInlineQuality(data) {
        return this.request('/quality/inline', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async recordFinalChecking(bundleId, data) {
        return this.request(`/quality/final-check/${bundleId}`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async recordMetalDetection(bundleId, data) {
        return this.request(`/quality/metal-detection/${bundleId}`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async getDefectAnalysis(period = 'week') {
        return this.request(`/quality/defect-analysis?period=${period}`);
    }

    async getAQLStandards(lotSize, aqlLevel) {
        let url = '/quality/aql-standards';
        const params = [];
        if (lotSize) params.push(`lotSize=${lotSize}`);
        if (aqlLevel) params.push(`aqlLevel=${aqlLevel}`);
        if (params.length > 0) url += '?' + params.join('&');
        return this.request(url);
    }

    // ============= PACKING ENDPOINTS =============
    async getPackingDashboard() {
        return this.request('/packing/dashboard');
    }

    async packGarments(data) {
        return this.request('/packing/pack', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async createCarton(data) {
        return this.request('/packing/cartons', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async getCartonDetails(id) {
        return this.request(`/packing/cartons/${id}`);
    }

    async performBoxAudit(cartonId, data) {
        return this.request(`/packing/cartons/${cartonId}/audit`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    // ============= DISPATCH ENDPOINTS =============
    async getDispatchDashboard() {
        return this.request('/dispatch/dashboard');
    }

    async createDespatch(data) {
        return this.request('/dispatch', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async getDespatchByPO(poId) {
        return this.request(`/dispatch/po/${poId}`);
    }

    async getDespatchDetails(id) {
        return this.request(`/dispatch/${id}`);
    }

    async updateTracking(despatchId, data) {
        return this.request(`/dispatch/${despatchId}/tracking`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    // ============= SHADE CODE ENDPOINTS =============
    async getShadeCodes() {
        return this.request('/shade-codes');
    }

    async getShadeByCode(code) {
        return this.request(`/shade-codes/code/${code}`);
    }

    // ============= SIZE SCALE ENDPOINTS =============
    async getSizeScales() {
        return this.request('/size-scales/scales');
    }

    async getDefaultSizeScale() {
        return this.request('/size-scales/default');
    }

    async getSizeIdByValue(sizeValue) {
        return this.request(`/size-scales/size/${sizeValue}`);
    }
}

const API = new GarmentAPI();