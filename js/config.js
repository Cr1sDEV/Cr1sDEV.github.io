/**
 * Configuración central del portafolio de Cristóbal Soto (@Cr1sDEV).
 *
 * Si cambias tu nombre de usuario en GitHub o agregas el enlace de PlanifIA
 * en Google Play Store, basta con actualizar este archivo y todo el sitio
 * se actualizará automáticamente.
 */
window.PORTFOLIO_CONFIG = {
  name: "Cristóbal Soto",
  fullName: "Cristóbal Andrés Soto Valenzuela",
  handle: "Cr1sDEV",
  role: "Desarrollador Full-Stack · IA · Móvil & IoT",
  githubUsername: "Cr1sDEV",
  avatarUrl: "https://avatars.githubusercontent.com/u/284334171?v=4",

  // Pega aquí el enlace público de PlanifIA en Google Play Store cuando lo tengas a mano.
  // Si queda vacío, la web mostrará una insignia elegante de "Publicado en Google Play"
  // y los botones directos a los repositorios de PlanifIA.
  playStoreUrl: "",

  location: "Chile",

  // Opcional: agrega tu correo de contacto si deseas mostrar un botón de Email directo.
  email: "cristobalandres.sotovalenzuela@gmail.com",
  phone: "+56 9 4129 8173",

  getGithubProfileUrl() {
    return `https://github.com/${this.githubUsername}`;
  },

  getRepoUrl(repoName) {
    return `https://github.com/${this.githubUsername}/${repoName}`;
  },

  getPagesUrl(repoName) {
    return `https://${this.githubUsername.toLowerCase()}.github.io/${repoName}/`;
  },

  getPhoneDigits() {
    return (this.phone || "").replace(/\D+/g, "");
  },

  getPhoneHref() {
    const digits = this.getPhoneDigits();
    return digits ? `tel:+${digits}` : "";
  },

  getWhatsAppUrl() {
    const digits = this.getPhoneDigits();
    return digits ? `https://wa.me/${digits}` : "";
  },
};
