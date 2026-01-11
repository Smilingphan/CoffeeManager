import productService from "../services/product.service.js";

const productController = {
  // GET /products?page=1
  getProducts: async (req, res, next) => {
    try {
      const page = Number(req.query.page) || 1;
      const { products, totalPage } = await productService.getProducts({
        page,
      });

      // 🔧 Thêm đoạn này để xử lý URL ảnh
      const productsWithFullUrl = products.map((p) => ({
        ...p,
        imageUrl: p.imageUrl
          ? p.imageUrl.startsWith("http")
            ? p.imageUrl
            : `http://localhost:5000${p.imageUrl}`
          : null,
      }));

      res.status(200).json({
        success: true,
        products: productsWithFullUrl,
        totalPage,
      });
    } catch (error) {
      next(error);
    }
  },

  // GET /products/:id
  getProductById: async (req, res, next) => {
    try {
      const product = await productService.getProductById(req.params.id);
      if (!product) {
        return res
          .status(404)
          .json({ success: false, message: "Sản phẩm không tồn tại" });
      }
      res.status(200).json({ success: true, product });
    } catch (error) {
      next(error);
    }
  },

  // POST /products
  createProduct: async (req, res, next) => {
    try {
      const { name, description, price, categoryIds } = req.body;

      // Nếu categoryIds là string JSON, parse thành mảng
      const categories = categoryIds ? JSON.parse(categoryIds) : [];

      const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

      const product = await productService.createProduct({
        name,
        imageUrl,
        type: req.body.type,
        description,
        price: Number(price),
        categoryIds: categories,
      });

      res.status(201).json({
        success: true,
        message: "Thêm sản phẩm thành công",
        product,
      });
    } catch (error) {
      next(error);
    }
  },

  // PUT /products/:id
  updateProduct: async (req, res, next) => {
    try {
      const { name, imageUrl, description, price, categoryIds } = req.body;
      const product = await productService.updateProduct(req.params.id, {
        name,
        imageUrl,
        type: req.body.type,
        description,
        price,
        categoryIds,
      });
      res.status(200).json({
        success: true,
        message: "Cập nhật sản phẩm thành công",
        product,
      });
    } catch (error) {
      next(error);
    }
  },

  // DELETE /products/:id
  deleteProduct: async (req, res, next) => {
    try {
      await productService.deleteProduct(req.params.id);
      res.status(200).json({
        success: true,
        message: "Xóa sản phẩm thành công",
      });
    } catch (error) {
      next(error);
    }
  },
};

export default productController;
