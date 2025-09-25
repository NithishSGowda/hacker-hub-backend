document.addEventListener('DOMContentLoaded', fetchUserProfile);

const profilePic = document.getElementById('profile-pic'); // NEW
const profileUsername = document.getElementById('profile-username');
const profileEmail = document.getElementById('profile-email');
const profileBio = document.getElementById('profile-bio');
const walkthroughsCount = document.getElementById('walkthroughs-count');
const myWalkthroughsContainer = document.getElementById('my-walkthroughs-container');
const editProfileButton = document.getElementById('edit-profile-button');
const editProfileForm = document.getElementById('edit-profile-form');
const cancelEditButton = document.getElementById('cancel-edit');
const newUsernameInput = document.getElementById('new-username');
const newBioInput = document.getElementById('new-bio');
const pictureUploadForm = document.getElementById('picture-upload-form'); // NEW

// Toggle edit form visibility
editProfileButton.addEventListener('click', () => {
    editProfileForm.classList.remove('hidden');
    editProfileButton.style.display = 'none';
    newUsernameInput.value = profileUsername.textContent;
    newBioInput.value = profileBio.textContent === 'This user has not set a bio yet.' ? '' : profileBio.textContent;
});

cancelEditButton.addEventListener('click', () => {
    editProfileForm.classList.add('hidden');
    editProfileButton.style.display = 'block';
});

// Fetch user profile data and display it
async function fetchUserProfile() {
    const token = localStorage.getItem('token');
    
    if (!token) {
        alert('You must be logged in to view this page.');
        window.location.href = '/auth.html';
        return;
    }

    try {
        const response = await fetch('/api/profile', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            },
        });

        if (response.ok) {
            const { user, walkthroughs } = await response.json();
            
            profilePic.src = user.profilePic || 'https://via.placeholder.com/150'; // NEW
            profileUsername.textContent = user.username;
            profileEmail.textContent = user.email;
            profileBio.textContent = user.bio || 'This user has not set a bio yet.';
            
            walkthroughsCount.textContent = walkthroughs.length;

            myWalkthroughsContainer.innerHTML = '';
            // ... (walkthrough rendering logic) ...
        } else {
            const error = await response.json();
            alert('Failed to fetch profile: ' + error.message);
            if (response.status === 401) {
                localStorage.removeItem('token');
                window.location.href = '/auth.html';
            }
        }
    } catch (error) {
        console.error('Error fetching profile:', error);
        alert('An error occurred while fetching profile data.');
    }
}

// Handle the profile update form submission (username/bio)
editProfileForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const token = localStorage.getItem('token');
    const newUsername = newUsernameInput.value;
    const newBio = newBioInput.value;

    try {
        const response = await fetch('/api/profile', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ username: newUsername, bio: newBio })
        });

        const result = await response.json();
        
        if (response.ok) {
            alert('Profile updated successfully!');
            fetchUserProfile(); // Refresh the page with new data
            editProfileForm.classList.add('hidden');
            editProfileButton.style.display = 'block';
        } else {
            alert('Error updating profile: ' + result.message);
        }
    } catch (error) {
        console.error('Error updating profile:', error);
        alert('An error occurred while updating your profile.');
    }
});

// NEW: Handle the profile picture upload
pictureUploadForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const token = localStorage.getItem('token');
    const formData = new FormData(pictureUploadForm);
    
    // Multer expects a file named 'profilePic', which is set by the input name in HTML

    try {
        const response = await fetch('/api/profile/picture', {
            method: 'PUT',
            // IMPORTANT: Do NOT set 'Content-Type' header here. Fetch/Browser sets it automatically for FormData.
            headers: {
                'X-Auth-Token': token, // Send JWT via custom header for file upload
            },
            body: formData
        });
        
        const result = await response.json();
        
        if (response.ok) {
            alert(result.message);
            fetchUserProfile(); // Refresh profile to show new picture
        } else {
            alert('Upload failed: ' + result.message);
        }
    } catch (error) {
        console.error('Error uploading file:', error);
        alert('An error occurred during file upload.');
    }
});