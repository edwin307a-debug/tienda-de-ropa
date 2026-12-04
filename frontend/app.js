const API = 'http://localhost:3000/api';
const IMG_PATH = 'http://localhost:3000/images/';

const $ = s => document.querySelector(s);
const money = n => '$' + n.toLocaleString('es-MX') + ' MXN';

let P = [];
let cat = 'Todo';
let cart = JSON.parse(localStorage.getItem('cn_cart') || '[]');
let st = null;

const saveCart = () => localStorage.setItem('cn_cart', JSON.stringify(cart));

const VISTAS = ['Frente', 'Vista alternativa', 'Color 2 · frente', 'Color 2 · vista'];
const galeria = (p, ci) => [
  { file: p.imgs[ci][0], cIdx: ci },
  { file: p.imgs[ci][1], cIdx: ci },
  { file: p.imgs[1 - ci][0], cIdx: 1 - ci },
  { file: p.imgs[1 - ci][1], cIdx: 1 - ci }
];

async function cargarProductos() {
  const res = await fetch(`${API}/productos`);
  P = await res.json();
  chips();
  grid();
  renderCart();
}

function chips() {
  const cs = ['Todo', ...new Set(P.map(p => p.cat))];
  $('#chips').innerHTML = cs
    .map(c => `<button class="chip" aria-pressed="${c === cat}" data-c="${c}">${c}</button>`)
    .join('');
}

function grid() {
  const s = +$('#sort').value;
  let L = P.filter(p => cat === 'Todo' || p.cat === cat);
  if (s === 1) L.sort((a, b) => a.price - b.price);
  if (s === 2) L.sort((a, b) => b.price - a.price);

  $('#grid').innerHTML = L.map(p => `
    <article class="card">
      <div class="ph" data-id="${p.id}">
        <img class="a" src="${IMG_PATH + p.imgs[0][0]}" alt="${p.n}" loading="lazy">
        <img class="b" src="${IMG_PATH + p.imgs[0][1]}" alt="${p.n} vista" loading="lazy">
        ${p.tag ? `<span class="tag">${p.tag}</span>` : ''}
      </div>
      <div class="meta">
        <span class="meta-cat">${p.cat}</span>
        <h3>${p.n}</h3>
        <p class="price">${money(p.price)}</p>
        <div class="sz">${p.sizes.map(z => `<span class="${p.out.includes(z) ? 'x' : ''}">${z}</span>`).join('')}</div>
      </div>
      <button class="btn" data-id="${p.id}">Seleccionar talla</button>
    </article>
  `).join('');
}

function modal() {
  const p = st.p;
  const g = galeria(p, st.ci);
  const actual = g[st.i];

  $('#md').innerHTML = `
    <button class="x1" id="x1" aria-label="Cerrar">✕</button>
    <div>
      <div class="big"><img src="${IMG_PATH + actual.file}" alt="${p.n}"></div>
      <div class="th">
        ${g.map((m, j) => `
          <button data-i="${j}" aria-current="${j === st.i}" aria-label="${VISTAS[j]}">
            <img src="${IMG_PATH + m.file}" alt="${VISTAS[j]}">
          </button>
        `).join('')}
      </div>
      <p class="cap">${VISTAS[st.i]} · ${p.cn[actual.cIdx]}</p>
    </div>
    <div>
      <span class="meta-cat">${p.cat}</span>
      <h2>${p.n}</h2>
      <p class="price">${money(p.price)}</p>
      <p class="d">${p.d}</p>
      <div class="lbl">Color: ${p.cn[st.ci]}</div>
      <div class="opts">${p.c.map((x, j) => `<button class="sw" style="background:${x}" data-ci="${j}" aria-pressed="${j === st.ci}" aria-label="${p.cn[j]}"></button>`).join('')}</div>
      <div class="lbl">Talla</div>
      <div class="opts">${p.sizes.map(z => `<button class="opt" data-z="${z}" aria-pressed="${st.z === z}" ${p.out.includes(z) ? 'disabled' : ''}>${z}</button>`).join('')}</div>
      <div class="lbl">Cantidad</div>
      <div class="qty"><button data-q="-1" aria-label="Menos">−</button><span>${st.q}</span><button data-q="1" aria-label="Más">+</button></div>
      <p class="msg" id="msg"></p>
      <button class="btn ac full" id="add">Agregar a mi bolsa · ${money(p.price * st.q)}</button>
    </div>
  `;
}

function openModal(id) {
  st = { p: P.find(p => p.id == id), ci: 0, i: 0, z: null, q: 1 };
  modal();
  $('#ov').classList.add('on');
  $('#x1').focus();
}

const closeModal = () => $('#ov').classList.remove('on');
const closeChk = () => $('#chk-ov').classList.remove('on');
const closeAdm = () => $('#adm-ov').classList.remove('on');

function toast(t) {
  const e = $('#toast');
  e.textContent = t;
  e.classList.add('on');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => e.classList.remove('on'), 2200);
}

function renderCart() {
  $('#cnt').textContent = cart.reduce((a, x) => a + x.q, 0);
  $('#tot').textContent = money(cart.reduce((a, x) => a + x.q * x.p.price, 0));
  $('#items').innerHTML = cart.length
    ? cart.map((x, j) => `
        <div class="it">
          <div class="im"><img src="${IMG_PATH + x.p.imgs[x.ci][0]}" alt="${x.p.n}"></div>
          <div>
            <b>${x.p.n}</b>
            <small>${x.p.cn[x.ci]} · Talla ${x.z}</small>
            <div class="qty">
              <button data-m="${j}" data-d="-1" aria-label="Menos">−</button>
              <span>${x.q}</span>
              <button data-m="${j}" data-d="1" aria-label="Más">+</button>
            </div>
          </div>
          <div>
            <b>${money(x.p.price * x.q)}</b><br>
            <button class="rm" data-r="${j}">Quitar</button>
          </div>
        </div>
      `).join('')
    : '<p style="color:var(--mut);padding:20px 0">Tu bolsa está vacía.</p>';
}

// Panel Administrador
function renderAdminModal() {
  $('#adm-md').innerHTML = `
    <button class="x1" id="x-adm" aria-label="Cerrar">✕</button>
    <h2>Panel de Administrador</h2>
    <form id="adm-form">
      <div class="fg">
        <label for="a-pass">Clave de Administrador</label>
        <input id="a-pass" type="password" required placeholder="Clave (admin123)">
      </div>
      <div class="fg">
        <label for="a-nom">Nombre de la prenda</label>
        <input id="a-nom" type="text" required placeholder="Ej. Sudadera Negra Oversize">
      </div>
      <div class="fg">
        <label for="a-cat">Categoría / Departamento</label>
        <select id="a-cat">
          <option value="Caballeros">Caballeros</option>
          <option value="Blusas">Blusas</option>
          <option value="Vestidos y Enterizos">Vestidos y Enterizos</option>
          <option value="Conjuntos">Conjuntos</option>
          <option value="Infantil">Infantil</option>
          <option value="Abrigos y Gabardinas">Abrigos y Gabardinas</option>
        </select>
      </div>
      <div class="fg">
        <label for="a-price">Precio (MXN)</label>
        <input id="a-price" type="number" required min="1" placeholder="599">
      </div>
      <div class="fg">
        <label for="a-tag">Etiqueta promocional</label>
        <input id="a-tag" type="text" value="Nuevo" placeholder="Nuevo / Oferta / Exclusivo">
      </div>
      <div class="fg">
        <label for="a-sizes">Tallas disponibles (separadas por coma)</label>
        <input id="a-sizes" type="text" value="S, M, L, XL">
      </div>
      <div class="fg">
        <label for="a-desc">Descripción profesional</label>
        <input id="a-desc" type="text" required placeholder="Corte, tela y ocasión de uso">
      </div>
      <div class="fg">
        <label for="a-img">Fotografía de la prenda</label>
        <input id="a-img" type="file" accept="image/*" required>
      </div>
      <button type="submit" class="btn ac full">Guardar en Base de Datos</button>
    </form>

    <h3 style="margin:22px 0 8px;font-size:15px">Inventario actual (${P.length} prendas)</h3>
    <div style="max-height:180px;overflow:auto;border:1px solid var(--ln);border-radius:6px;padding:8px">
      ${P.map(p => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 4px;border-bottom:1px solid var(--ln);font-size:13px">
          <span><strong>${p.n}</strong> (${money(p.price)})</span>
          <button type="button" class="rm" data-del="${p.id}" style="color:#d00">Eliminar</button>
        </div>
      `).join('')}
    </div>
  `;
}

$('#btn-admin').onclick = () => {
  renderAdminModal();
  $('#adm-ov').classList.add('on');
};

$('#adm-ov').onclick = async e => {
  if (e.target.id === 'adm-ov' || e.target.id === 'x-adm') return closeAdm();
  const delId = e.target.dataset.del;
  if (delId) {
    const pass = $('#a-pass').value.trim();
    if (!pass) return toast('Escribe la clave de administrador arriba para eliminar.');
    const res = await fetch(`${API}/productos/${delId}`, {
      method: 'DELETE',
      headers: { 'x-admin-pass': pass }
    });
    const data = await res.json();
    if (!res.ok) return toast(data.error);
    toast('Prenda eliminada de la base de datos.');
    await cargarProductos();
    renderAdminModal();
  }
};

$('#adm-ov').onsubmit = async e => {
  if (e.target.id !== 'adm-form') return;
  e.preventDefault();

  const formData = new FormData();
  formData.append('cat', $('#a-cat').value);
  formData.append('n', $('#a-nom').value.trim());
  formData.append('price', $('#a-price').value);
  formData.append('tag', $('#a-tag').value.trim());
  formData.append('sizes', $('#a-sizes').value);
  formData.append('d', $('#a-desc').value.trim());
  formData.append('imagen', $('#a-img').files[0]);

  const res = await fetch(`${API}/productos`, {
    method: 'POST',
    headers: { 'x-admin-pass': $('#a-pass').value.trim() },
    body: formData
  });

  const data = await res.json();
  if (!res.ok) return toast(data.error);

  toast('¡Prenda guardada en la base de datos!');
  await cargarProductos();
  closeAdm();
};

// Eventos generales
$('#chips').onclick = e => {
  const c = e.target.dataset.c;
  if (c) { cat = c; chips(); grid(); }
};
$('#sort').onchange = grid;
$('#grid').onclick = e => {
  const t = e.target.closest('[data-id]');
  if (t) openModal(t.dataset.id);
};

$('#ov').onclick = e => {
  if (e.target.id === 'ov' || e.target.id === 'x1') return closeModal();
  const d = e.target.closest('button');
  if (!d || !st) return;
  const D = d.dataset;

  if (D.i !== undefined) st.i = +D.i;
  else if (D.ci !== undefined) { st.ci = +D.ci; st.i = 0; }
  else if (D.z) st.z = D.z;
  else if (D.q) st.q = Math.max(1, Math.min(9, st.q + +D.q));
  else if (d.id === 'add') {
    if (!st.z) {
      modal();
      $('#msg').textContent = 'Elige una talla primero, por favor.';
      return;
    }
    const f = cart.find(x => x.p.id === st.p.id && x.z === st.z && x.ci === st.ci);
    f ? (f.q += st.q) : cart.push({ p: st.p, z: st.z, ci: st.ci, q: st.q });
    saveCart();
    renderCart();
    closeModal();
    toast('Agregado: ' + st.p.n + ' (' + st.z + ')');
    return;
  } else return;

  modal();
};

$('#fab').onclick = () => $('#dr').classList.add('on');
$('#cx').onclick = () => $('#dr').classList.remove('on');

$('#items').onclick = e => {
  const D = e.target.dataset;
  if (D.r !== undefined) cart.splice(+D.r, 1);
  else if (D.m !== undefined) {
    const x = cart[+D.m];
    x.q += +D.d;
    if (x.q < 1) cart.splice(+D.m, 1);
  }
  saveCart();
  renderCart();
};

// Checkout real
$('#pay').onclick = () => {
  if (!cart.length) return toast('Primero agrega algo a tu bolsa.');
  $('#dr').classList.remove('on');
  const total = cart.reduce((a, x) => a + x.q * x.p.price, 0);

  $('#chk-md').innerHTML = `
    <button class="x1" id="x-chk" aria-label="Cerrar">✕</button>
    <h2>Finalizar compra</h2>
    <p style="color:var(--mut);margin-top:0">Total a pagar: <strong style="color:var(--ac)">${money(total)}</strong></p>
    <form id="chk-form">
      <div class="fg">
        <label for="c-nom">Nombre completo</label>
        <input id="c-nom" type="text" required placeholder="Nombre y apellidos">
      </div>
      <div class="fg">
        <label for="c-dir">Dirección de entrega</label>
        <input id="c-dir" type="text" required placeholder="Calle, número, colonia, C.P. y ciudad">
      </div>
      <div class="fg">
        <label for="c-met">Método de pago</label>
        <select id="c-met">
          <option value="Tarjeta Departamental (9 MSI)">Tarjeta Departamental (9 MSI)</option>
          <option value="Tarjeta de Crédito / Débito">Tarjeta de Crédito / Débito</option>
          <option value="Transferencia SPEI">Transferencia SPEI</option>
        </select>
      </div>
      <button type="submit" class="btn ac full">Confirmar pago</button>
    </form>
  `;
  $('#chk-ov').classList.add('on');
};

$('#chk-ov').onclick = e => {
  if (e.target.id === 'chk-ov' || e.target.id === 'x-chk' || e.target.id === 'btn-ok') closeChk();
};

$('#chk-ov').onsubmit = async e => {
  if (e.target.id !== 'chk-form') return;
  e.preventDefault();

  const total = cart.reduce((a, x) => a + x.q * x.p.price, 0);
  const payload = {
    cliente: $('#c-nom').value.trim(),
    direccion: $('#c-dir').value.trim(),
    metodoPago: $('#c-met').value,
    total,
    items: cart.map(x => ({
      producto: x.p.n,
      color: x.p.cn[x.ci],
      talla: x.z,
      cantidad: x.q,
      subtotal: x.p.price * x.q
    }))
  };

  const res = await fetch(`${API}/pagar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const orden = await res.json();

  cart = [];
  saveCart();
  renderCart();

  $('#chk-md').innerHTML = `
    <button class="x1" id="x-chk" aria-label="Cerrar">✕</button>
    <h2>¡Compra confirmada!</h2>
    <div class="ticket">
      <h3>Folio: ${orden.folio}</h3>
      <p><strong>Cliente:</strong> ${orden.cliente}</p>
      <p><strong>Envío:</strong> ${orden.direccion}</p>
      <p><strong>Pago:</strong> ${orden.metodoPago}</p>
      <p><strong>Total:</strong> ${money(orden.total)}</p>
      <p style="margin-bottom:0;font-size:13px;color:var(--mut)">${orden.estado}</p>
    </div>
    <button class="btn ac full" id="btn-ok">Seguir comprando</button>
  `;
};

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal(); closeChk(); closeAdm(); $('#dr').classList.remove('on'); }
});

cargarProductos();