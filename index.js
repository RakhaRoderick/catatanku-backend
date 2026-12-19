const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

// Cek status server
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Backend Catatanku aktif' });
});

// Ambil semua catatan
app.get('/catatan', async (req, res) => {
  const { data, error } = await supabase
    .from('catatan')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// Tambah catatan baru
app.post('/catatan', async (req, res) => {
  const { judul, isi, kategori } = req.body;
  const { data, error } = await supabase
    .from('catatan')
    .insert([{ judul, isi, kategori: kategori || 'Umum' }])
    .select();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data[0]);
});

// Edit catatan berdasarkan ID
app.put('/catatan/:id', async (req, res) => {
  const { id } = req.params;
  const { judul, isi, kategori } = req.body;
  const { data, error } = await supabase
    .from('catatan')
    .update({ judul, isi, kategori })
    .eq('id', id)
    .select();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data[0]);
});

// Hapus catatan berdasarkan ID
app.delete('/catatan/:id', async (req, res) => {
  const { id } = req.params;
  const { error } = await supabase
    .from('catatan')
    .delete()
    .eq('id', id);

  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: 'Catatan berhasil dihapus' });
});

if (process.env.NODE_ENV !== 'production') {
  app.listen(3000, () => console.log('Server jalan di port 3000'));
}

module.exports = app;