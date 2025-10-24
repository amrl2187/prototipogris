// --- LOGIN ---
const loginContainer = document.getElementById('loginContainer');
const inventoryApp = document.getElementById('inventoryApp');
document.getElementById('loginBtn').addEventListener('click', () => {
  const user = document.getElementById('username').value;
  const pass = document.getElementById('password').value;
  if (user === 'admin' && pass === '1234') {
    loginContainer.style.display = 'none';
    inventoryApp.style.display = 'block';
  } else {
    document.getElementById('errorMsg').textContent = 'Usuario o contraseña incorrectos';
  }
});
document.getElementById('logoutBtn').addEventListener('click', () => {
  inventoryApp.style.display = 'none';
  loginContainer.style.display = 'flex';
});

// --- PESTAÑAS ---
const tabAdd = document.getElementById('tabAdd');
const tabSearch = document.getElementById('tabSearch');
const sectionAdd = document.getElementById('sectionAdd');
const sectionSearch = document.getElementById('sectionSearch');

tabAdd.addEventListener('click', () => {
  tabAdd.classList.add('active');
  tabSearch.classList.remove('active');
  sectionAdd.style.display = 'block';
  sectionSearch.style.display = 'none';
});

tabSearch.addEventListener('click', () => {
  tabSearch.classList.add('active');
  tabAdd.classList.remove('active');
  sectionAdd.style.display = 'none';
  sectionSearch.style.display = 'block';
});

// --- DEPARTAMENTOS ---
const departamentos = [
  "Almacén","Lavandería","Mantenimiento","Biomédica","Administración","Contabilidad","Compras",
  "Tesorería","Farmacia","Laboratorio","UCI","Urgencias","Radiología","Sala de Cirugía","Patología",
  "Hospitalización","Oncología","Pediatría","Ginecología","Medicina Interna","Odontología","Nutrición",
  "Psicología","Trabajo Social","Fisioterapia","Farmacovigilancia","Epidemiología","Docencia","Archivo",
  "Sistemas","Seguridad","Transporte","Cocina","Suministros","Higiene y Aseo"
];
const nameSelect = document.getElementById('name');
const deptFilter = document.getElementById('deptFilter');
deptFilter.innerHTML = `<option value="all" selected>📦 Todos</option>` + departamentos.map(d => `<option>${d}</option>`).join('');
nameSelect.innerHTML = `<option value="" disabled selected>Seleccione un departamento</option>` + departamentos.map(d => `<option>${d}</option>`).join('');

// --- VARIABLES ---
let products = JSON.parse(localStorage.getItem('products')) || [];
const form = document.getElementById('productForm');
const table = document.getElementById('productTable');
const refreshBtn = document.getElementById('refreshBtn');
const printBtn = document.getElementById('printBtn');
const exportWordBtn = document.getElementById('exportWordBtn');
const searchInput = document.getElementById('searchInput');
const deptFilterSel = document.getElementById('deptFilter');
const resultCount = document.getElementById('resultCount');
const toggleAllBtn = document.getElementById('toggleAllBtn');
const tableWrapper = document.getElementById('productTableWrapper');

// --- AGREGAR ---
form.addEventListener('submit', e => {
  e.preventDefault();
  const data = {
    name: nameSelect.value,
    code: document.getElementById('code').value,
    stock: document.getElementById('stock').value,
    category: document.getElementById('category').value,
    price: document.getElementById('price').value,
    location: document.getElementById('location').value,
    supplier: document.getElementById('supplier').value,
    dateEntry: document.getElementById('dateEntry').value
  };
  products.push(data);
  localStorage.setItem('products', JSON.stringify(products));
  alert("✅ Producto agregado correctamente.");
  form.reset();
  renderTable(products);
});

// --- RENDERIZAR ---
function renderTable(list) {
  table.innerHTML = "";
  list.forEach((p, i) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${p.name}</td>
      <td>${p.code}</td>
      <td>${p.stock}</td>
      <td>${p.category}</td>
      <td>${p.price}</td>
      <td>${p.location}</td>
      <td>${p.supplier}</td>
      <td>${p.dateEntry}</td>
      <td>
        <button class="btn" onclick="editProduct(${i})">✏️</button>
        <button class="btn-dark" onclick="deleteProduct(${i})">🗑️</button>
      </td>`;
    table.appendChild(tr);
  });
  resultCount.textContent = `Mostrando ${list.length} productos`;
}

// --- FILTRO Y BÚSQUEDA ---
function filter() {
  const term = searchInput.value.toLowerCase();
  const dept = deptFilterSel.value;
  let filtered = products;
  if (dept !== "all") filtered = filtered.filter(p => p.name === dept);
  if (term) filtered = filtered.filter(p =>
    p.code.toLowerCase().includes(term) ||
    p.category.toLowerCase().includes(term) ||
    p.supplier.toLowerCase().includes(term)
  );
  renderTable(filtered);
}
searchInput.addEventListener('input', filter);
deptFilterSel.addEventListener('change', filter);

// --- OCULTAR / MOSTRAR TODO ---
let oculto = false;
toggleAllBtn.addEventListener('click', () => {
  oculto = !oculto;
  tableWrapper.style.display = oculto ? 'none' : 'table';
  toggleAllBtn.textContent = oculto ? '👁️ Mostrar Todo' : '👁️ Ocultar Todo';
});

// --- ELIMINAR ---
window.deleteProduct = i => {
  const code = prompt("Ingrese el código de eliminación (1234):");
  if (code === "1234") {
    products.splice(i, 1);
    localStorage.setItem("products", JSON.stringify(products));
    renderTable(products);
  } else alert("Código incorrecto.");
};

// --- EDITAR ---
let editIndex = null;
const modal = document.getElementById("editModal");
const editForm = document.getElementById("editForm");
window.editProduct = i => {
  editIndex = i;
  const p = products[i];
  editStock.value = p.stock;
  editPrice.value = p.price;
  editLocation.value = p.location;
  editSupplier.value = p.supplier;
  editCategory.value = p.category;
  modal.style.display = "flex";
};
editForm.addEventListener("submit", e => {
  e.preventDefault();
  const p = products[editIndex];
  p.stock = editStock.value;
  p.price = editPrice.value;
  p.location = editLocation.value;
  p.supplier = editSupplier.value;
  p.category = editCategory.value;
  localStorage.setItem("products", JSON.stringify(products));
  modal.style.display = "none";
  renderTable(products);
});
document.getElementById("closeModal").onclick = () => modal.style.display = "none";

// --- BOTONES ---
refreshBtn.onclick = () => {
  products = JSON.parse(localStorage.getItem('products')) || [];
  renderTable(products);
  alert("🔄 Inventario actualizado correctamente.");
};
printBtn.onclick = () => window.print();

// --- EXPORTAR A WORD (reparado) ---
exportWordBtn.addEventListener('click', async () => {
  const user = document.getElementById('printUser').value || "No especificado";
  const dept = deptFilterSel.value === "all" ? "Todos" : deptFilterSel.value;
  const { Document, Packer, Paragraph, Table, TableRow, TableCell, HeadingLevel } = window.docx;

  const headerRow = new TableRow({
    children: ["Departamento","Código","Cantidad","Categoría","Precio","Ubicación","Proveedor","Fecha"]
      .map(t => new TableCell({ children: [new Paragraph({ text: t, bold: true })] }))
  });

  const rows = [headerRow];
  products
    .filter(p => dept === "Todos" || p.name === dept)
    .forEach(p => rows.push(new TableRow({
      children: [p.name,p.code,p.stock,p.category,p.price,p.location,p.supplier,p.dateEntry]
        .map(v => new TableCell({ children: [new Paragraph(v || "-")] }))
    })));

  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        new Paragraph({ text: "Inventario General", heading: HeadingLevel.HEADING_1 }),
        new Paragraph(`Departamento: ${dept}`),
        new Paragraph(`Usuario que imprime: ${user}`),
        new Paragraph(`Fecha: ${new Date().toLocaleString()}`),
        new Paragraph(" "),
        new Table({ rows })
      ]
    }]
  });

  const blob = await Packer.toBlob(doc);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `Inventario_${dept}.docx`;
  a.click();
});

renderTable(products);
