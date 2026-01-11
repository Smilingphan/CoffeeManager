import crypto from "crypto";
import qs from "qs";

/**
 * Format YYYYMMDDHHmmss theo GMT+7
 */
function formatDateVN(date) {
  const tz = 7 * 60 * 60 * 1000;
  const d = new Date(date.getTime() + tz);

  const yyyy = d.getFullYear();
  const MM = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");

  return `${yyyy}${MM}${dd}${hh}${mm}${ss}`;
}

export function buildVNPayUrl({ amount, orderInfo, orderType, returnUrl }) {
  const vnpUrl = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
  const vnp_TmnCode = "FRBFN4FG";
  const vnp_HashSecret = "VXN8KSI4BLN3XOR0AX8J2CN4RHR07W5U";

  const now = new Date();

  let vnp_Params = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode,
    vnp_Locale: "vn",
    vnp_CurrCode: "VND",
    vnp_TxnRef: Date.now().toString(),
    vnp_OrderInfo: orderInfo,
    vnp_OrderType: orderType,
    vnp_Amount: amount * 100,
    vnp_ReturnUrl: returnUrl,
    vnp_IpAddr: "127.0.0.1",
    vnp_CreateDate: formatDateVN(now),
    vnp_ExpireDate: formatDateVN(new Date(now.getTime() + 15 * 60 * 1000)),
  };

  // SORT PARAMS
  vnp_Params = Object.keys(vnp_Params)
    .sort()
    .reduce((acc, key) => {
      acc[key] = vnp_Params[key];
      return acc;
    }, {});

  // SIGN (KHÔNG ENCODE)
  const signData = qs.stringify(vnp_Params, { encode: false });
  const secureHash = crypto
    .createHmac("sha512", vnp_HashSecret)
    .update(signData)
    .digest("hex");

  // ADD HASH
  vnp_Params.vnp_SecureHash = secureHash;

  // BUILD URL (PHẢI ENCODE)
  return `${vnpUrl}?${qs.stringify(vnp_Params, { encode: true })}`;
}
