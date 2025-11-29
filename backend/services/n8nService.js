const axios = require('axios');

const N8N_WEBHOOK_BASE = process.env.N8N_WEBHOOK_BASE || 'http://localhost:5678/webhook';

const triggerWorkflow = async (workflowPath, data) => {
    try {
        if (!process.env.N8N_WEBHOOK_BASE) {
            console.log(`[N8N SIMULATION] Triggering ${workflowPath} with data:`, data);
            return;
        }

        await axios.post(`${N8N_WEBHOOK_BASE}/${workflowPath}`, data, {
            headers: { 'X-Webhook-Secret': process.env.N8N_WEBHOOK_SECRET }
        });
    } catch (error) {
        console.error(`Failed to trigger n8n workflow ${workflowPath}:`, error.message);
        // Fallback logging
        console.log(`[FALLBACK LOG] Workflow ${workflowPath} failed. Data:`, data);
    }
};

module.exports = {
    triggerAppointmentConfirmation: (data) => triggerWorkflow('appointment-confirmation', data),
    triggerDoctorAssigned: (data) => triggerWorkflow('doctor-assigned', data),
    triggerRescheduleAlert: (data) => triggerWorkflow('reschedule-alert', data),
};
