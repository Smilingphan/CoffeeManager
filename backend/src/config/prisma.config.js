import pkg from "@prisma/client"; // import default
const { PrismaClient } = pkg; // lấy PrismaClient từ default

const prisma = new PrismaClient();

export default prisma;
