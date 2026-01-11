import nodemailer from "nodemailer";

export const mail = nodemailer.createTransport({
  service: "gmail",
  host: "smtp.gmail.com",
  auth: {
    user: process.env.GOOGLE_APP_ACCOUNT,
    pass: process.env.GOOGLE_APP_PASSWORD,
  },
});
export async function sendOrderCompletedEmail({ to, order }) {
  if (!to) return;

  await mail.sendMail({
    from: `"Cafe Manager" <${process.env.GOOGLE_APP_ACCOUNT}>`,
    to,
    subject: `Đơn hàng #${order.id} đã hoàn thành`,
    html: `
      <h2>☕ Cafe Manager</h2>
      <p>Đơn hàng <b>#${order.id}</b> của bạn đã <b>HOÀN THÀNH</b>.</p>
      <p>Tổng tiền: <b>${order.total.toLocaleString("vi-VN")}₫</b></p>
    `,
  });
}
