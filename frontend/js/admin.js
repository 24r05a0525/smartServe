
document.addEventListener('DOMContentLoaded', () => {

    // Automatically select the correct backend URL
    const API_BASE = window.location.hostname === 'localhost'
        ? 'http://localhost:4000'
        : '';

    const adminLoginForm =
        document.getElementById('admin-login-form');

    const adminSignupForm =
        document.getElementById('admin-signup-form');

    const addAdminBtn =
        document.getElementById('addAdminBtn');

    const addDishBtn =
        document.getElementById('addDishBtn');

    const addDishForm =
        document.getElementById('dish-form');


    // Helper function to safely read API responses
    async function readResponse(response) {
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(
                data.error ||
                data.message ||
                `Request failed with status ${response.status}`
            );
        }

        return data;
    }


    // =====================================
    // ADMIN LOGIN
    // =====================================

    if (adminLoginForm) {

        adminLoginForm.addEventListener('submit', async (e) => {

            e.preventDefault();

            const phone =
                document.getElementById('admin-phone').value.trim();

            const password =
                document.getElementById('admin-password').value;

            if (!phone || !password) {
                alert('Please enter both phone number and password.');
                return;
            }

            const loginButton =
                adminLoginForm.querySelector('button[type="submit"]');

            loginButton.disabled = true;

            try {

                const response = await fetch(`${API_BASE}/admin`, {

                    method: 'POST',

                    headers: {
                        'Content-Type': 'application/json'
                    },

                    body: JSON.stringify({
                        phone,
                        password
                    })

                });

                const data = await readResponse(response);

                if (!data.token) {
                    throw new Error('Login response did not contain a token.');
                }

                // Save admin authentication token
                localStorage.setItem('adminToken', data.token);

                alert('Admin login successful!');

                window.location.href = 'admin.html';

            } catch (error) {

                console.error('Admin login error:', error);

                alert(error.message || 'Unable to login. Please try again.');

            } finally {

                loginButton.disabled = false;

            }

        });

    }


    // =====================================
    // ADMIN SIGNUP
    // =====================================

    if (adminSignupForm) {

        adminSignupForm.addEventListener('submit', async (e) => {

            e.preventDefault();

            const name =
                document.getElementById('admin-name').value.trim();

            const phone =
                document.getElementById('admin-phone').value.trim();

            const password =
                document.getElementById('admin-password').value;

            if (!name || !phone || !password) {
                alert('Please fill in all fields.');
                return;
            }

            const signupButton =
                adminSignupForm.querySelector('button[type="submit"]');

            signupButton.disabled = true;

            try {

                const response = await fetch(`${API_BASE}/admin/add`, {

                    method: 'POST',

                    headers: {
                        'Content-Type': 'application/json'
                    },

                    body: JSON.stringify({
                        name,
                        phone,
                        password
                    })

                });

                const data = await readResponse(response);

                alert('Admin account created successfully! Please login.');

                // Go to admin login page
                window.location.href = 'admin-login.html';

            } catch (error) {

                console.error('Admin signup error:', error);

                alert(error.message || 'Unable to sign up. Please try again.');

            } finally {

                signupButton.disabled = false;

            }

        });

    }


    // =====================================
    // ADD ADMIN BUTTON
    // =====================================

    if (addAdminBtn) {

        addAdminBtn.addEventListener('click', () => {

            window.location.href = 'add-admin.html';

        });

    }


    // =====================================
    // ADD DISH (ADMIN ONLY)
    // =====================================

    if (addDishForm) {

        addDishForm.addEventListener('submit', async (e) => {

            e.preventDefault();

            const name =
                document.getElementById('dish-name').value.trim();

            const description =
                document.getElementById('dish-description').value.trim();

            const price =
                document.getElementById('dish-price').value;

            const image =
                document.getElementById('dish-image').files[0];

            if (!name || !description || !price) {
                alert('Please fill in all required fields.');
                return;
            }

            if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
                alert('Please enter a valid price.');
                return;
            }

            const token = localStorage.getItem('adminToken');

            if (!token) {
                alert('Admin login token not found. Please login again.');
                window.location.href = 'admin-login.html';
                return;
            }

            // Prepare multipart form data for image upload
            const formData = new FormData();

            formData.append('name', name);
            formData.append('description', description);
            formData.append('price', price);

            if (image) {
                formData.append('image', image);
            }

            const submitButton =
                addDishForm.querySelector('button[type="submit"]');

            submitButton.disabled = true;
            submitButton.textContent = 'Adding Dish...';

            try {

                const response = await fetch(`${API_BASE}/`, {

                    method: 'POST',

                    headers: {
                        'Authorization': `Bearer ${token}`
                    },

                    body: formData

                });

                const data = await readResponse(response);

                if (!data.success) {
                    throw new Error(data.error || 'Failed to add dish.');
                }

                alert('Dish added successfully!');

                window.location.href = 'admin.html';

            } catch (error) {

                console.error('Add dish error:', error);

                alert(error.message || 'Unable to add the dish. Please try again.');

            } finally {

                submitButton.disabled = false;
                submitButton.textContent = 'Add Dish';

            }

        });

    }


    // =====================================
    // ADD DISH BUTTON
    // =====================================

    if (addDishBtn) {

        addDishBtn.addEventListener('click', () => {

            window.location.href = 'add-dish.html';

        });

    }

});
