// state.js : menyimpan salinan data terakhir yang diambil dari server.
// Sumber kebenaran sekarang ADA DI DATABASE; array ini hanya cache untuk ditampilkan.

let plants = [];
let categories = [];

export const setPlants = (list) => { plants = list; };
export const getPlants = () => [...plants];
export const getPlantById = (id) => plants.find((plant) => plant.id === id);

export const setCategories = (list) => { categories = list; };
export const getCategories = () => [...categories];
