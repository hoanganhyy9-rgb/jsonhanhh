// ==========================
// Cấu hình API
// ==========================
const API = "https://my-json-server.typicode.com/hoanganhyy9-rgb/jsonhanhh/products";

// ==========================
// Xử lý chọn ảnh từ máy
// ==========================
const adminImageFile = document.getElementById('admin-image-file');
const adminImage = document.getElementById('image');

if (adminImageFile) {
  let preview = document.createElement('img');
  preview.id = 'preview-img';
  preview.style = "max-width:120px;display:block;margin-top:8px;border-radius:8px;";
  adminImageFile.insertAdjacentElement('afterend', preview);

  adminImageFile.addEventListener('change', function () {
    const file = this.files[0];
    if (file) {
      adminImage.value = "images/" + file.name;
      preview.src = adminImage.value;
    }
  });
}

// ==========================
// Hàm tải danh sách sản phẩm
// ==========================
const tableBody = document.querySelector("#admin-product-table tbody");

function loadProducts() {
  fetch(API)
    .then(res => res.json())
    .then(products => {
      tableBody.innerHTML = products.map(p => `
        <tr>
          <td>${p.id}</td>
          <td><img src="${p.image}" alt="${p.name}" style="width:50px;height:50px;object-fit:cover;border-radius:8px;"></td>
          <td>${p.name}</td>
          <td>${p.price.toLocaleString()}đ</td>
          <td>${p.category}</td>
          <td>${p.hot ? "🔥" : "❌"}</td>
          <td>
            <button class="edit-btn" data-id="${p.id}" style="background:#3b82f6;color:#fff;border:none;padding:6px 10px;border-radius:6px;cursor:pointer;">✏️ Sửa</button>
            <button class="delete-btn" data-id="${p.id}" style="background:#ef4444;color:#fff;border:none;padding:6px 10px;border-radius:6px;cursor:pointer;">🗑️ Xóa</button>
          </td>
        </tr>
      `).join('');

      // Gán sự kiện nút Sửa / Xóa
      document.querySelectorAll(".edit-btn").forEach(btn => {
        btn.addEventListener("click", () => editProduct(btn.dataset.id));
      });

      document.querySelectorAll(".delete-btn").forEach(btn => {
        btn.addEventListener("click", () => deleteProduct(btn.dataset.id));
      });
    })
    .catch(err => console.error("❌ Lỗi tải sản phẩm:", err));
}

loadProducts();

// ==========================
// Thêm hoặc sửa sản phẩm
// ==========================
const form = document.getElementById("add-product-form");
if (form) {
  form.addEventListener("submit", e => {
    e.preventDefault();
    const id = document.getElementById("edit-id").value;
    const product = {
      name: document.getElementById("name").value,
      price: parseFloat(document.getElementById("price").value),
      image: document.getElementById("image").value,
      category: document.getElementById("category").value,
      description: document.getElementById("description").value,
      hot: document.getElementById("hot").checked
    };

    // Thông báo vì API là read-only
    alert("⚠️ My JSON Server chỉ cho đọc dữ liệu. Tác vụ này sẽ không lưu thật.");

    // Giả lập cập nhật giao diện (cho UX tốt)
    if (id) {
      alert("✅ Giả lập: Cập nhật sản phẩm thành công!");
    } else {
      alert("✅ Giả lập: Thêm sản phẩm mới thành công!");
    }

    form.reset();
    document.getElementById("edit-id").value = "";
    loadProducts();
  });
}

// ==========================
// Sửa sản phẩm
// ==========================
function editProduct(id) {
  fetch(`${API}/${id}`)
    .then(res => res.json())
    .then(p => {
      document.getElementById("edit-id").value = p.id;
      document.getElementById("name").value = p.name;
      document.getElementById("price").value = p.price;
      document.getElementById("image").value = p.image;
      document.getElementById("category").value = p.category;
      document.getElementById("description").value = p.description;
      document.getElementById("hot").checked = p.hot;

      const preview = document.getElementById("preview-img");
      if (preview) preview.src = p.image;

      window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

// ==========================
// Xóa sản phẩm
// ==========================
function deleteProduct(id) {
  if (confirm("🗑️ Bạn có chắc muốn xóa sản phẩm này không?")) {
    alert("⚠️ My JSON Server không cho xóa. Đây là hành động giả lập.");
    loadProducts();
  }
}
