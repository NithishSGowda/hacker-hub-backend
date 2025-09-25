// Functionality to toggle between login and signup forms
const showLoginBtn = document.getElementById('show-login');
const showSignupBtn = document.getElementById('show-signup');
const loginFormContainer = document.getElementById('login-form-container');
const signupFormContainer = document.getElementById('signup-form-container');

showLoginBtn.addEventListener('click', () => {
    loginFormContainer.classList.remove('hidden');
    signupFormContainer.classList.add('hidden');
});

showSignupBtn.addEventListener('click', () => {
    signupFormContainer.classList.remove('hidden');
    loginFormContainer.classList.add('hidden');
});

// Functionality to handle the signup form submission
const signupForm = document.getElementById('signup-form');

signupForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(signupForm);
    const data = Object.fromEntries(formData.entries());

    try {
        const response = await fetch('/api/signup', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });

        const result = await response.json();
        alert(result.message);

    } catch (error) {
        console.error('Network Error:', error);
        alert('Could not connect to the server. Please check if the server is running.');
    }
});

// Functionality to handle the login form submission
const loginForm = document.getElementById('login-form');

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(loginForm);
    const data = Object.fromEntries(formData.entries());

    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });

        const result = await response.json();
        
        if (response.ok) {
            if (result.token) {
                localStorage.setItem('token', result.token);
                alert(result.message);
                window.location.href = '/';
            }
        } else {
            alert(result.message);
        }
        
    } catch (error) {
        console.error('Network Error:', error);
        alert('Could not connect to the server. Please check if the server is running.');
    }
});