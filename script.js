// Gestion Avancée du Panier et Commande
let cartItems = [];
let count = 0;
const cartDisplay = document.getElementById('cart-count');

// Animation de chargement au démarrage
document.addEventListener('DOMContentLoaded', () => {
    // Animation des cartes produits
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        setTimeout(() => {
            card.style.transition = 'all 0.6s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });

    // Initialiser le panier
    updateCartDisplay();
});

// Gestion du panier avec animations avancées
document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', function(e) {
        const productCard = this.closest('.product-card');
        const productName = productCard.querySelector('h5').textContent;
        const productPrice = productCard.querySelector('.text-gold').textContent;
        const productImage = productCard.querySelector('img').src;
        
        // Vérifier si le produit est déjà dans le panier
        const existingItem = cartItems.find(item => item.name === productName);
        
        if (existingItem) {
            existingItem.quantity++;
        } else {
            cartItems.push({
                id: Date.now(),
                name: productName,
                price: productPrice,
                image: productImage,
                quantity: 1
            });
        }
        
        count = cartItems.reduce((total, item) => total + item.quantity, 0);
        cartDisplay.innerText = count;
        
        // Animation du badge du panier
        cartDisplay.style.transform = 'scale(1.3)';
        setTimeout(() => {
            cartDisplay.style.transform = 'scale(1)';
        }, 300);
        
        // Animation du bouton avec effet de vague
        this.innerHTML = '<i class="fas fa-check"></i> Ajouté !';
        this.classList.replace('btn-dark', 'btn-success');
        this.style.transform = 'scale(0.95)';
        
        setTimeout(() => {
            this.innerHTML = '<i class="fas fa-shopping-cart"></i> Ajouter au panier';
            this.classList.replace('btn-success', 'btn-dark');
            this.style.transform = 'scale(1)';
        }, 2000);

        // Notification flottante
        showNotification(`${productName} ajouté au panier !`);
        
        // Mettre à jour l'affichage du panier
        updateCartDisplay();
    });
});

// Mettre à jour l'affichage du panier
function updateCartDisplay() {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartEmpty = document.getElementById('cart-empty');
    const cartSummary = document.getElementById('cart-summary');
    const checkoutBtn = document.getElementById('checkout-btn');
    
    if (cartItems.length === 0) {
        cartEmpty.style.display = 'block';
        cartSummary.style.display = 'none';
        checkoutBtn.style.display = 'none';
        cartItemsContainer.innerHTML = '';
    } else {
        cartEmpty.style.display = 'none';
        cartSummary.style.display = 'block';
        checkoutBtn.style.display = 'block';
        
        // Afficher les items du panier
        cartItemsContainer.innerHTML = cartItems.map(item => `
            <div class="cart-item d-flex align-items-center mb-3 p-3 bg-light rounded">
                <img src="${item.image}" alt="${item.name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px;" class="me-3">
                <div class="flex-grow-1">
                    <h6 class="mb-1">${item.name}</h6>
                    <div class="d-flex align-items-center">
                        <button class="btn btn-sm btn-outline-secondary me-2" onclick="updateQuantity(${item.id}, -1)">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="fw-bold mx-2">Quantité: ${item.quantity}</span>
                        <button class="btn btn-sm btn-outline-secondary ms-2" onclick="updateQuantity(${item.id}, 1)">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <small class="text-muted">${item.price} × ${item.quantity}</small>
                </div>
                <button class="btn btn-sm btn-danger" onclick="removeFromCart(${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `).join('');
        
        // Calculer les totaux
        updateCartTotals();
    }
}

// Mettre à jour les totaux du panier
function updateCartTotals() {
    const subtotal = cartItems.reduce((total, item) => {
        const price = parseInt(item.price.replace(/[^\d]/g, ''));
        return total + (price * item.quantity);
    }, 0);
    
    const shipping = subtotal > 0 ? 0 : 0; // Livraison Payant
    const total = subtotal + shipping;
    
    document.getElementById('cart-subtotal').textContent = `${subtotal.toLocaleString()} 2000 FCFA`;
    document.getElementById('cart-shipping').textContent = shipping === 0 ? 'Payant' : `${shipping.toLocaleString()} 2000 FCFA`;
    document.getElementById('cart-total').textContent = `${total.toLocaleString()} 2000 FCFA`;
}

// Mettre à jour la quantité d'un item
function updateQuantity(itemId, change) {
    const item = cartItems.find(item => item.id === itemId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(itemId);
        } else {
            updateCartDisplay();
        }
    }
}

// Supprimer un item du panier
function removeFromCart(itemId) {
    cartItems = cartItems.filter(item => item.id !== itemId);
    count = cartItems.reduce((total, item) => total + item.quantity, 0);
    cartDisplay.innerText = count;
    updateCartDisplay();
    showNotification('Article supprimé du panier');
}

// Gestion du checkout
document.getElementById('checkout-btn').addEventListener('click', () => {
    const cartModal = bootstrap.Modal.getInstance(document.getElementById('cartModal'));
    cartModal.hide();
    const checkoutModal = new bootstrap.Modal(document.getElementById('checkoutModal'));
    checkoutModal.show();
});

// Confirmer la commande
document.getElementById('confirm-order').addEventListener('click', () => {
    const fullName = document.getElementById('fullName').value;
    const phone = document.getElementById('phone').value;
    const address = document.getElementById('address').value;
    const paymentMethod = document.getElementById('payment-method').value;
    const notes = document.getElementById('notes').value;
    
    // Validation
    if (!fullName || !phone || !address || !paymentMethod) {
        showNotification('Veuillez remplir tous les champs obligatoires', 'error');
        return;
    }
    
    // Préparer la commande
    const order = {
        customer: { fullName, phone, address },
        items: cartItems,
        paymentMethod,
        notes,
        total: document.getElementById('cart-total').textContent,
        date: new Date().toISOString()
    };
    
    // Simuler l'envoi de la commande
    console.log('Commande:', order);
    
    // Envoyer via WhatsApp
    const whatsappMessage = `🛍 *NOUVELLE COMMANDE* 🛍\n\n` +
        `*Client:* ${fullName}\n` +
        `*Téléphone:* ${phone}\n` +
        `*Adresse:* ${address}\n` +
        `*Paiement:* ${paymentMethod.toUpperCase()}\n\n` +
        `*Articles Commandés:*\n` +
        cartItems.map(item => `• ${item.name} (${item.quantity}x) - ${item.price}`).join('\n') + `\n\n` +
        `*Total:* ${order.total}\n\n` +
        `*Notes:* ${notes || 'Aucune'}`;
    
    const whatsappUrl = `https://wa.me/221785561345?text=${encodeURIComponent(whatsappMessage)}`;
    window.open(whatsappUrl, '_blank');
    
    // Vider le panier
    cartItems = [];
    count = 0;
    cartDisplay.innerText = count;
    
    // Fermer les modales
    bootstrap.Modal.getInstance(document.getElementById('checkoutModal')).hide();
    
    // Message de confirmation
    showNotification('Commande envoyée avec succès ! Nous vous contacterons rapidement.', 'success');
    
    // Réinitialiser le formulaire
    document.getElementById('checkout-form').reset();
});

// Système de notifications
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = 'notification-toast';
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle text-success' : 'fa-exclamation-circle text-danger'} me-2"></i>
            <span>${message}</span>
        </div>
    `;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: black;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        z-index: 10000;
        transform: translateX(400px);
        transition: all 0.3s ease;
        max-width: 300px;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Animation avancée au scroll avec effet parallaxe
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const parallax = document.querySelector('.hero-section');
    if (parallax) {
        parallax.style.transform = `translateY(${scrolled * 0.5}px)`;
    }

    // Effet d'apparition progressive des éléments
    const reveals = document.querySelectorAll('.product-card, .testimonial-card, .gallery-item, .feature-item, .stat-item');
    reveals.forEach(el => {
        const windowHeight = window.innerHeight;
        const revealTop = el.getBoundingClientRect().top;
        const revealPoint = 150;
        
        if (revealTop < windowHeight - revealPoint) {
            el.style.opacity = "1";
            el.style.transform = "translateY(0)";
        } else {
            el.style.opacity = "0";
            el.style.transform = "translateY(30px)";
        }
    });
});

// Effet de brillance sur les images de la galerie
document.querySelectorAll('.gallery-img').forEach(img => {
    img.addEventListener('mouseenter', function() {
        this.style.filter = 'brightness(1.2) saturate(1.3) contrast(1.1)';
    });
    
    img.addEventListener('mouseleave', function() {
        this.style.filter = 'brightness(1) saturate(1) contrast(1)';
    });
});

// Animation des onglets de navigation
document.querySelectorAll('.nav-pills .nav-link').forEach(link => {
    link.addEventListener('click', function() {
        // Animation de transition entre les onglets
        const targetPane = document.querySelector(this.getAttribute('data-bs-target'));
        if (targetPane) {
            targetPane.style.opacity = '0';
            setTimeout(() => {
                targetPane.style.transition = 'opacity 0.3s ease';
                targetPane.style.opacity = '1';
            }, 100);
        }
    });
});

// Effet de typing sur le titre principal
function typeWriter() {
    const title = document.querySelector('.hero-content h1');
    if (title) {
        const text = title.textContent;
        title.textContent = '';
        let i = 0;
        
        function type() {
            if (i < text.length) {
                title.textContent += text.charAt(i);
                i++;
                setTimeout(type, 100);
            }
        }
        
        setTimeout(type, 500);
    }
}

// Lancer l'effet de typing au chargement
typeWriter();

// Animation des compteurs statistiques
function animateCounters() {
    const counters = document.querySelectorAll('.counter');
    
    counters.forEach(counter => {
        const target = +counter.getAttribute('data-target');
        const increment = target / 200;
        
        const updateCounter = () => {
            const current = +counter.innerText;
            
            if (current < target) {
                counter.innerText = Math.ceil(current + increment);
                setTimeout(updateCounter, 10);
            } else {
                counter.innerText = target;
                if (counter.getAttribute('data-target') === '5') {
                    counter.innerText = '5';
                }
            }
        };
        
        updateCounter();
    });
}

// Détecter quand les compteurs sont visibles
const observerOptions = {
    threshold: 0.5,
    rootMargin: '0px'
};

const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounters();
            counterObserver.unobserve(entry.target);
        }
    });
}, observerOptions);

const statsSection = document.querySelector('.hero-stats');
if (statsSection) {
    counterObserver.observe(statsSection);
}

// Animation des badges statistiques
document.querySelectorAll('.badge').forEach((badge, index) => {
    badge.style.opacity = '0';
    badge.style.transform = 'scale(0.5)';
    
    setTimeout(() => {
        badge.style.transition = 'all 0.5s ease';
        badge.style.opacity = '1';
        badge.style.transform = 'scale(1)';
    }, 1000 + index * 200);
});

// Effet de particules flottantes en arrière-plan
function createFloatingParticle() {
    const particle = document.createElement('div');
    particle.style.cssText = `
        position: fixed;
        width: ${Math.random() * 4 + 2}px;
        height: ${Math.random() * 4 + 2}px;
        background: linear-gradient(45deg, var(--purple), var(--rose));
        border-radius: 50%;
        pointer-events: none;
        z-index: -1;
        left: ${Math.random() * 100}%;
        top: 100%;
        opacity: ${Math.random() * 0.5 + 0.3};
        animation: floatUp ${Math.random() * 10 + 10}s linear infinite;
    `;
    
    document.body.appendChild(particle);
    
    setTimeout(() => {
        particle.remove();
    }, 20000);
}

// Créer des particules régulièrement
setInterval(createFloatingParticle, 2000);

// Ajouter l'animation CSS pour les particules
const style = document.createElement('style');
style.textContent = `
    @keyframes floatUp {
        to {
            transform: translateY(-100vh) rotate(360deg);
            opacity: 0;
        }
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        font-weight: 500;
    }
    
    .cart-item {
        transition: all 0.3s ease;
    }
    
    .cart-item:hover {
        background: rgba(212, 175, 55, 0.1);
    }
`;
document.head.appendChild(style);