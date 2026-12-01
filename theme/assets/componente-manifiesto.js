/* Manifiesto (página "Quiénes somos", SPEC-010): cada párrafo aparece suave al bajar.
   Sin JavaScript, en el editor del tema o con "reducir movimiento", el texto se ve completo desde el inicio. */
class ManifiestoNoctra extends HTMLElement {
  connectedCallback() {
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducir) {
      this.querySelectorAll('video').forEach((video) => video.pause());
      return;
    }
    if (window.Shopify?.designMode || !('IntersectionObserver' in window)) return;

    this.observador = new IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add('es-visible');
        this.observador.unobserve(entrada.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    this.querySelectorAll('.manifiesto__bloque').forEach((bloque) => this.observador.observe(bloque));
    this.classList.add('manifiesto--animado');
  }

  disconnectedCallback() {
    this.observador?.disconnect();
  }
}

if (!customElements.get('manifiesto-noctra')) customElements.define('manifiesto-noctra', ManifiestoNoctra);
