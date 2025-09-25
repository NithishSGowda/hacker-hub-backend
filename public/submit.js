// New: Initialize the Quill editor
const quill = new Quill('#editor-container', {
    theme: 'snow',
    placeholder: 'Write your walkthrough content here...',
});

const walkthroughForm = document.getElementById('walkthrough-form');

walkthroughForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    // Get the title from the input field
    const title = document.getElementById('title').value;
    
    // Get the HTML content from the Quill editor
    const content = quill.root.innerHTML;

    const data = { title, content };

    // Get the JWT from local storage
    const token = localStorage.getItem('token');
    if (!token) {
        alert('You must be logged in to submit a walkthrough.');
        return;
    }

    try {
        const response = await fetch('/api/walkthroughs', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data),
        });

        const result = await response.json();
        alert(result.message);

        if (response.ok) {
            // Optional: Redirect to the walkthroughs page
            // window.location.href = '/walkthroughs.html';
        }
    } catch (error) {
        console.error('Error submitting walkthrough:', error);
        alert('An error occurred. Please try again later.');
    }
});