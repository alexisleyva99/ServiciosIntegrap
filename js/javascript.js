document.addEventListener("DOMContentLoaded", () => {
  const curtain = document.getElementById('curtain-overlay');

  if (!curtain) {
    console.error("No se encontró el elemento #curtain-overlay");
    return;
  }

  setTimeout(() => {
    console.log("Levantando telón...");
    curtain.classList.add('lift-up');

    setTimeout(() => {
      curtain.style.display = 'none';
      console.log("Telón ocultado por completo.");
    }, 800);
  }, 1000);
  
  // Activa la clase 'activo' tras 200 ms de cargar el DOM
  setTimeout(() => {
    const header = document.getElementById("header");
    header.classList.add("activo");
  }, 2000);

  // --- 2. LÓGICA DEL CARRUSEL DE IMÁGENES DEL HERO ---
  const heroSection = document.querySelector('.hero');

  // Reemplaza o agrega aquí las rutas de tus imágenes
  const heroImages = [
    'img/work/imagen11.jpeg',
    'img/work/imagen3.jpeg',
    'img/work/imagen5.jpeg',
    'img/mantenimiento.jpg'
  ];

  let currentIndex = 0;
  const TIEMPO_CAMBIO = 5000; // Cambia de imagen cada 5 segundos (5000 ms)

  if (heroSection && heroImages.length > 0) {
    setInterval(() => {
      // Pasa a la siguiente imagen en el arreglo
      currentIndex = (currentIndex + 1) % heroImages.length;
      
      // Actualiza el fondo del elemento .hero
      heroSection.style.backgroundImage = `url('${heroImages[currentIndex]}')`;
    }, TIEMPO_CAMBIO);
  }

  //section.scrollIntoView({ behavior: 'smooth' });
});


// Detector de scroll (Intersection Observer)
const observerOptions = { threshold: 0.3 };

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('active');
    } else {
      entry.target.classList.remove('active');
    }
  });
}, observerOptions);

const section = document.getElementById('cobertura');
observer.observe(section);
