const productService = require("../services/product.service");

const productController = {
  // GET /products?page=1
  getProducts: async (req, res, next) => {
    try {
      const page = Number(req.query.page) || 1;
      const { products, totalPage } = await productService.getProducts({
        page,
      });
      res.status(200).json({ success: true, products, totalPage });
    } catch (error) {
      next(error);
    }
  },

  // GET /products/:id
  getProductById: async (req, res, next) => {
    try {
      const product = await productService.getProductById(req.params.id);
      if (!product)
        return res
          .status(404)
          .json({ success: false, message: "Sản phẩm không tồn tại" });
      res.status(200).json({ success: true, product });
    } catch (error) {
      next(error);
    }
  },

  // POST /products
  createProduct: async (req, res, next) => {
    try {
      const { name, imageUrl, description, price, categoryIds } = req.body;
      const product = await productService.createProduct({
        name,
        imageUrl,
        description,
        price,
        categoryIds,
      });
      res
        .status(201)
        .json({ success: true, message: "Thêm sản phẩm thành công", product });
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
        description,
        price,
        categoryIds,
      });
      res.status(200).json({ success: true, message: "Cập nhật sản phẩm thành công", product });
    } catch (error) {
      next(error);
    }
  },

  // DELETE /products/:id
  deleteProduct: async (req, res, next) => {
    try {
      await productService.deleteProduct(req.params.id);
      res
        .status(200)
        .json({ success: true, message: "Xóa sản phẩm thành công" });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = productController;
