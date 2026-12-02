
document.addEventListener('DOMContentLoaded', () => {

    // Automatically select the correct backend URL
    const API_BASE = window.location.hostname === 'localhost'
        ? 'http://localhost:4000'
        : '';

    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');

    // =========================
    // LOGIN
    // =========================
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const phone = document.getElementById('login-phone').value.trim();
            const password = document.getElementById('login-password').value;

            if (!phone || !password) {
                alert('Please fill in all fields.');
                return;
            }

            const loginButton = loginForm.querySelector('button');
            if (loginButton) loginButton.disabled = true;

            try {
                const response = await fetch(`${API_BASE}/auth/login`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ phone, password })
                });

                const data = await response.json();

                if (response.ok) {
                    if (!data.token) {
                        alert('Login successful, but authentication token was not received.');
                        return;
                    }

                    localStorage.setItem('token', data.token);
                    localStorage.setItem('user', JSON.stringify(data.existingUser));

                    window.location.href = 'index.html';

                } else {
                    alert(data.message || data.error || 'Login failed. Please try again.');
                }

            } catch (error) {
                console.error('Error during login:', error);
                alert('Unable to connect to the server. Please try again.');
            } finally {
                if (loginButton) loginButton.disabled = false;
            }
        });
    }

    // =========================
    // SIGNUP
    // =========================
    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const username = document.getElementById('username').value.trim();
            const number = document.getElementById('number').value.trim();
            const password = document.getElementById('password').value;

            if (!username || !number || !password) {
                alert('Please fill in all fields.');
                return;
            }

            const signupButton = signupForm.querySelector('button');
            if (signupButton) signupButton.disabled = true;

            try {
                const response = await fetch(`${API_BASE}/auth/signup`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        name: username,
                        phone: number,
                        password
                    })
                });

                const data = await response.json();

                if (response.ok) {
                    alert('Account created successfully! Please login.');
                    window.location.href = 'login.html';
                } else {
                    alert(data.message || data.error || 'Sign up failed. Please try again.');
                }

            } catch (error) {
                console.error('Error during sign-up:', error);
                alert('Unable to connect to the server. Please try again.');
            } finally {
                if (signupButton) signupButton.disabled = false;
            }
        });
    }

});
