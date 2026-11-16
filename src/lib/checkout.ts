export interface CheckoutForm {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postcode: string;
  country: string;
  cardName: string;
  cardNumber: string;
  expiry: string;
  cvc: string;
}

export const EMPTY_CHECKOUT: CheckoutForm = {
  fullName: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  postcode: "",
  country: "India",
  cardName: "",
  cardNumber: "",
  expiry: "",
  cvc: "",
};

export function luhn(num: string): boolean {
  const digits = num.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let dbl = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (dbl) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    dbl = !dbl;
  }
  return sum % 10 === 0;
}

export function expiryValid(exp: string, now = new Date()): boolean {
  const m = exp.match(/^(\d{2})\s*\/\s*(\d{2})$/);
  if (!m) return false;
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return false;
  const endOfMonth = new Date(year, month, 1);
  return endOfMonth > now;
}

export function validateCheckout(f: CheckoutForm): Partial<Record<keyof CheckoutForm, string>> {
  const e: Partial<Record<keyof CheckoutForm, string>> = {};
  if (f.fullName.trim().length < 2) e.fullName = "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Please enter a valid email.";
  if (f.phone.replace(/\D/g, "").length < 8) e.phone = "Please enter a valid phone number.";
  if (f.address.trim().length < 5) e.address = "Please enter your street address.";
  if (f.city.trim().length < 2) e.city = "Please enter your city.";
  if (!/^[A-Za-z0-9 -]{3,10}$/.test(f.postcode.trim())) e.postcode = "Please enter a valid postal code.";
  if (!f.country.trim()) e.country = "Please enter your country.";
  if (f.cardName.trim().length < 2) e.cardName = "Name as it appears on the card.";
  if (!luhn(f.cardNumber)) e.cardNumber = "Card number looks incorrect.";
  if (!expiryValid(f.expiry)) e.expiry = "Use MM/YY, not expired.";
  if (!/^\d{3,4}$/.test(f.cvc.trim())) e.cvc = "3 or 4 digits.";
  return e;
}

export const formatCardNumber = (v: string) =>
  v.replace(/\D/g, "").slice(0, 19).replace(/(.{4})/g, "$1 ").trim();

export const formatExpiry = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};
