document.addEventListener('DOMContentLoaded', () => {
    // Initialize all components
    initNavigation();
    initSmoothScroll();
    initScrollAnimations();
    initSkillBars();
    initPortfolioFilter();
    initContactForm();
    initThemeToggle();
    initBackToTop();
    initFAQ();
    loadSavedTheme();
});

/**
 * Navigation functionality
 */
function initNavigation() {
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Scroll effect for navbar
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Update active nav link based on scroll position
        updateActiveNavLink();
    });

    // Mobile menu toggle
    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close mobile menu when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
        }
    });
}

/**
 * Update active navigation link based on scroll position
 */
function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    let current = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        const sectionHeight = section.offsetHeight;

        if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
}

/**
 * Smooth scrolling for anchor links
 */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);

            if (targetElement) {
                const navHeight = document.getElementById('navbar').offsetHeight;
                const targetPosition = targetElement.offsetTop - navHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

/**
 * Scroll-triggered animations
 */
function initScrollAnimations() {
    // Add animate-on-scroll class to sections and cards
    const animateElements = document.querySelectorAll(
        '.about-content, .service-card, .skills-category, .portfolio-card, .testimonial-card, .contact-content'
    );

    animateElements.forEach((el, index) => {
        el.classList.add('animate-on-scroll');
        // Stagger animations slightly
        el.style.animationDelay = `${(index % 3) * 0.1}s`;
    });

    // Create intersection observer
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    animateElements.forEach(el => observer.observe(el));
}

/**
 * Animated skill bars
 */
function initSkillBars() {
    const skillBars = document.querySelectorAll('.skill-progress');

    const observerOptions = {
        threshold: 0.5
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const progressBar = entry.target;
                const progress = progressBar.getAttribute('data-progress');
                progressBar.style.width = `${progress}%`;
                observer.unobserve(progressBar);
            }
        });
    }, observerOptions);

    skillBars.forEach(bar => observer.observe(bar));
}

/**
 * Portfolio filtering
 */
function initPortfolioFilter() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const portfolioCards = document.querySelectorAll('.portfolio-card');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Update active button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const filter = button.getAttribute('data-filter');

            // Filter cards
            portfolioCards.forEach(card => {
                const category = card.getAttribute('data-category');

                if (filter === 'all' || category === filter) {
                    card.classList.remove('hidden');
                    // Add animation
                    card.style.animation = 'fadeInUp 0.5s ease forwards';
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });
}

/**
 * Contact form handling
 */
function initContactForm() {
    const form = document.getElementById('contactForm');
    const submitBtn = form.querySelector('.btn-submit');
    const formNote = document.getElementById('formNote');
    const emailConfig = window.EMAILJS_CONFIG || {};
    const destinationEmail = emailConfig.recipientEmail || 'alixjhonescoba@gmail.com';
    const isPlaceholder = (value) => !value || value.startsWith('YOUR_');
    const isEmailJsConfigured =
        typeof emailjs !== 'undefined' &&
        !isPlaceholder(emailConfig.publicKey) &&
        !isPlaceholder(emailConfig.serviceId) &&
        !isPlaceholder(emailConfig.templateId);

    if (isEmailJsConfigured) {
        emailjs.init({
            publicKey: emailConfig.publicKey
        });

        if (formNote) {
            formNote.textContent = `Messages are sent directly to ${destinationEmail}.`;
        }
    } else if (formNote) {
        formNote.textContent =
            `Finish EmailJS setup in emailjs-config.js to send directly to ${destinationEmail}.`;
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Get form values
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const subject = document.getElementById('subject').value.trim();
        const message = document.getElementById('message').value.trim();

        // Validate form
        let isValid = true;
        clearErrors();

        if (!name) {
            showError('name', 'Please enter your name');
            isValid = false;
        }

        if (!email) {
            showError('email', 'Please enter your email');
            isValid = false;
        } else if (!isValidEmail(email)) {
            showError('email', 'Please enter a valid email address');
            isValid = false;
        }

        if (!subject) {
            showError('subject', 'Please enter a subject');
            isValid = false;
        }

        if (!message) {
            showError('message', 'Please enter your message');
            isValid = false;
        } else if (message.length < 10) {
            showError('message', 'Message must be at least 10 characters');
            isValid = false;
        }

        if (!isValid) return;

        // Show loading state
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;
        if (formNote) {
            formNote.textContent = isEmailJsConfigured
                ? 'Sending your message...'
                : 'Opening your email app...';
            formNote.classList.remove('error');
        }

        try {
            if (isEmailJsConfigured) {
                await emailjs.send(emailConfig.serviceId, emailConfig.templateId, {
                    name,
                    email,
                    subject,
                    message,
                    from_name: name,
                    from_email: email,
                    from_subject: subject,
                    to_email: destinationEmail,
                    reply_to: email
                });
            } else {
                const emailBody = [
                    `Name: ${name}`,
                    `Email: ${email}`,
                    '',
                    'Message:',
                    message
                ].join('\n');

                const mailtoUrl =
                    `mailto:${destinationEmail}?subject=${encodeURIComponent(subject)}` +
                    `&body=${encodeURIComponent(emailBody)}`;

                window.location.href = mailtoUrl;
            }

            submitBtn.classList.remove('loading');
            submitBtn.classList.add('success');
            submitBtn.querySelector('.btn-text').textContent = isEmailJsConfigured
                ? 'Message Sent!'
                : 'Email Draft Opened';

            form.reset();
            clearErrors();

            if (formNote) {
                formNote.textContent = isEmailJsConfigured
                    ? `Your message was sent to ${destinationEmail}.`
                    : `Your message is addressed to ${destinationEmail}. Press send in your email app to deliver it.`;
            }

            setTimeout(() => {
                submitBtn.classList.remove('success');
                submitBtn.disabled = false;
                submitBtn.querySelector('.btn-text').textContent = 'Send Message';
                if (formNote) {
                    formNote.textContent = isEmailJsConfigured
                        ? `Messages are sent directly to ${destinationEmail}.`
                        : `Finish EmailJS setup in emailjs-config.js to send directly to ${destinationEmail}.`;
                }
            }, 4000);

        } catch (error) {
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
            if (formNote) {
                const errorMessage = error && typeof error.text === 'string'
                    ? error.text
                    : error && typeof error.message === 'string'
                        ? error.message
                        : 'Unknown EmailJS error';

                console.error('EmailJS send failed:', error);

                formNote.textContent = isEmailJsConfigured
                    ? `Unable to send the message: ${errorMessage}`
                    : `Unable to open your email app. Please email ${destinationEmail} directly.`;
                formNote.classList.add('error');
            }
        }
    });

    // Real-time validation
    const inputs = form.querySelectorAll('input, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', () => validateField(input));
        input.addEventListener('input', () => {
            if (input.classList.contains('error')) {
                validateField(input);
            }
        });
    });
}

/**
 * Validate individual form field
 */
function validateField(input) {
    const value = input.value.trim();
    const id = input.id;
    let isValid = true;

    if (input.required && !value) {
        showError(id, 'This field is required');
        isValid = false;
    } else if (id === 'email' && value && !isValidEmail(value)) {
        showError(id, 'Please enter a valid email address');
        isValid = false;
    } else if (id === 'message' && value && value.length < 10) {
        showError(id, 'Message must be at least 10 characters');
        isValid = false;
    } else {
        clearFieldError(id);
    }

    return isValid;
}

/**
 * Show error message for a field
 */
function showError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const errorElement = field.parentElement.querySelector('.error-message');

    field.classList.add('error');
    if (errorElement) {
        errorElement.textContent = message;
    }
}

/**
 * Clear error message for a field
 */
function clearFieldError(fieldId) {
    const field = document.getElementById(fieldId);
    const errorElement = field.parentElement.querySelector('.error-message');

    field.classList.remove('error');
    if (errorElement) {
        errorElement.textContent = '';
    }
}

/**
 * Clear all error messages
 */
function clearErrors() {
    document.querySelectorAll('.form-group').forEach(group => {
        const input = group.querySelector('input, textarea');
        const errorElement = group.querySelector('.error-message');

        if (input) input.classList.remove('error');
        if (errorElement) errorElement.textContent = '';
    });
}

/**
 * Validate email format
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Utility: Debounce function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Utility: Throttle function
 */
function throttle(func, limit) {
    let inThrottle;
    return function executedFunction(...args) {
        if (!inThrottle) {
            func(...args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * Add typing animation to hero section (optional enhancement)
 */
function initTypingAnimation() {
    const heroTitle = document.querySelector('.hero-title');
    if (!heroTitle) return;

    const text = heroTitle.textContent;
    heroTitle.textContent = '';
    heroTitle.style.borderRight = '3px solid var(--primary-color)';

    let i = 0;
    function typeWriter() {
        if (i < text.length) {
            heroTitle.textContent += text.charAt(i);
            i++;
            setTimeout(typeWriter, 50);
        } else {
            // Remove cursor after typing
            setTimeout(() => {
                heroTitle.style.borderRight = 'none';
            }, 1000);
        }
    }

    // Start typing after a delay
    setTimeout(typeWriter, 500);
}

/**
 * Particle background effect for hero section (optional enhancement)
 */
function initParticles() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    // Create particle container
    const particleContainer = document.createElement('div');
    particleContainer.className = 'particles';
    particleContainer.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        overflow: hidden;
        pointer-events: none;
    `;

    // Create particles
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.style.cssText = `
            position: absolute;
            width: ${Math.random() * 6 + 2}px;
            height: ${Math.random() * 6 + 2}px;
            background: rgba(74, 144, 226, ${Math.random() * 0.3 + 0.1});
            border-radius: 50%;
            top: ${Math.random() * 100}%;
            left: ${Math.random() * 100}%;
            animation: float ${Math.random() * 10 + 10}s linear infinite;
            animation-delay: ${Math.random() * 5}s;
        `;
        particleContainer.appendChild(particle);
    }

    // Add floating animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes float {
            0% { transform: translateY(0) translateX(0); opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { transform: translateY(-100vh) translateX(${Math.random() * 100 - 50}px); opacity: 0; }
        }
    `;
    document.head.appendChild(style);

    hero.appendChild(particleContainer);
}

/**
 * Theme Toggle (Dark Mode)
 */
function initThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        
        // Save preference to localStorage
        const isDarkMode = document.body.classList.contains('dark-mode');
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    });
}

/**
 * Load saved theme from localStorage
 */
function loadSavedTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }
}

/**
 * Back to Top Button
 */
function initBackToTop() {
    const backToTop = document.getElementById('backToTop');
    
    // Show/hide button based on scroll position
    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    });
    
    // Scroll to top when clicked
    backToTop.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

/**
 * FAQ Accordion
 */
function initFAQ() {
    const faqQuestions = document.querySelectorAll('.faq-question');
    
    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const faqItem = question.parentElement;
            const isActive = faqItem.classList.contains('active');
            
            // Close all other FAQ items
            document.querySelectorAll('.faq-item').forEach(item => {
                item.classList.remove('active');
                item.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
            });
            
            // Toggle current item
            if (!isActive) {
                faqItem.classList.add('active');
                question.setAttribute('aria-expanded', 'true');
            }
        });
    });
}
