/** Bảng chữ Crockford: bỏ I, L, O, U cho khỏi đọc nhầm. 16 ký tự = 80 bit, không đoán mò được. */
const ABC = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const LEN = 16;

export const makeCode = () => Array.from(crypto.getRandomValues(new Uint8Array(LEN)), (b) => ABC[b & 31]).join("");
/** Nhận mã gõ tay (có gạch, chữ thường, O thay 0…) hoặc cả liên kết. Trả về null nếu không phải mã. */
export function readCode(text: string): string | null {
  const s = text.replace(/^.*#sync=/, "").toUpperCase().replace(/[\s-]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
  return s.length === LEN && [...s].every((c) => ABC.includes(c)) ? s : null;
}
export const showCode = (code: string) => code.match(/.{4}/g)!.join("-");
