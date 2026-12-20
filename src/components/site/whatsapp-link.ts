/** wa.me deep link usable from Server and Client Components. */
export function whatsappHrefServer(number: string, text: string) {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
