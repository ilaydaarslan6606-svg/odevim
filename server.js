const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/odev_db';

mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB baglandi'))
  .catch(err => console.log('MongoDB hatasi:', err));

const UrunSchema = new mongoose.Schema({
  ad: { type: String, required: true },
  fiyat: { type: Number, required: true },
  aciklama: String,
  tarih: { type: Date, default: Date.now }
});

const Urun = mongoose.model('Urun', UrunSchema);

app.get('/', async (req, res) => {
  const urunler = await Urun.find().sort({ tarih: -1 });
  let liste = urunler.map(u => `
    <div style="border:1px solid #ccc; padding:10px; margin:10px;">
      <b>${u.ad}</b> - ${u.fiyat} TL<br>${u.aciklama || ''}
      <br><br>
      <a href="/duzenle/${u._id}">Guncelle</a> |
      <a href="/sil/${u._id}">Sil</a>
    </div>
  `).join('') || '<p>Henuz urun yok.</p>';

  res.send(`
    <h1>Nesne Tabanli NodeJS - Urun Uygulamasi</h1>
    <h2>Urun Ekle</h2>
    <form action="/ekle" method="POST">
      <input name="ad" placeholder="Urun Adi" required><br><br>
      <input name="fiyat" type="number" placeholder="Fiyat" required><br><br>
      <input name="aciklama" placeholder="Aciklama"><br><br>
      <button type="submit">EKLE</button>
    </form>
    <hr><h2>Urun Listesi</h2>${liste}
  `);
});

app.post('/ekle', async (req, res) => {
  await Urun.create(req.body);
  res.redirect('/');
});

app.get('/sil/:id', async (req, res) => {
  await Urun.findByIdAndDelete(req.params.id);
  res.redirect('/');
});

app.get('/duzenle/:id', async (req, res) => {
  const u = await Urun.findById(req.params.id);
  res.send(`
    <h1>Urun Guncelle</h1>
    <form action="/guncelle/${u._id}" method="POST">
      <input name="ad" value="${u.ad}" required><br><br>
      <input name="fiyat" type="number" value="${u.fiyat}" required><br><br>
      <input name="aciklama" value="${u.aciklama || ''}"><br><br>
      <button type="submit">GUNCELLE</button>
    </form>
    <br><a href="/">Geri Don</a>
  `);
});

app.post('/guncelle/:id', async (req, res) => {
  await Urun.findByIdAndUpdate(req.params.id, req.body);
  res.redirect('/');
});

app.listen(3000, () => console.log('http://localhost:3000 adresinde calisiyor'));
