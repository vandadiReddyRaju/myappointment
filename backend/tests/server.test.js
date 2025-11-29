const request = require('supertest');
const app = require('../server');
const mongoose = require('mongoose');

describe('API Health Check', () => {
    it('GET /health should return 200', async () => {
        const res = await request(app).get('/health');
        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('status', 'ok');
    });

    afterAll(async () => {
        await mongoose.connection.close();
    });
});
