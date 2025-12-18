const products = [
    {
        id: 1,
        name: "IN THE SKY",
        subtitle: "Iconic Eau de Parfum",
        description: "Mandarin | Cardamom | Tonka Bean",
        fullDescription: "Experience the ethereal elegance of Gold in the Sky, a captivating fragrance that blends fresh citrus top notes with a heart of delicate florals and warm woody undertones.",
        price: 999,
        originalPrice: 1699,
        discount: 41,
        image: "images/inthesky.png",
        reviews: 122,
        rating: 5,
        type: "Eau de Parfum",
        size: "50ML",
        gender: "Unisex",
        notes: "Mandarin | Cardamom | Tonka Bean"
    },
    {
        id: 2,
        name: "7 HEAVEN",
        subtitle: "Luxurious Parfum",
        description: "Rose Vanilla | Oud | Musk",
        fullDescription: "Immerse yourself in the divine essence of 7 Heaven, where citrus freshness meets deep woody undertones, creating an unforgettable aromatic journey.",
        price: 999,
        originalPrice: 1699,
        discount: 41,
        image: "images/7heaven.png",
        reviews: 98,
        rating: 5,
        type: "Eau de Parfum",
        size: "50ML",
        gender: "Unisex",
        notes: "Rose Vanilla | Oud | Musk"
    },
    {
        id: 3,
        name: "ON LOOP",
        subtitle: "Premium Fragrance",
        description: "Chocolate | Vanilla| Honey",
        fullDescription: "Discover the endless allure of Gold on Loop, a sophisticated blend that loops between fresh florals, sweet fruits, and warm woods in perfect harmony.",
        price: 999,
        originalPrice: 1699,
        discount: 41,
        image: "images/on_loop.jpg",
        reviews: 156,
        rating: 5,
        type: "Eau de Parfum",
        size: "50ML",
        gender: "Unisex",
        notes: "Chocolate | Vanilla | Honey"
    }
];
        // Cart functionality
        let cart = [];

        // Initialize
        document.addEventListener('DOMContentLoaded', function() {
            loadProducts();
            initializeEventListeners();
            initializeScrollAnimations();
            loadCartFromStorage();
        });

        // Load products into grid
        function loadProducts() {
            const productsGrid = document.getElementById('products-grid');
            
            products.forEach((product, index) => {
                const productCard = document.createElement('div');
                productCard.className = 'product-card';
                productCard.style.animationDelay = `${index * 0.1}s`;
                
                productCard.innerHTML = `
                    <div class="product-image-container">
                        <img src="${product.image}" alt="${product.name}" class="product-image">
                    </div>
                    <div class="product-info">
                        <h3 class="product-name">${product.name}</h3>
                        <p class="product-description">${product.description}</p>
                        <p class="product-price">₹${product.price.toFixed(2)}</p>
                        <button class="add-to-cart" onclick="addToCart(${product.id}, event)">Add to Cart</button>
                    </div>
                `;
                
                // Add click event to redirect to product page (except for button)
                productCard.addEventListener('click', function(e) {
                    if (!e.target.classList.contains('add-to-cart')) {
                        window.location.href = `product.html?id=${product.id}`;
                    }
                });
                
                productsGrid.appendChild(productCard);
            });
        }

        // Open product modal
        function openProductModal(productId) {
            const product = products.find(p => p.id === productId);
            const modal = document.getElementById('product-modal');
            const modalBody = document.getElementById('modal-body');
            
            modalBody.innerHTML = `
                <div class="modal-image">
                    <img src="${product.image}" alt="${product.name}">
                </div>
                <div class="modal-details">
                    <h2>${product.name}</h2>
                    <p class="product-description">${product.fullDescription}</p>
                    <div class="fragrance-notes-detail">
                        <h3 style="font-family: var(--font-display); color: var(--color-dark-green); margin: 2rem 0 1rem;">Fragrance Notes</h3>
                        <p style="color: var(--color-sage-green); margin-bottom: 0.5rem;"><strong>Top Notes:</strong> ${product.notes.top}</p>
                        <p style="color: var(--color-sage-green); margin-bottom: 0.5rem;"><strong>Heart Notes:</strong> ${product.notes.heart}</p>
                        <p style="color: var(--color-sage-green); margin-bottom: 2rem;"><strong>Base Notes:</strong> ${product.notes.base}</p>
                    </div>
                    <p class="product-price">₹${product.price.toFixed(2)}</p>
                    <button class="add-to-cart" onclick="addToCart(${product.id}, event)">Add to Cart</button>
                </div>
            `;
            
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }

        // Close modal
        function closeModal() {
            const modal = document.getElementById('product-modal');
            modal.classList.remove('active');
            document.body.style.overflow = 'auto';
        }

        // Add to cart
        function addToCart(productId, event) {
            event.stopPropagation();
            
            const product = products.find(p => p.id === productId);
            const existingItem = cart.find(item => item.id === productId);
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    ...product,
                    quantity: 1
                });
            }
            
            updateCart();
            saveCartToStorage();
            
            // Show feedback
            const button = event.target;
            const originalText = button.textContent;
            button.textContent = 'Added!';
            button.style.backgroundColor = 'var(--color-sage-green)';
            
            setTimeout(() => {
                button.textContent = originalText;
                button.style.backgroundColor = '';
            }, 1000);
        }

        // Remove from cart
        function removeFromCart(productId) {
            cart = cart.filter(item => item.id !== productId);
            updateCart();
            saveCartToStorage();
            
            // Keep cart open when removing items
            const cartSidebar = document.getElementById('cart-sidebar');
            if (cartSidebar && !cartSidebar.classList.contains('active')) {
                cartSidebar.classList.add('active');
            }
        } 

        // Update cart display
        function updateCart() {
            const cartItems = document.getElementById('cart-items');
            const cartCount = document.getElementById('cart-count');
            const cartTotal = document.getElementById('cart-total');
            
            // Update count
            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            cartCount.textContent = totalItems;
            
            // Update total
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            cartTotal.textContent = `₹${total.toFixed(2)}`;
            
            // Update items display
            if (cart.length === 0) {
                cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
            } else {
                cartItems.innerHTML = cart.map(item => `
                    <div class="cart-item">
                        <img src="${item.image}" alt="${item.name}">
                        <div class="cart-item-details">
                            <h4>${item.name}</h4>
                            <p>Quantity: ${item.quantity}</p>
                            <p class="cart-item-price">₹${(item.price * item.quantity).toFixed(2)}</p>
                        </div>
                        <button class="remove-from-cart" onclick="removeFromCart(${item.id})">×</button>
                    </div>
                `).join('');
            } 
        }

        // Save cart to localStorage
        function saveCartToStorage() {
            localStorage.setItem('perfumeCart', JSON.stringify(cart));
        }

        // Load cart from localStorage
        function loadCartFromStorage() {
            const savedCart = localStorage.getItem('perfumeCart');
            if (savedCart) {
                cart = JSON.parse(savedCart);
                updateCart();
            }
        }

        function renderProducts() {
            const productsGrid = document.getElementById('products-grid');
            
            productsGrid.innerHTML = products.map((product, index) => `
                    <div class="product-card" style="animation-delay: ${index * 0.1}s" onclick="window.location.href='product.html?id=${product.id}'">
                    <div class="product-image-container">
                        <img src="${product.image}" alt="${product.name}" class="product-image">
                    </div>
                    <div class="product-info">
                        <h3 class="product-name">${product.name}</h3>
                        <p class="product-description">${product.description}</p>
                    </div>
                </div>
            `).join('');
        }

        // Initialize event listeners
        function initializeEventListeners() {
            // Navbar scroll effect
            window.addEventListener('scroll', function() {
                const navbar = document.getElementById('navbar');
                if (window.scrollY > 100) {
                    navbar.classList.add('scrolled');
                } else {
                    navbar.classList.remove('scrolled');
                }
            });
            
            // Cart toggle
            document.getElementById('cart-toggle').addEventListener('click', function(e) {
                e.preventDefault();
                document.getElementById('cart-sidebar').classList.add('active');
            });
            
            document.getElementById('close-cart').addEventListener('click', function() {
                document.getElementById('cart-sidebar').classList.remove('active');
            });
            
            // Close cart when clicking outside
            document.addEventListener('click', function(e) {
                const cartSidebar = document.getElementById('cart-sidebar');
                const cartToggle = document.getElementById('cart-toggle');
                
                if (!cartSidebar.contains(e.target) && !cartToggle.contains(e.target)) {
                    cartSidebar.classList.remove('active');
                }
            });
            
            // Modal close
            document.getElementById('modal-close').addEventListener('click', closeModal);
            
            document.getElementById('product-modal').addEventListener('click', function(e) {
                if (e.target === this) {
                    closeModal();
                }
            });
            
            // Contact form
            document.getElementById('contact-form').addEventListener('submit', function(e) {
                e.preventDefault();
                alert('Thank you for your message! We will get back to you soon.');
                this.reset();
            });
            
            // Smooth scroll for nav links
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', function (e) {
                    e.preventDefault();
                    const target = document.querySelector(this.getAttribute('href'));
                    if (target) {
                        target.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start'
                        });
                    }
                });
            });
        }

        // Scroll animations
        function initializeScrollAnimations() {
            const observerOptions = {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            };
            
            const observer = new IntersectionObserver(function(entries) {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.style.opacity = '1';
                        entry.target.style.transform = 'translateY(0)';
                    }
                });
            }, observerOptions);
            
            // Observe sections
            const sections = document.querySelectorAll('.about, .products, .fragrance-notes, .experience, .contact');
            sections.forEach(section => {
                section.style.opacity = '0';
                section.style.transform = 'translateY(30px)';
                section.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
                observer.observe(section);
            });
        }

        // Parallax effect for hero and experience sections
        window.addEventListener('scroll', function() {
            const scrolled = window.pageYOffset;
            const hero = document.querySelector('.hero');
            const experience = document.querySelector('.experience');
            
            if (hero) {
                hero.style.transform = `translateY(${scrolled * 0.5}px)`;
            }
            
            if (experience) {
                const experienceTop = experience.offsetTop;
                const experienceScroll = scrolled - experienceTop;
                if (experienceScroll > -window.innerHeight && experienceScroll < window.innerHeight) {
                    experience.style.transform = `translateY(${experienceScroll * 0.3}px)`;
                }
            }
        });

        // Add sparkle animation on cursor movement (premium effect)
        document.addEventListener('mousemove', function(e) {
            // Throttle the effect
            if (Math.random() > 0.95) {
                createSparkle(e.clientX, e.clientY);
            }
        });

        function createSparkle(x, y) {
            const sparkle = document.createElement('div');
            sparkle.style.position = 'fixed';
            sparkle.style.left = x + 'px';
            sparkle.style.top = y + 'px';
            sparkle.style.width = '10px';
            sparkle.style.height = '10px';
            sparkle.style.backgroundColor = 'var(--color-gold)';
            sparkle.style.borderRadius = '50%';
            sparkle.style.pointerEvents = 'none';
            sparkle.style.opacity = '0.6';
            sparkle.style.animation = 'sparkleDisappear 1s ease-out forwards';
            sparkle.style.zIndex = '9999';
            
            document.body.appendChild(sparkle);
            
            setTimeout(() => {
                sparkle.remove();
            }, 1000);
        }

        // Preload images for smooth experience
        function preloadImages() {
            products.forEach(product => {
                const img = new Image();
                img.src = product.image;
            });
        }

        preloadImages();

        console.log('🌸 Premium Perfume Store Loaded Successfully');



        
        const checkoutBtn = document.querySelector('.checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', function() {
                if (cart.length > 0) {
                    window.location.href = 'user_details.html';
                } else {
                    alert('Your cart is empty!');
                }
            }); 
        }


                // Smooth scroll to section on page load if hash exists
        document.addEventListener('DOMContentLoaded', function() {
            // Check if there's a hash in the URL
            if (window.location.hash) {
                // Small delay to ensure page is fully loaded
                setTimeout(function() {
                    const target = document.querySelector(window.location.hash);
                    if (target) {
                        target.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start'
                        });
                    }
                }, 100);
            }
        });