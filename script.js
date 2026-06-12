document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Loader de Carga Inicial ---
    const loader = document.getElementById('loader');
    setTimeout(() => {
        loader.style.opacity = '0';
        setTimeout(() => loader.style.display = 'none', 500);
    }, 800);

    // --- 2. Modo Oscuro ---
    const darkModeBtn = document.getElementById('darkModeToggle');
    const body = document.body;
    const icon = darkModeBtn.querySelector('i');

    // Verificar preferencia guardada
    if(localStorage.getItem('darkMode') === 'enabled') {
        body.classList.add('dark-mode');
        icon.classList.replace('fa-moon', 'fa-sun');
    }

    darkModeBtn.addEventListener('click', () => {
        body.classList.toggle('dark-mode');
        if(body.classList.contains('dark-mode')) {
            localStorage.setItem('darkMode', 'enabled');
            icon.classList.replace('fa-moon', 'fa-sun');
        } else {
            localStorage.setItem('darkMode', 'disabled');
            icon.classList.replace('fa-sun', 'fa-moon');
        }
    });

    // --- 3. Scroll Reveal Animaciones ---
    const reveals = document.querySelectorAll('.reveal');
    const revealOnScroll = () => {
        const windowHeight = window.innerHeight;
        const elementVisible = 100;
        reveals.forEach(reveal => {
            const elementTop = reveal.getBoundingClientRect().top;
            if (elementTop < windowHeight - elementVisible) {
                reveal.classList.add('active');
            }
        });
    };
    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll(); // Trigger inicial

    // --- 4. Botón Volver Arriba ---
    const backToTopBtn = document.getElementById('backToTop');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    });
    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // --- 5. Animación de Contadores (Impacto Social) ---
    const counters = document.querySelectorAll('.counter');
    let hasCounted = false;

    const countUp = () => {
        counters.forEach(counter => {
            const target = +counter.getAttribute('data-target');
            const updateCount = () => {
                const current = +counter.innerText;
                const increment = target / 100; // Velocidad
                if (current < target) {
                    counter.innerText = Math.ceil(current + increment);
                    setTimeout(updateCount, 20);
                } else {
                    counter.innerText = target;
                }
            };
            updateCount();
        });
    };

    const counterSection = document.getElementById('counter-section');
    const observer = new IntersectionObserver((entries) => {
        if(entries[0].isIntersecting && !hasCounted) {
            countUp();
            hasCounted = true;
        }
    }, { threshold: 0.5 });
    
    if(counterSection) observer.observe(counterSection);

    // --- 6. Carrito de Compras ---
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartCount = document.getElementById('cartCount');
    const cartBody = document.getElementById('cartBody');
    const cartTotal = document.getElementById('cartTotal');

    // Agregar al carrito
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = e.target.getAttribute('data-id');
            const name = e.target.getAttribute('data-name');
            const price = parseFloat(e.target.getAttribute('data-price'));

            const existingItem = cart.find(item => item.id === id);
            if (existingItem) {
                existingItem.qty += 1;
            } else {
                cart.push({ id, name, price, qty: 1 });
            }
            updateCartUI();
            
            // Feedback visual en el botón
            const originalText = e.target.innerText;
            e.target.innerText = '¡Agregado!';
            e.target.classList.replace('btn-primary', 'btn-success');
            setTimeout(() => {
                e.target.innerText = originalText;
                e.target.classList.replace('btn-success', 'btn-primary');
            }, 1000);
        });
    });

    // Actualizar Interfaz del Carrito
    window.updateCartUI = () => {
        cartBody.innerHTML = '';
        let total = 0;
        let count = 0;

        if (cart.length === 0) {
            cartBody.innerHTML = '<p class="text-center text-muted my-3">Tu carrito está vacío.</p>';
        } else {
            cart.forEach((item, index) => {
                total += item.price * item.qty;
                count += item.qty;
                cartBody.innerHTML += `
                    <div class="d-flex justify-content-between align-items-center mb-3 border-bottom pb-2">
                        <div>
                            <h6 class="mb-0 fw-bold">${item.name}</h6>
                            <small class="text-muted">${item.price} Bs. c/u</small>
                        </div>
                        <div class="d-flex align-items-center gap-2">
                            <button class="btn btn-sm btn-outline-secondary" onclick="changeQty(${index}, -1)">-</button>
                            <span>${item.qty}</span>
                            <button class="btn btn-sm btn-outline-secondary" onclick="changeQty(${index}, 1)">+</button>
                            <button class="btn btn-sm btn-danger ms-2" onclick="removeItem(${index})"><i class="fas fa-trash"></i></button>
                        </div>
                    </div>
                `;
            });
        }
        
        cartCount.innerText = count;
        // Nota financiera: El precio base solicitado es 8 Bs. Con factura es 8.05 Bs.
        cartTotal.innerText = total.toFixed(2);
        localStorage.setItem('cart', JSON.stringify(cart));
    };

    window.changeQty = (index, delta) => {
        cart[index].qty += delta;
        if (cart[index].qty <= 0) cart.splice(index, 1);
        updateCartUI();
    };

    window.removeItem = (index) => {
        cart.splice(index, 1);
        updateCartUI();
    };

    window.checkout = () => {
        if(cart.length === 0) {
            alert("Tu carrito está vacío. Agrega algunos Mochis primero.");
            return;
        }
        // Cerrar modal actual
        const cartModal = bootstrap.Modal.getInstance(document.getElementById('cartModal'));
        cartModal.hide();
        // Redirigir suavemente al formulario de contacto/pedido
        window.scrollTo({
            top: document.getElementById('contacto').offsetTop - 70,
            behavior: 'smooth'
        });
    };

    // --- 7. Validación de Formulario (Bootstrap) ---
    const orderForm = document.getElementById('orderForm');
    orderForm.addEventListener('submit', function (event) {
        event.preventDefault();
        if (!orderForm.checkValidity()) {
            event.stopPropagation();
        } else {
            if(cart.length === 0) {
                alert("Debes agregar productos al carrito antes de confirmar el pedido.");
                return;
            }
            const toast = new bootstrap.Toast(
                document.getElementById('successToast')
            );
            toast.show();
            cart = [];
            updateCartUI();
            orderForm.reset();
            orderForm.classList.remove('was-validated');
            return;
        }
        orderForm.classList.add('was-validated');
    }, false);
document.getElementById("fechaActual").innerText =
"Fecha: " + new Date().toLocaleDateString();
    
});