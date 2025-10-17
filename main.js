// ==========================
// Thêm CSS tự động
// ==========================
const styleLink = document.createElement('link');
styleLink.rel = 'stylesheet';
styleLink.href = 'style.css';
document.head.appendChild(styleLink);

// ==========================
// Class Product
// ==========================
class Product {
  constructor(id, name, price, image, category, hot, description) {
    this.id = id;
    this.name = name;
    this.price = price;
    this.image = image;
    this.category = category;
    this.hot = hot;
    this.description = description;
  }

  render() {
    return `
      <div class="product" data-id="${this.id}">
        <img src="${this.image}" alt="${this.name}">
        <a href="detail.html?id=${this.id}"><h4>${this.name}</h4></a>
        <p>Giá: ${this.price.toLocaleString()} đ</p>
        <button class="add-btn" data-id="${this.id}">🛒 Thêm vào giỏ</button>
      </div>
    `;
  }

  renderDetail() {
    return `
      <div class="product-detail">
        <img src="${this.image}" alt="${this.name}">
        <div class="product-info">
          <h2>${this.name}</h2>
          <p><strong>Giá:</strong> ${this.price.toLocaleString()} đ</p>
          <p><strong>Danh mục:</strong> ${this.category}</p>
          <p><strong>Mô tả:</strong> ${this.description}</p>
          <button id="addCartBtn" productId="${this.id}">🛒 Thêm vào giỏ hàng</button>
        </div>
      </div>
    `;
  }
}

// ==========================
// Class Cart
// ==========================
class Cart {
  constructor() {
    this.items = JSON.parse(localStorage.getItem('cart')) || [];
    this.render();
  }

  save() {
    localStorage.setItem('cart', JSON.stringify(this.items));
  }

  addItem(product) {
    const existing = this.items.find(item => item.id === product.id);
    if (existing) existing.quantity++;
    else this.items.push({ ...product, quantity: 1 });
    this.save();
    this.render();
  }

  increase(id) {
    const item = this.items.find(i => i.id == id);
    if (item) item.quantity++;
    this.save();
    this.render();
  }

  decrease(id) {
    const item = this.items.find(i => i.id == id);
    if (item) {
      item.quantity--;
      if (item.quantity <= 0) this.remove(id);
      else this.save();
      this.render();
    }
  }

  remove(id) {
    this.items = this.items.filter(i => i.id != id);
    this.save();
    this.render();
  }

  getTotal() {
    return this.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  }

  render() {
    const cartDiv = document.getElementById('cart-container');
    if (!cartDiv) return;

    if (this.items.length === 0) {
      cartDiv.innerHTML = `<h3>🛒 Giỏ hàng trống!</h3>`;
      return;
    }

    let html = `
      <h3>🛍 Giỏ hàng của bạn</h3>
      <table>
        <tr>
          <th>Hình</th>
          <th>Tên</th>
          <th>Số lượng</th>
          <th>Giá</th>
          <th>Thành tiền</th>
          <th>Xóa</th>
        </tr>
    `;

    this.items.forEach(item => {
      html += `
        <tr>
          <td><img src="${item.image}" width="60"></td>
          <td>${item.name}</td>
          <td>
            <button class="decrease" data-id="${item.id}">-</button>
            ${item.quantity}
            <button class="increase" data-id="${item.id}">+</button>
          </td>
          <td>${item.price.toLocaleString()} đ</td>
          <td>${(item.price * item.quantity).toLocaleString()} đ</td>
          <td><button class="remove" data-id="${item.id}">❌</button></td>
        </tr>
      `;
    });

    html += `
      <tr>
        <td colspan="4" style="text-align:right; font-weight:bold;">Tổng cộng:</td>
        <td colspan="2"><strong>${this.getTotal().toLocaleString()} đ</strong></td>
      </tr>
      </table>
    `;

    cartDiv.innerHTML = html;
  }
}

// ==========================
// KHỞI TẠO GIỎ HÀNG
// ==========================
const cart = new Cart();

// ==========================
// XỬ LÝ SỰ KIỆN TOÀN CỤC
// ==========================
document.addEventListener('click', e => {
  // Thêm vào giỏ hàng
  if (e.target.id === 'addCartBtn' || e.target.classList.contains('add-btn')) {
    const id = e.target.getAttribute('productId') || e.target.dataset.id;
    fetch(`https://my-json-server.typicode.com/hoanganhyy9-rgb/jsonhanhh/products/${id}`)
      .then(res => res.json())
      .then(data => {
        const p = new Product(data.id, data.name, data.price, data.image, data.category, data.hot, data.description);
        cart.addItem(p);
        window.location.href = "cart.html";
      });
  }

  if (e.target.classList.contains('increase')) cart.increase(e.target.dataset.id);
  if (e.target.classList.contains('decrease')) cart.decrease(e.target.dataset.id);
  if (e.target.classList.contains('remove')) cart.remove(e.target.dataset.id);
});

// ==========================
// Hiển thị sản phẩm ở index.html
// ==========================
function renderProduct(array, container) {
  let html = '';
  array.forEach(item => {
    const p = new Product(item.id, item.name, item.price, item.image, item.category, item.hot, item.description);
    html += p.render();
  });
  container.innerHTML = html;
}

// ==========================
// Load dữ liệu từ server
// ==========================
const productHot = document.getElementById('product-hot');
const productLaptop = document.getElementById('product-laptop');
const productPhone = document.getElementById('product-dienthoai');

if (productHot) {
  fetch('https://my-json-server.typicode.com/hoanganhyy9-rgb/jsonhanhh/products')
    .then(res => res.json())
    .then(data => {
      renderProduct(data.filter(p => p.hot), productHot);
      renderProduct(data.filter(p => p.category === "laptop"), productLaptop);
      renderProduct(data.filter(p => p.category === "điện thoại"), productPhone);
    });
}

// ==========================
// Trang product.html
// ==========================
const productAll = document.getElementById('all-product');
const searchInput = document.getElementById('search-input');
const sortPrice = document.getElementById('sort-price');
let allProductsData = [];

if (productAll) {
  fetch('https://my-json-server.typicode.com/hoanganhyy9-rgb/jsonhanhh/products')
    .then(res => res.json())
    .then(data => {
      allProductsData = data;
      renderProduct(data, productAll);
    });

  if (searchInput) {
    searchInput.addEventListener('input', e => {
      const filtered = allProductsData.filter(p =>
        p.name.toLowerCase().includes(e.target.value.toLowerCase())
      );
      renderProduct(filtered, productAll);
    });
  }

  if (sortPrice) {
    sortPrice.addEventListener('change', e => {
      if (e.target.value === 'asc') allProductsData.sort((a, b) => a.price - b.price);
      else allProductsData.sort((a, b) => b.price - a.price);
      renderProduct(allProductsData, productAll);
    });
  }
}

// ==========================
// Trang detail.html
// ==========================
const detailDiv = document.getElementById('product-detail');
if (detailDiv) {
  const id = new URLSearchParams(window.location.search).get('id');
  fetch(`https://my-json-server.typicode.com/hoanganhyy9-rgb/jsonhanhh/products/${id}`)
    .then(res => res.json())
    .then(data => {
      const p = new Product(data.id, data.name, data.price, data.image, data.category, data.hot, data.description);
      detailDiv.innerHTML = p.renderDetail();
    });
}

// ==========================
// Trang admin.html
// ==========================
const adminTable = document.querySelector("#admin-product-table tbody");
const addForm = document.getElementById("add-product-form");

if (adminTable) {
  function loadAdminProducts() {
    fetch("https://my-json-server.typicode.com/hoanganhyy9-rgb/jsonhanhh/products")
      .then(res => res.json())
      .then(data => {
        adminTable.innerHTML = data.map(p => `
          <tr>
            <td>${p.id}</td>
            <td><img src="${p.image}" width="50"></td>
            <td>${p.name}</td>
            <td>${p.price.toLocaleString()} đ</td>
            <td>${p.category}</td>
            <td>${p.hot ? "🔥" : "❌"}</td>
          </tr>
        `).join("");
      });
  }

  loadAdminProducts();

  if (addForm) {
    addForm.addEventListener("submit", e => {
      e.preventDefault();
      alert("⚠️ Không thể thêm sản phẩm vì My JSON Server chỉ cho đọc dữ liệu!");
    });
  }
}
