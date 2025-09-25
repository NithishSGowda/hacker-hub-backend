document.addEventListener('DOMContentLoaded', fetchLabs);

async function fetchLabs() {
    try {
        const response = await fetch('/api/labs');
        const labs = await response.json();

        const container = document.getElementById('labs-container');
        container.innerHTML = '';

        if (labs.length === 0) {
            container.innerHTML = '<p>No labs are available yet. Check back soon!</p>';
            return;
        }

        labs.forEach(lab => {
            const card = document.createElement('div');
            card.className = 'lab-card';
            card.innerHTML = `
                <h3>${lab.title}</h3>
                <p>Difficulty: ${lab.difficulty} | Tags: ${lab.tags.join(', ')}</p>
                <p>${lab.description.substring(0, 100)}...</p>
                <a href="lab-detail.html?id=${lab._id}">Start Lab</a>
            `;
            container.appendChild(card);
        });
    } catch (error) {
        console.error('Error fetching labs:', error);
        alert('Could not load labs.');
    }
}