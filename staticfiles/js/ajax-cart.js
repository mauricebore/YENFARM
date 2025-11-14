// Modern AJAX Add to Cart functionality
(function() {
    'use strict';

    console.log('AJAX Cart script loaded!');

    // Function to get CSRF token
    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.substring(0, name.length + 1) === (name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }

    // Show notification
    function showNotification(message, type = 'success') {
        // Remove existing notifications
        const existingNotif = document.querySelector('.cart-notification');
        if (existingNotif) {
            existingNotif.remove();
        }

        // Create notification
        const notification = document.createElement('div');
        notification.className = 'cart-notification';
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)' : 'linear-gradient(135deg, #f56565 0%, #e53e3e 100%)'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 0.75rem;
            box-shadow: 0 10px 15px -3px rgba(0,0,0,0.3);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 0.75rem;
            font-weight: 600;
            animation: slideIn 0.3s ease-out;
            font-family: 'Inter', sans-serif;
        `;

        const icon = type === 'success' 
            ? '<svg style="width: 1.5rem; height: 1.5rem;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>'
            : '<svg style="width: 1.5rem; height: 1.5rem;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>';

        notification.innerHTML = icon + '<span>' + message + '</span>';
        document.body.appendChild(notification);

        // Auto remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Update cart count from the basket page
    function updateCartCount() {
        // Get cart count from basket badges in the page
        const cartBadges = document.querySelectorAll('.cart-count');
        
        // Fetch basket summary to update count
        fetch('/basket/')
            .then(response => response.text())
            .then(html => {
                // Parse HTML to extract basket count
                const parser = new DOMParser();
                const doc = parser.parseFromString(html, 'text/html');
                const basketCountElement = doc.querySelector('.cart-count');
                
                if (basketCountElement) {
                    const count = basketCountElement.textContent.trim();
                    cartBadges.forEach(badge => {
                        badge.textContent = count;
                        badge.style.display = count > 0 ? 'inline-block' : 'none';
                    });
                }
            })
            .catch(error => console.log('Could not update cart count:', error));
    }

    // Handle add to cart
    function handleAddToCart(form, event) {
        event.preventDefault();
        event.stopPropagation();
        
        console.log('Add to cart triggered!');
        
        const formData = new FormData(form);
        const url = form.action;
        
        // Try to get product name from various sources
        let productName = form.dataset.productName || 
                         form.closest('.product').querySelector('.product-title')?.textContent?.trim() ||
                         form.closest('article').querySelector('h3, h4, .title')?.textContent?.trim() ||
                         'Product';
        
        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        if (!submitBtn) {
            console.log('No submit button found');
            return;
        }
        
        const originalBtnText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status"></span> Adding...';

        fetch(url, {
            method: 'POST',
            body: formData,
            headers: {
                'X-Requested-With': 'XMLHttpRequest',
                'X-CSRFToken': getCookie('csrftoken')
            },
            credentials: 'same-origin'
        })
        .then(response => {
            console.log('Response status:', response.status);
            if (response.ok || response.redirected || response.status === 302) {
                showNotification(`✓ ${productName} added to cart!`, 'success');
                
                // Update cart count after a short delay
                setTimeout(() => {
                    updateCartCount();
                }, 500);
                
                return true;
            } else {
                throw new Error('Failed to add to cart');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showNotification('Failed to add item to cart', 'error');
        })
        .finally(() => {
            // Reset button
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
        });
        
        return false;
    }

    // Initialize
    function init() {
        console.log('Initializing AJAX cart...');
        
        // Add CSS animations
        if (!document.getElementById('ajax-cart-styles')) {
            const style = document.createElement('style');
            style.id = 'ajax-cart-styles';
            style.textContent = `
                @keyframes slideIn {
                    from {
                        transform: translateX(400px);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                @keyframes slideOut {
                    from {
                        transform: translateX(0);
                        opacity: 1;
                    }
                    to {
                        transform: translateX(400px);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }

        // Intercept all add-to-basket forms using event delegation
        document.body.addEventListener('submit', function(e) {
            const form = e.target;
            
            // Check if it's an add-to-basket form
            if (form.tagName === 'FORM' && 
                form.action && 
                (form.action.includes('/basket/add/') || 
                 form.querySelector('button[name*="add"]'))) {
                console.log('Intercepting form submission for:', form.action);
                handleAddToCart(form, e);
            }
        }, true);

        // Also handle direct button clicks as backup
        document.body.addEventListener('click', function(e) {
            const btn = e.target.closest('button[type="submit"]');
            if (btn) {
                const form = btn.closest('form');
                if (form && form.action && form.action.includes('/basket/add/')) {
                    console.log('Intercepting button click');
                    // Let the submit event handler take care of it
                }
            }
        }, true);

        console.log('AJAX cart initialized successfully!');
    }

    // Run initialization when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        // DOM already loaded
        init();
    }
})();
