import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const receipts: Translation<Messages["receipts"]> = {
  label: "Recibo (opcional)",
  scan: "Escanear un recibo",
  fill: "Rellenar desde un recibo",
  fillHint: "Añade una foto o un PDF y los datos se rellenan solos. Solo tienes que revisarlos. El recibo se guarda con el gasto.",
  replace: "Cambiar el recibo",
  open: "Recibo",
  remove: "Quitar el recibo",
  hint: "Una foto o PDF del recibo rellena el gasto.",
  nothing: "No se encontró un total ni un comercio en este recibo. Rellena el gasto a mano.",
  fields: {
    title: "título",
    amount: "importe",
    currency: "moneda",
    date: "fecha",
    category: "categoría",
  },
  errors: {
    chooseFile: "Elige una foto o un PDF del recibo.",
    readFailed: "No se pudo leer este recibo. Rellena el gasto a mano.",
  },
};

export default receipts;
