document.addEventListener("DOMContentLoaded", () => {
  // Activa la clase 'activo' tras 200 ms de cargar el DOM
  setTimeout(() => {
    const header = document.getElementById("header");
    header.classList.add("activo");
  }, 200);
});