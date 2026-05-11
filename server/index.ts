import express, { Request, Response } from 'express';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const app = express();
app.use(cors({ origin: '*' }));
app.use(express.json());

const supabaseUrl = process.env.SUPABASE_URL as string;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY as string;
const supabase = createClient(supabaseUrl, supabaseKey);

// Profiles
app.get('/api/profiles', async (_req: Request, res: Response) => {
  const { data, error } = await supabase.from('profiles').select('*');
  if (error) return res.status(500).json({ error });
  res.json(data);
});
app.post('/api/profiles', async (req: Request, res: Response) => {
  const { name, role, email } = req.body;
  const { data, error } = await supabase.from('profiles').upsert({ name, role, email });
  if (error) return res.status(500).json({ error });
  res.json(data);
});
app.delete('/api/profiles/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { error } = await supabase.from('profiles').delete().eq('id', id);
  if (error) return res.status(500).json({ error });
  res.status(204).send();
});

// Inventory
app.get('/api/inventory', async (_req, res) => {
  const { data, error } = await supabase.from('inventory').select('*');
  if (error) return res.status(500).json({ error });
  res.json(data);
});
app.post('/api/inventory', async (req, res) => {
  const payload = req.body;
  const { data, error } = await supabase.from('inventory').upsert(payload);
  if (error) return res.status(500).json({ error });
  res.json(data);
});
app.delete('/api/inventory/:id', async (req, res) => {
  const { id } = req.params;
  const { error } = await supabase.from('inventory').delete().eq('id', id);
  if (error) return res.status(500).json({ error });
  res.status(204).send();
});

// Audit Logs
app.get('/api/audit-logs', async (_req, res) => {
  const { data, error } = await supabase.from('audit_logs').select('*');
  if (error) return res.status(500).json({ error });
  res.json(data);
});
app.post('/api/audit-logs', async (req, res) => {
  const payload = req.body;
  const { data, error } = await supabase.from('audit_logs').insert(payload);
  if (error) return res.status(500).json({ error });
  res.json(data);
});
app.delete('/api/audit-logs/:id', async (req, res) => {
  const { id } = req.params;
  const { error } = await supabase.from('audit_logs').delete().eq('id', id);
  if (error) return res.status(500).json({ error });
  res.status(204).send();
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 Server listening on http://localhost:${PORT}`));
