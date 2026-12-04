import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { DatabaseSync } from 'node:sqlite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const ADMIN_PASS = 'admin123';

app.use(cors());
app.use(express.json());

// Servir carpeta local images/
const IMAGES_DIR = path.join(__dirname, '../images');
app.use('/images', express.static(IMAGES_DIR));

// Configurar Multer para guardar nuevas fotos en images/
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, IMAGES_DIR),
  filename: (req, file, cb) => {
    const cleanName = Date.now() + '-' + file.originalname.replace(/\s+/g, '_');
    cb(null, cleanName);
  }
});
const upload = multer({ storage });

// Base de datos SQLite persistente (tienda.db)
const db = new DatabaseSync(path.join(__dirname, 'tienda.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS productos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cat TEXT NOT NULL,
    n TEXT NOT NULL,
    price REAL NOT NULL,
    tag TEXT,
    c TEXT NOT NULL,
    cn TEXT NOT NULL,
    sizes TEXT NOT NULL,
    out TEXT NOT NULL,
    d TEXT NOT NULL,
    imgs TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS ordenes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    folio TEXT NOT NULL,
    fecha TEXT NOT NULL,
    cliente TEXT NOT NULL,
    direccion TEXT NOT NULL,
    metodoPago TEXT NOT NULL,
    items TEXT NOT NULL,
    total REAL NOT NULL
  );
`);

// Sembrar catálogo inicial solo si la tabla está vacía
const count = db.prepare('SELECT COUNT(*) as total FROM productos').get().total;
if (count === 0) {
  const iniciales = [
    {
      cat: 'Caballeros',
      n: 'Pantalón Chino Gabardina Verde Olivo',
      price: 659,
      tag: 'Clásico',
      c: ['#5C6038', '#3E4125'],
      cn: ['Verde olivo', 'Olivo obscuro'],
      sizes: ['28', '30', '32', '34', '36'],
      out: ['36'],
      d: 'Pantalón tipo chino de corte recto y cómodo, confección en tejido resistente con bolsillos traseros de ojal y acabado limpio.',
      imgs: [['Pantalon_chino.jpg', 'Pantalon_chino.jpg'], ['Pantalon_chino.jpg', 'Pantalon_chino.jpg']]
    },
    {
      cat: 'Blusas',
      n: 'Blusa Asimétrica con Detalle de Encaje',
      price: 499,
      tag: 'Más vendida',
      c: ['#141414', '#2C2C2C'],
      cn: ['Negro clásico', 'Carbón'],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      out: ['XS'],
      d: 'Confeccionada en tejido suave de tacto agradable con cuello redondo y manga corta. Destaca por su ruedo asimétrico rematado con encaje floral.',
      imgs: [['blusa_negra.jpg', 'blusa_negra.jpg'], ['blusa_negra.jpg', 'blusa_negra.jpg']]
    },
    {
      cat: 'Caballeros',
      n: 'Chaleco de Vestir Entallado para Caballero',
      price: 799,
      tag: 'Formal',
      c: ['#7A7E85', '#4B4F56'],
      cn: ['Gris Oxford', 'Gris pizarra'],
      sizes: ['S', 'M', 'L', 'XL'],
      out: [],
      d: 'Chaleco estructurado de corte entallado con escote en V, botonadura frontal y bolsillos ribeteados para elevar atuendos formales.',
      imgs: [['Chaleco_para_hombre.jpg', 'Chaleco_para_hombre.jpg'], ['Chaleco_para_hombre.jpg', 'Chaleco_para_hombre.jpg']]
    },
    {
      cat: 'Caballeros',
      n: 'Sudadera con Capucha Leopard Verde Oscuro',
      price: 749,
      tag: 'Tendencia',
      c: ['#1B3B2B', '#10241A'],
      cn: ['Verde pino', 'Abeto'],
      sizes: ['S', 'M', 'L', 'XL'],
      out: [],
      d: 'Sudadera de algodón afelpado con capucha ajustable, jaretas en contraste, bolsillo canguro y tipografía gótica al frente.',
      imgs: [['Sudadera_hombre.png', 'Sudadera_hombre.png'], ['Sudadera_hombre.png', 'Sudadera_hombre.png']]
    },
    {
      cat: 'Infantil',
      n: 'Conjunto Infantil de Blusa con Olán y Short Denim',
      price: 549,
      tag: 'Envío gratis',
      c: ['#6488B8', '#F8FAFC'],
      cn: ['Denim floral / Blanco', 'Azul lavado'],
      sizes: ['4', '6', '8', '10', '12'],
      out: ['12'],
      d: 'Conjunto coordinado para niña integrado por blusa acanalada con detalle de olanes en hombros y short de mezclilla con bordado de margaritas.',
      imgs: [['conjunto_para_niñas.jpg', 'conjunto_para_niñas.jpg'], ['conjunto_para_niñas.jpg', 'conjunto_para_niñas.jpg']]
    },
    {
      cat: 'Abrigos y Gabardinas',
      n: 'Gabardina Cruzada Clásica con Cinturón',
      price: 1399,
      tag: 'Clásico',
      c: ['#D8C3A5', '#C2AA8A'],
      cn: ['Beige arena', 'Camel claro'],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      out: ['XS'],
      d: 'Gabardina de corte cruzado con solapa clásica, charreteras en hombros, doble botonadura y cinturón ajustable con hebilla.',
      imgs: [['Gabardina_con_cinto.jpg', 'Gabardina_con_cinto.jpg'], ['Gabardina_con_cinto.jpg', 'Gabardina_con_cinto.jpg']]
    },
    {
      cat: 'Abrigos y Gabardinas',
      n: 'Gabardina Larga Efecto Piel Verde Olivo',
      price: 1699,
      tag: 'Exclusivo online',
      c: ['#4B5320', '#2F3614'],
      cn: ['Verde olivo', 'Olivo obscuro'],
      sizes: ['S', 'M', 'L', 'XL'],
      out: [],
      d: 'Abrigo largo de líneas limpias con cuello de solapa, cierre frontal abotonado y acabado liso tipo piel en tono verde olivo.',
      imgs: [['Gabardina_de_cuero_verde.jfif', 'Gabardina_de_cuero_verde.jfif'], ['Gabardina_de_cuero_verde.jfif', 'Gabardina_de_cuero_verde.jfif']]
    },
    {
      cat: 'Caballeros',
      n: 'Playera Térmica Manga Larga Leopard Training',
      price: 579,
      tag: 'Nuevo',
      c: ['#3B462E', '#232A1B'],
      cn: ['Verde militar', 'Bosque oscuro'],
      sizes: ['S', 'M', 'L', 'XL'],
      out: [],
      d: 'Playera térmica de tejido waffle con cuello redondo, estampado frontal Leopard Training y detalle tipográfico en manga larga.',
      imgs: [['Playera_thermal.png', 'Playera_thermal.png'], ['Playera_thermal.png', 'Playera_thermal.png']]
    },
    {
      cat: 'Caballeros',
      n: 'Camisa de Vestir Cuadros Sutiles Slim Fit',
      price: 699,
      tag: 'Oficina',
      c: ['#F4F6F9', '#DCE2EC'],
      cn: ['Blanco / Cuadro tenue', 'Gris perla'],
      sizes: ['S', 'M', 'L', 'XL'],
      out: ['XL'],
      d: 'Camisa formal de manga larga con patrón de cuadros finos sobre fondo blanco. Cuenta con cuello estructurado, aletilla lisa y puños abotonados para una imagen impecable.',
      imgs: [['Camisa_de_vestir.png', 'Camisa_de_vestir.png'], ['Camisa_de_vestir.png', 'Camisa_de_vestir.png']]
    }
  ];

  const insert = db.prepare(`
    INSERT INTO productos (cat, n, price, tag, c, cn, sizes, out, d, imgs)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const p of iniciales) {
    insert.run(
      p.cat, p.n, p.price, p.tag,
      JSON.stringify(p.c), JSON.stringify(p.cn),
      JSON.stringify(p.sizes), JSON.stringify(p.out),
      p.d, JSON.stringify(p.imgs)
    );
  }
}

// Sincronizar automáticamente las 3 prendas actualizadas en tienda.db si ya existía
const reemplazos = [
  {
    antiguo: 'Playera Aéropostale Estampado Clásico',
    cat: 'Caballeros',
    n: 'Playera Térmica Manga Larga Leopard Training',
    price: 579,
    tag: 'Nuevo',
    c: ['#3B462E', '#232A1B'],
    cn: ['Verde militar', 'Bosque oscuro'],
    sizes: ['S', 'M', 'L', 'XL'],
    out: [],
    d: 'Playera térmica de tejido waffle con cuello redondo, estampado frontal Leopard Training y detalle tipográfico en manga larga.',
    imgs: [['Playera_thermal.png', 'Playera_thermal.png'], ['Playera_thermal.png', 'Playera_thermal.png']]
  },
  {
    antiguo: 'Conjunto Urbano de Sudadera Crop, Top y Jeans',
    cat: 'Caballeros',
    n: 'Sudadera con Capucha Leopard Verde Oscuro',
    price: 749,
    tag: 'Tendencia',
    c: ['#1B3B2B', '#10241A'],
    cn: ['Verde pino', 'Abeto'],
    sizes: ['S', 'M', 'L', 'XL'],
    out: [],
    d: 'Sudadera de algodón afelpado con capucha ajustable, jaretas en contraste, bolsillo canguro y tipografía gótica al frente.',
    imgs: [['Sudadera_hombre.png', 'Sudadera_hombre.png'], ['Sudadera_hombre.png', 'Sudadera_hombre.png']]
  },
  {
    antiguo: 'Enterizo Culotte Fruncido con Cinturón',
    cat: 'Caballeros',
    n: 'Pantalón Chino Gabardina Verde Olivo',
    price: 659,
    tag: 'Clásico',
    c: ['#5C6038', '#3E4125'],
    cn: ['Verde olivo', 'Olivo obscuro'],
    sizes: ['28', '30', '32', '34', '36'],
    out: ['36'],
    d: 'Pantalón tipo chino de corte recto y cómodo, confección en tejido resistente con bolsillos traseros de ojal y acabado limpio.',
    imgs: [['Pantalon_chino.png', 'Pantalon_chino.png'], ['Pantalon_chino.png', 'Pantalon_chino.png']]
  }
];

const updateStmt = db.prepare(`
  UPDATE productos
  SET cat = ?, n = ?, price = ?, tag = ?, c = ?, cn = ?, sizes = ?, out = ?, d = ?, imgs = ?
  WHERE n = ? OR n = ?
`);

for (const r of reemplazos) {
  updateStmt.run(
    r.cat, r.n, r.price, r.tag,
    JSON.stringify(r.c), JSON.stringify(r.cn),
    JSON.stringify(r.sizes), JSON.stringify(r.out),
    r.d, JSON.stringify(r.imgs),
    r.antiguo, r.n
  );
}

// Listar productos desde SQLite
app.get('/api/productos', (req, res) => {
  const rows = db.prepare('SELECT * FROM productos ORDER BY id DESC').all();
  const formatted = rows.map(r => ({
    ...r,
    c: JSON.parse(r.c),
    cn: JSON.parse(r.cn),
    sizes: JSON.parse(r.sizes),
    out: JSON.parse(r.out),
    imgs: JSON.parse(r.imgs)
  }));
  res.json(formatted);
});

// ADMIN: Agregar nueva prenda con imagen real
app.post('/api/productos', upload.single('imagen'), (req, res) => {
  if (req.headers['x-admin-pass'] !== ADMIN_PASS) {
    return res.status(401).json({ error: 'Contraseña de administrador incorrecta.' });
  }

  const { cat, n, price, tag, colorHex, colorNombre, sizes, d } = req.body;
  if (!n || !cat || !price || !req.file) {
    return res.status(400).json({ error: 'Faltan datos obligatorios o la imagen.' });
  }

  const tallasArr = (sizes || 'S,M,L').split(',').map(s => s.trim()).filter(Boolean);
  const imgFile = req.file.filename;
  const imgs = [[imgFile, imgFile], [imgFile, imgFile]];

  const stmt = db.prepare(`
    INSERT INTO productos (cat, n, price, tag, c, cn, sizes, out, d, imgs)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const info = stmt.run(
    cat,
    n,
    Number(price),
    tag || 'Nuevo',
    JSON.stringify([colorHex || '#E10098', '#222222']),
    JSON.stringify([colorNombre || 'Único', 'Alternativo']),
    JSON.stringify(tallasArr),
    JSON.stringify([]),
    d || 'Prenda de temporada confeccionada con materiales de alta calidad.',
    JSON.stringify(imgs)
  );

  res.status(201).json({ mensaje: 'Prenda agregada correctamente', id: info.lastInsertRowid });
});

// ADMIN: Eliminar prenda
app.delete('/api/productos/:id', (req, res) => {
  if (req.headers['x-admin-pass'] !== ADMIN_PASS) {
    return res.status(401).json({ error: 'Contraseña de administrador incorrecta.' });
  }
  db.prepare('DELETE FROM productos WHERE id = ?').run(Number(req.params.id));
  res.json({ mensaje: 'Prenda eliminada' });
});

// Procesar pago y guardar orden en SQLite
app.post('/api/pagar', (req, res) => {
  const { cliente, direccion, metodoPago, items, total } = req.body;
  if (!cliente || !direccion || !items || !items.length) {
    return res.status(400).json({ error: 'Completa tus datos de envío.' });
  }

  const folio = 'LIV-' + Date.now().toString().slice(-6);
  const fecha = new Date().toLocaleString('es-MX');

  db.prepare(`
    INSERT INTO ordenes (folio, fecha, cliente, direccion, metodoPago, items, total)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(folio, fecha, cliente, direccion, metodoPago, JSON.stringify(items), total);

  res.status(201).json({
    folio,
    fecha,
    estado: 'Pago aprobado · En preparación',
    cliente,
    direccion,
    metodoPago,
    items,
    total
  });
});

app.listen(PORT, () => {
  console.log(`Backend con SQLite corriendo en http://localhost:${PORT}`);
});