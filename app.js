/**
 * CHD Dental Hub - Client Side Scripting
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Navigation & Sticky Header
    initNavigation();
    
    // 2. FAQ Accordion
    initFAQAccordion();
    
    // 3. Before & After Slider
    initBeforeAfterSlider();
    
    // 4. Testimonials Carousel
    initTestimonialsCarousel();
    
    // 5. Booking Form Validation (if on Contact page or home)
    initBookingForm();
    
    // 6. General Contact Form Validation (if present)
    initContactForm();
});

/**
 * Navigation, Sticky Header & Mobile Drawer
 */
function initNavigation() {
    const header = document.querySelector('.header-wrapper');
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Sticky header on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 40) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
    
    // Toggle Mobile Drawer
    if (navToggle) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }
    
    // Close mobile drawer when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navToggle) navToggle.classList.remove('active');
            if (navMenu) navMenu.classList.remove('active');
        });
    });
    
    // Set active link based on current path name
    const currentPath = window.location.pathname;
    let activeFound = false;
    
    navLinks.forEach(link => {
        const linkPath = link.getAttribute('href');
        if (currentPath.endsWith(linkPath) && linkPath !== '') {
            link.classList.add('active');
            activeFound = true;
        } else {
            link.classList.remove('active');
        }
    });
    
    // Default active to home if nothing found
    if (!activeFound && navLinks.length > 0) {
        navLinks.forEach(link => {
            if (link.getAttribute('href') === 'index.html') {
                link.classList.add('active');
            }
        });
    }
}

/**
 * FAQ Accordion Toggles
 */
function initFAQAccordion() {
    const triggers = document.querySelectorAll('.faq-trigger');
    
    triggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            const content = trigger.nextElementSibling;
            const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
            
            // Close other items
            triggers.forEach(otherTrigger => {
                if (otherTrigger !== trigger) {
                    otherTrigger.setAttribute('aria-expanded', 'false');
                    const otherContent = otherTrigger.nextElementSibling;
                    if (otherContent) {
                        otherContent.style.maxHeight = null;
                        otherContent.style.opacity = 0;
                    }
                }
            });
            
            // Toggle current item
            if (isExpanded) {
                trigger.setAttribute('aria-expanded', 'false');
                content.style.maxHeight = null;
                content.style.opacity = 0;
            } else {
                trigger.setAttribute('aria-expanded', 'true');
                content.style.maxHeight = content.scrollHeight + 'px';
                content.style.opacity = 1;
            }
        });
    });
}

/**
 * Before & After Smile Slider
 */
function initBeforeAfterSlider() {
    const container = document.querySelector('.ba-container');
    if (!container) return;
    
    const afterImage = container.querySelector('.ba-after');
    const resizeHandle = container.querySelector('.ba-resize-handle');
    
    let isDragging = false;
    
    function setSliderPosition(clientX) {
        const rect = container.getBoundingClientRect();
        const positionX = clientX - rect.left;
        let percentage = (positionX / rect.width) * 100;
        
        // Clamp between 0 and 100
        if (percentage < 0) percentage = 0;
        if (percentage > 100) percentage = 100;
        
        afterImage.style.width = `${percentage}%`;
        resizeHandle.style.left = `${percentage}%`;
    }
    
    // Drag Start
    const dragStart = () => { isDragging = true; };
    
    // Drag End
    const dragEnd = () => { isDragging = false; };
    
    // Move Action
    const dragMove = (e) => {
        if (!isDragging) return;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        setSliderPosition(clientX);
    };
    
    // Mouse Event Listeners
    resizeHandle.addEventListener('mousedown', dragStart);
    window.addEventListener('mouseup', dragEnd);
    window.addEventListener('mousemove', dragMove);
    
    // Touch Event Listeners (Mobile support)
    resizeHandle.addEventListener('touchstart', dragStart);
    window.addEventListener('touchend', dragEnd);
    window.addEventListener('touchmove', dragMove);
    
    // Container Click - instantly move slider to clicked point
    container.addEventListener('click', (e) => {
        if (e.target === resizeHandle || e.target.closest('.ba-handle-button')) return;
        setSliderPosition(e.clientX);
    });
}

/**
 * Testimonial Carousel
 */
function initTestimonialsCarousel() {
    const track = document.querySelector('.testimonial-track');
    if (!track) return;
    
    const slides = Array.from(track.children);
    const controls = document.querySelector('.carousel-controls');
    if (slides.length === 0) return;
    
    let currentIndex = 0;
    let autoSlideInterval;
    
    // Create dots based on slide count
    controls.innerHTML = '';
    slides.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.classList.add('carousel-dot');
        if (index === 0) dot.classList.add('active');
        dot.setAttribute('aria-label', `Go to testimonial slide ${index + 1}`);
        dot.addEventListener('click', () => {
            goToSlide(index);
            resetAutoSlide();
        });
        controls.appendChild(dot);
    });
    
    const dots = Array.from(controls.children);
    
    function goToSlide(index) {
        currentIndex = index;
        track.style.transform = `translateX(-${currentIndex * 100}%)`;
        
        dots.forEach((dot, idx) => {
            if (idx === currentIndex) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }
    
    function startAutoSlide() {
        autoSlideInterval = setInterval(() => {
            let nextIndex = currentIndex + 1;
            if (nextIndex >= slides.length) {
                nextIndex = 0;
            }
            goToSlide(nextIndex);
        }, 6000);
    }
    
    function resetAutoSlide() {
        clearInterval(autoSlideInterval);
        startAutoSlide();
    }
    
    startAutoSlide();
}

/**
 * Booking Form Handler & Validator
 */
function initBookingForm() {
    const form = document.getElementById('appointment-booking-form');
    if (!form) return;
    
    const dateInput = document.getElementById('book-date');
    const successModal = document.getElementById('success-modal');
    const successModalText = document.getElementById('success-modal-text');
    const closeModalBtn = document.getElementById('close-modal-btn');
    
    // Set minimum date to today (patients cannot book past dates)
    if (dateInput) {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        dateInput.setAttribute('min', `${yyyy}-${mm}-${dd}`);
    }
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        let isValid = true;
        
        // Validate fields
        const nameGroup = document.getElementById('group-name');
        const nameVal = nameGroup.querySelector('input').value.trim();
        if (nameVal.length < 3) {
            setError(nameGroup, 'Name must be at least 3 characters.');
            isValid = false;
        } else {
            clearError(nameGroup);
        }
        
        const phoneGroup = document.getElementById('group-phone');
        const phoneVal = phoneGroup.querySelector('input').value.trim();
        const phoneRegex = /^[6-9]\d{9}$/; // 10-digit Indian phone validator
        if (!phoneRegex.test(phoneVal)) {
            setError(phoneGroup, 'Please enter a valid 10-digit mobile number.');
            isValid = false;
        } else {
            clearError(phoneGroup);
        }
        
        const emailGroup = document.getElementById('group-email');
        const emailVal = emailGroup.querySelector('input').value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (emailVal !== '' && !emailRegex.test(emailVal)) {
            setError(emailGroup, 'Please enter a valid email address.');
            isValid = false;
        } else {
            clearError(emailGroup);
        }
        
        const dateGroup = document.getElementById('group-date');
        const dateVal = dateGroup.querySelector('input').value;
        if (!dateVal) {
            setError(dateGroup, 'Please select an appointment date.');
            isValid = false;
        } else {
            clearError(dateGroup);
        }
        
        const serviceGroup = document.getElementById('group-service');
        const serviceVal = serviceGroup.querySelector('select').value;
        if (!serviceVal) {
            setError(serviceGroup, 'Please select a dental service.');
            isValid = false;
        } else {
            clearError(serviceGroup);
        }
        
        if (isValid) {
            // Populate modal message dynamically
            if (successModalText) {
                successModalText.innerHTML = `Thank you, <strong>${nameVal}</strong>! Your appointment request for <strong>${serviceVal}</strong> on <strong>${formatDate(dateVal)}</strong> has been received. <br><br>Our Chandigarh clinic coordinator will call you back within 15 minutes to confirm your time slot.`;
            }
            
            // Show Success Modal
            if (successModal) {
                successModal.classList.add('active');
            }
            
            form.reset();
        }
    });
    
    if (closeModalBtn && successModal) {
        closeModalBtn.addEventListener('click', () => {
            successModal.classList.remove('active');
        });
        
        // Close modal clicking outside content
        successModal.addEventListener('click', (e) => {
            if (e.target === successModal) {
                successModal.classList.remove('active');
            }
        });
    }
}

/**
 * General Contact Form Validator
 */
function initContactForm() {
    const form = document.getElementById('general-contact-form');
    if (!form) return;
    
    const successModal = document.getElementById('success-modal');
    const successModalText = document.getElementById('success-modal-text');
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        let isValid = true;
        
        const nameGroup = document.getElementById('c-group-name');
        const nameVal = nameGroup.querySelector('input').value.trim();
        if (nameVal.length < 3) {
            setError(nameGroup, 'Name must be at least 3 characters.');
            isValid = false;
        } else {
            clearError(nameGroup);
        }
        
        const emailGroup = document.getElementById('c-group-email');
        const emailVal = emailGroup.querySelector('input').value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailVal)) {
            setError(emailGroup, 'Please enter a valid email address.');
            isValid = false;
        } else {
            clearError(emailGroup);
        }
        
        const msgGroup = document.getElementById('c-group-message');
        const msgVal = msgGroup.querySelector('textarea').value.trim();
        if (msgVal.length < 10) {
            setError(msgGroup, 'Message must be at least 10 characters.');
            isValid = false;
        } else {
            clearError(msgGroup);
        }
        
        if (isValid) {
            if (successModalText) {
                successModalText.innerHTML = `Thank you, <strong>${nameVal}</strong>! Your inquiry has been sent successfully. <br><br>Our CHD Dental Hub team in Chandigarh will respond to you via email or phone shortly.`;
            }
            
            if (successModal) {
                successModal.classList.add('active');
            }
            
            form.reset();
        }
    });
}

// Helpers
function setError(element, message) {
    element.classList.add('error');
    const errorMsg = element.querySelector('.form-error-msg');
    if (errorMsg) {
        errorMsg.textContent = message;
    }
}

function clearError(element) {
    element.classList.remove('error');
}

function formatDate(dateStr) {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
