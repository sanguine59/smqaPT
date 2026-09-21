import express from 'express';
import client from 'prom-client';

const app = express();

const register = new client.Registry();

client.collectDefaultMetrics({ register });

app.get('/api/user', (req, res) => {});

app.get('/metrics', async (req, res) => {});

app.listen(3219, () => console.log('metrics on 3219'));
