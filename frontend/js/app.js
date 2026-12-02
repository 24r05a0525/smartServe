
document.addEventListener('DOMContentLoaded', () => {

    // Automatically select the correct backend URL
    const API_BASE = window.location.hostname === 'localhost'
        ? 'http://localhost:4000'
        : '';

    const itemsContainer = document.getElementById('items-container');
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const token = localStorage.getItem('token');

    // Food image mapping
    const foodImages = {
        "puri": "puri.jpg",
        "masala dosa": "masala-dosa.jpg",
        "jilebi": "jalebi.jpg",
        "idli": "idli.jpg"
    };

    // Fetch all menu items
    async function fetchItems() {
        try {
            const response = await fetch(`${API_BASE}/`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token || ''}`
                }
            });

            if (!response.ok) {
                throw new Error(`Failed to fetch items: ${response.status}`);
            }

            const data = await response.json();

            if (data.success) {
                displayItems(data.data);
            } else {
                itemsContainer.innerHTML = '<p>No items found</p>';
            }

        } catch (error) {
            console.error('Error fetching items:', error);

            itemsContainer.innerHTML =
                '<p>Unable to fetch items. Please try again later.</p>';
        }
    }

    // Display menu items
    function displayItems(items) {

        if (!items || items.length === 0) {
            itemsContainer.innerHTML = '<p>No items found</p>';
            return;
        }

        const itemsHTML = items.map(item => {

            let imageUrl = '';

            // Check whether a custom food image exists
            const foodName = (item.name || '').trim().toLowerCase();

            if (foodImages[foodName]) {

                imageUrl = `${API_BASE}/uploads/${foodImages[foodName]}`;

            } else if (item.image) {

                // Handle existing MongoDB image paths
                const imagePath = item.image
                    .replace(/\\/g, '/')
                    .replace(/^\/+/, '');

                imageUrl = item.image.startsWith('http')
                    ? item.image
                    : `${API_BASE}/${imagePath}`;
            }

            return `
                <div class="col">
                    <div class="card h-100">

                        ${imageUrl
                            ? `<img
                                src="${imageUrl}"
                                class="card-img-top"
                                alt="${item.name}"
                                onerror="this.style.display='none'"
                              >`
                            : ''
                        }

                        <div class="card-body">

                            <h5 class="card-title">
                                ${item.name}
                            </h5>

                            <p class="card-text">
                                ${item.description || ''}
                            </p>

                            <p class="card-text">
                                <strong>$${Number(item.price).toFixed(2)}</strong>
                            </p>

                        </div>

                        <div class="card-footer">

                            <button
                                class="btn btn-primary add-to-cart"
                                data-id="${item._id}">
                                Add to Cart
                            </button>

                        </div>

                    </div>
                </div>
            `;
        }).join('');

        itemsContainer.innerHTML = itemsHTML;

        // Add event listeners to Add to Cart buttons
        const addToCartButtons =
            document.querySelectorAll('.add-to-cart');

        addToCartButtons.forEach(button => {

            button.addEventListener('click', (e) => {

                const itemId = e.currentTarget.getAttribute('data-id');

                addToCart(itemId);

            });

        });
    }

    // Add item to cart
    function addToCart(itemId) {

        fetch(`${API_BASE}/${encodeURIComponent(itemId)}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token || ''}`
            }
        })

        .then(response => {

            if (!response.ok) {
                throw new Error(`Failed to fetch item: ${response.status}`);
            }

            return response.json();

        })

        .then(data => {

            if (data.success) {

                const item = data.data;

                const itemInCart = cart.find(
                    cartItem => cartItem._id === item._id
                );

                if (itemInCart) {

                    itemInCart.quantity++;

                } else {

                    cart.push({
                        ...item,
                        quantity: 1
                    });

                }

                localStorage.setItem('cart', JSON.stringify(cart));

                alert(`${item.name} has been added to your cart!`);

            } else {

                alert('Failed to add item to cart');

            }

        })

        .catch(error => {

            console.error('Error adding item to cart:', error);

            alert('An error occurred. Please try again.');

        });
    }

    // Load menu items
    if (itemsContainer) {
        fetchItems();
    }

});
