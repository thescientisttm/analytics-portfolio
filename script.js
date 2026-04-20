document.addEventListener('DOMContentLoaded', () => {
    // 1. Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80, // Offset for fixed navbar
                    behavior: 'smooth'
                });
            }
        });
    });

    // 2. Navbar style change on scroll
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(5, 5, 5, 0.85)';
            navbar.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.5)';
            navbar.style.borderBottom = '1px solid rgba(255,255,255,0.05)';
        } else {
            navbar.style.background = 'rgba(5, 5, 5, 0.6)';
            navbar.style.boxShadow = 'none';
            navbar.style.borderBottom = '1px solid rgba(255,255,255,0.08)';
        }
    });

    // 3. Intersection Observer for Project Cards Fade In
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const projectObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Optional: stop observing once visible
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const projectCards = document.querySelectorAll('.project-card');
    projectCards.forEach((card, index) => {
        // Staggered transition delay based on index
        card.style.transitionDelay = `${(index % 3) * 0.1}s`;
        projectObserver.observe(card);
    });

    // 4. Modal and Document Viewer Logic
    const modal = document.getElementById('doc-modal');
    const closeBtn = document.querySelector('.close-btn');
    const modalBody = document.getElementById('modal-body');
    const loader = document.getElementById('modal-loader');
    
    // Close modal when clicking 'x' or outside the modal content
    closeBtn.addEventListener('click', () => {
        modal.classList.remove('show');
    });
    
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('show');
        }
    });

    // Handle project link clicks
    const docLinks = document.querySelectorAll('.doc-link');
    docLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const docUrl = this.getAttribute('href');
            
            // Show modal and loader
            modal.classList.add('show');
            modalBody.innerHTML = '';
            loader.style.display = 'block';

            // Fetch the docx file and convert
            fetch(docUrl)
                .then(response => response.arrayBuffer())
                .then(buffer => {
                    return mammoth.convertToHtml({arrayBuffer: buffer});
                })
                .then(result => {
                    loader.style.display = 'none';
                    modalBody.innerHTML = result.value; // The generated HTML
                    if (result.messages.length > 0) {
                        console.log("Mammoth messages:", result.messages);
                    }
                })
                .catch(error => {
                    loader.style.display = 'none';
                    modalBody.innerHTML = `<p style="color:red;">Error loading document: ${error.message}</p>`;
                    console.error("Error loading docx:", error);
                });
        });
    });
});
