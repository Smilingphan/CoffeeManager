const prisma = require("../config/prisma.config");
const moment = require("moment");
const LIMIT = 10;

const productService = {
  // Lấy danh sách sản phẩm với phân trang
  getProducts: async ({ page = 1 }) => {
    const [products, totalCount] = await prisma.$transaction([
      prisma.product.findMany({
        take: LIMIT,
        skip: (page - 1) * LIMIT,
        orderBy: { createdAt: "desc" },
        include: { categories: true },
      }),
      prisma.product.count(),
    ]);

    const totalPage = Math.ceil(totalCount / LIMIT);
    return { products, totalPage };
  },

  // Lấy chi tiết 1 sản phẩm
  getProductById: async (id) => {
    return prisma.product.findUnique({
      where: { id: Number(id) },
      include: { categories: true },
    });
  },

  // Tạo sản phẩm mới
  createProduct: async ({
    name,
    imageUrl,
    description,
    price,
    categoryIds = [],
  }) => {
    return prisma.product.create({
      data: {
        name,
        imageUrl,
        description,
        price,
        categories: {
          connect: categoryIds.map((id) => ({ id })),
        },
      },
    });
  },

  // Cập nhật sản phẩm
  updateProduct: async (
    id,
    { name, imageUrl, description, price, categoryIds }
  ) => {
    return prisma.product.update({
      where: { id: Number(id) },
      data: {
        name,
        imageUrl,
        description,
        price,
        categories: categoryIds
          ? {
              set: categoryIds.map((id) => ({ id })), // cập nhật category
            }
          : undefined,
      },
    });
  },

  // Xóa sản phẩm
  deleteProduct: async (id) => {
    return prisma.product.delete({
      where: { id: Number(id) },
    });
  },
};

module.exports = productService;
