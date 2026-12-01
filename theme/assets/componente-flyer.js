/* Flyer de promociones (MVP). Se abre solo en el inicio, salvo que el cliente lo haya cerrado hace
   menos de N horas (localStorage; si no hay almacenamiento, no vuelve a abrirse en esta visita).
   Cualquier enlace a "#promociones" lo abre desde cualquier página. Cerrar: X, Escape, clic afuera
   o cualquiera de sus botones (base de diálogos en theme.js). */
const CLAVE_FLYER = 'noctra-flyer-cerrado';
let flyerCerradoEnVisita = false;

class FlyerPromociones extends HTMLElement {
  connectedCallback() {
    this.dialogo = this.querySelector('dialog');
    if (!this.dialogo || typeof this.dialogo.showModal !== 'function') return;
    this.horas = Number(this.dataset.horas) || 24;

    this.dialogo.addEventListener('close', () => {
      document.documentElement.classList.remove('flyer-abierto');
      this.recordarCierre();
    });

    this.alClic = (evento) => {
      const enlace = evento.target.closest('a[href*="#promociones"]');
      if (!enlace || this.dialogo.contains(enlace)) return;
      evento.preventDefault();
      this.dialogo.abridor = enlace;
      this.abrir();
    };
    document.addEventListener('click', this.alClic);

    if (window.location.hash === '#promociones') this.abrir();
    else if (this.hasAttribute('data-auto') && !window.Shopify?.designMode && !this.cerradoHacePoco()) this.abrir();
  }

  disconnectedCallback() {
    document.removeEventListener('click', this.alClic);
  }

  abrir() {
    if (this.dialogo.open) return;
    document.documentElement.classList.add('flyer-abierto');
    this.dialogo.showModal();
  }

  cerradoHacePoco() {
    if (flyerCerradoEnVisita) return true;
    try {
      const cuando = Number(localStorage.getItem(CLAVE_FLYER));
      return Boolean(cuando) && Date.now() - cuando < this.horas * 3600 * 1000;
    } catch (_) {
      return false;
    }
  }

  recordarCierre() {
    flyerCerradoEnVisita = true;
    try { localStorage.setItem(CLAVE_FLYER, String(Date.now())); } catch (_) { /* sin almacenamiento: solo esta visita */ }
  }
}

if (!customElements.get('flyer-promociones')) customElements.define('flyer-promociones', FlyerPromociones);
