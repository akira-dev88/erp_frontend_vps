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
}

const API = new GarmentAPI();