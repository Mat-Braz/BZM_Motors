import { database } from "../services/connectionFirebase";
import { ref, push, get, update, remove } from "firebase/database";
import { Carro } from "../src/models/Carro";

const PATH = "carros";

export const carroService = {
  async create(carro: Omit<Carro, "id">) {
    const carroRef = ref(database, PATH);
    // Remove campos null/undefined antes de salvar
    const carroLimpo = Object.fromEntries(
      Object.entries(carro).filter(([_, v]) => v !== null && v !== undefined),
    );
    await push(carroRef, carroLimpo);
  },

  async getAll(): Promise<Carro[]> {
    const snapshot = await get(ref(database, PATH));
    const data = snapshot.val();
    const carros: Carro[] = [];

    if (!data) return carros; // ← adicione essa linha

    for (let id in data) {
      carros.push({ id, ...data[id] });
    }
    return carros;
  },

  async update(id: string, carro: Carro) {
    const carroRef = ref(database, `${PATH}/${id}`);
    await update(carroRef, carro);
  },

  async delete(id: string) {
    const carroRef = ref(database, `${PATH}/${id}`);
    await remove(carroRef);
  },
};
