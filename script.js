document.addEventListener('DOMContentLoaded', () => {
    const signupForm = document.getElementById('signupForm');
    const userTableBody = document.querySelector('#userTable tbody');
    const errorMessage = document.getElementById('error-message');

    // --- Hashing Function ---
    // Uses the Web Crypto API to hash the password securely.
    async function hashPassword(password) {
        const encoder = new TextEncoder();
        const data = encoder.encode(password);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        // Convert buffer to a hex string
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        return hashHex;
    }

    // --- LocalStorage Functions ---
    function getUsers() {
        const users = localStorage.getItem('users');
        return users ? JSON.parse(users) : [];
    }

    function saveUsers(users) {
        localStorage.setItem('users', JSON.stringify(users));
    }

    // --- Render Function ---
    function renderUsers() {
        const users = getUsers();
        userTableBody.innerHTML = ''; // Clear existing table rows

        if (users.length === 0) {
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 3;
            td.textContent = 'No users signed up yet.';
            td.style.textAlign = 'center';
            tr.appendChild(td);
            userTableBody.appendChild(tr);
            return;
        }

        users.forEach(user => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${user.username}</td>
                <td>${user.email}</td>
                <td><button class="delete-btn" data-email="${user.email}">Delete</button></td>
            `;
            userTableBody.appendChild(tr);
        });
    }

    // --- Event Listeners ---

    // Handle form submission
    signupForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        errorMessage.textContent = ''; // Clear previous errors

        const username = document.getElementById('username').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value.trim();

        // Basic Validation
        if (!username || !email || !password) {
            errorMessage.textContent = 'All fields are required.';
            return;
        }

        const users = getUsers();

        // Check if email already exists
        if (users.some(user => user.email === email)) {
            errorMessage.textContent = 'An account with this email already exists.';
            return;
        }

        const hashedPassword = await hashPassword(password);

        const newUser = {
            username,
            email,
            password: hashedPassword // Store the hashed password
        };

        users.push(newUser);
        saveUsers(users);

        // Clear form and re-render table
        signupForm.reset();
        renderUsers();
    });

    // Handle user deletion (using event delegation)
    userTableBody.addEventListener('click', (event) => {
        if (event.target.classList.contains('delete-btn')) {
            const emailToDelete = event.target.getAttribute('data-email');
            let users = getUsers();
            users = users.filter(user => user.email !== emailToDelete);
            saveUsers(users);
            renderUsers();
            // Confirmation before deleting
            /*if (confirm(`Are you sure you want to delete the user with email: ${emailToDelete}?`)) {
                
            }*/
        }
    });

    // --- Initial Render ---
    // Display any existing users when the page loads
    renderUsers();
});
