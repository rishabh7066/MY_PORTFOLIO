/**
 * Main Application Logic
 * Navigation, typing effect, testimonials, project filters, form handling
 */
(function () {
    'use strict';

    // ========== PRELOADER ==========
    window.addEventListener('load', () => {
        const preloader = document.getElementById('preloader');
        if (preloader) {
            // 2 seconds delay as requested
            setTimeout(() => {
                preloader.classList.add('hidden');
            }, 2000);
        }
    });

    // ========== NAVBAR ==========
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    // ========== OPTIMIZED SCROLL HANDLING ==========
    const sections = document.querySelectorAll('section[id]');

    // Hamburger toggle
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
        document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
    });

    // Close menu on link click
    navLinks.forEach((link) => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // Combine all scroll handlers into one with rAF throttling
    let lastScroll = 0;
    let scrollTicking = false;

    function onScroll() {
        const currentScroll = window.pageYOffset;

        // Navbar scroll effect
        if (currentScroll > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Active link on scroll
        const scrollY = currentScroll + 200;
        sections.forEach((section) => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                navLinks.forEach((link) => {
                    link.classList.remove('active');
                    if (link.dataset.section === sectionId) {
                        link.classList.add('active');
                    }
                });
            }
        });

        // Scroll-to-top button
        const scrollTopBtn = document.getElementById('scroll-top');
        const progressRing = document.querySelector('.scroll-progress-ring');
        const circumference = 289.03;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercent = currentScroll / docHeight;

        if (scrollTopBtn) {
            if (currentScroll > 400) {
                scrollTopBtn.classList.add('visible');
            } else {
                scrollTopBtn.classList.remove('visible');
            }
        }

        if (progressRing) {
            const offset = circumference - (scrollPercent * circumference);
            progressRing.style.strokeDashoffset = offset;
        }

        lastScroll = currentScroll;
        scrollTicking = false;
    }

    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            requestAnimationFrame(onScroll);
            scrollTicking = true;
        }
    }, { passive: true });

    // ========== TYPING EFFECT ==========
    const typedTextEl = document.getElementById('typed-text');
    const words = ['Full Stack Developer', 'UI/UX Designer', 'Creative Problem Solver', 'Open Source Contributor'];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeSpeed = 80;

    function typeEffect() {
        const currentWord = words[wordIndex];

        if (isDeleting) {
            typedTextEl.textContent = currentWord.substring(0, charIndex - 1);
            charIndex--;
            typeSpeed = 40;
        } else {
            typedTextEl.textContent = currentWord.substring(0, charIndex + 1);
            charIndex++;
            typeSpeed = 80;
        }

        if (!isDeleting && charIndex === currentWord.length) {
            typeSpeed = 2000; // Pause at end
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            typeSpeed = 500; // Pause before next word
        }

        setTimeout(typeEffect, typeSpeed);
    }

    // Start typing
    setTimeout(typeEffect, 1200);

    // ========== PROJECT FILTERS ==========
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            // Update active button
            filterBtns.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.dataset.filter;

            projectCards.forEach((card) => {
                if (filter === 'all' || card.dataset.category === filter) {
                    card.classList.remove('hidden');
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.8)';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                        card.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.8)';
                    setTimeout(() => {
                        card.classList.add('hidden');
                    }, 300);
                }
            });
        });
    });

    // ========== TESTIMONIAL SLIDER ==========
    const track = document.getElementById('testimonial-track');
    const prevBtn = document.getElementById('test-prev');
    const nextBtn = document.getElementById('test-next');
    const dots = document.querySelectorAll('.test-dot');
    let currentSlide = 0;
    const totalSlides = document.querySelectorAll('.testimonial-card').length;
    let autoPlayTimer;

    function goToSlide(index) {
        currentSlide = index;
        if (currentSlide < 0) currentSlide = totalSlides - 1;
        if (currentSlide >= totalSlides) currentSlide = 0;

        track.style.transform = `translateX(-${currentSlide * 100}%)`;

        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === currentSlide);
        });
    }

    function startAutoPlay() {
        autoPlayTimer = setInterval(() => {
            goToSlide(currentSlide + 1);
        }, 5000);
    }

    function resetAutoPlay() {
        clearInterval(autoPlayTimer);
        startAutoPlay();
    }

    if (prevBtn && nextBtn) {
        prevBtn.addEventListener('click', () => {
            goToSlide(currentSlide - 1);
            resetAutoPlay();
        });

        nextBtn.addEventListener('click', () => {
            goToSlide(currentSlide + 1);
            resetAutoPlay();
        });

        dots.forEach((dot, i) => {
            dot.addEventListener('click', () => {
                goToSlide(i);
                resetAutoPlay();
            });
        });

        // Pause auto-play on hover
        const slider = document.querySelector('.testimonial-slider');
        if (slider) {
            slider.addEventListener('mouseenter', () => clearInterval(autoPlayTimer));
            slider.addEventListener('mouseleave', startAutoPlay);
        }

        startAutoPlay();
    }

    // Touch support for testimonials
    let touchStartX = 0;
    let touchEndX = 0;
    const sliderEl = document.querySelector('.testimonial-slider');

    if (sliderEl) {
        sliderEl.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        sliderEl.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            const diff = touchStartX - touchEndX;
            if (Math.abs(diff) > 50) {
                if (diff > 0) {
                    goToSlide(currentSlide + 1);
                } else {
                    goToSlide(currentSlide - 1);
                }
                resetAutoPlay();
            }
        }, { passive: true });
    }

    // ========== CONTACT FORM ==========
    const contactForm = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');
    const formSuccess = document.getElementById('form-success');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Simulate form submission
            submitBtn.classList.add('loading');
            submitBtn.disabled = true;

            setTimeout(() => {
                submitBtn.classList.remove('loading');
                submitBtn.disabled = false;

                // Hide form fields, show success
                const formGroups = contactForm.querySelectorAll('.form-group');
                formGroups.forEach((g) => (g.style.display = 'none'));
                submitBtn.style.display = 'none';
                formSuccess.classList.add('show');

                // Reset after 4 seconds
                setTimeout(() => {
                    formGroups.forEach((g) => (g.style.display = 'block'));
                    submitBtn.style.display = 'flex';
                    formSuccess.classList.remove('show');
                    contactForm.reset();
                }, 4000);
            }, 1500);
        });
    }

    // ========== SMOOTH SCROLL FOR ALL ANCHOR LINKS ==========
    const navHeight = 80;

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const target = document.querySelector(targetId);
            if (target) {
                // Find the first content element inside the section (section-header or section-label)
                const header = target.querySelector('.section-header, .section-label, .section-title');
                const scrollTarget = header || target;
                const offsetTop = scrollTarget.getBoundingClientRect().top + window.pageYOffset;
                window.scrollTo({
                    top: offsetTop - navHeight - 24,
                    behavior: 'smooth',
                });
            }
        });
    });

    // ========== PROFILE IMAGE FALLBACK ==========
    const profileImg = document.getElementById('profile-image');
    if (profileImg) {
        profileImg.addEventListener('error', () => {
            // Create a gradient placeholder if image fails to load
            profileImg.style.display = 'none';
            const frame = profileImg.parentElement;
            frame.style.background = 'linear-gradient(135deg, #6c63ff22, #00d4aa22)';
            frame.style.display = 'flex';
            frame.style.alignItems = 'center';
            frame.style.justifyContent = 'center';
            frame.style.aspectRatio = '4/5';
            frame.innerHTML = `
                <div style="text-align:center; padding: 40px;">
                    <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="rgba(108,99,255,0.5)" stroke-width="1.5">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                        <circle cx="12" cy="7" r="4"/>
                    </svg>
                    <p style="color: var(--text-muted); margin-top: 16px; font-size: 0.875rem;">Rishabh</p>
                </div>
            `;
        });
    }

    // ========== SCROLL TO TOP BUTTON ==========
    const scrollTopBtn = document.getElementById('scroll-top');

    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ========== CURSOR GLOW ==========
    const cursorGlow = document.getElementById('cursor-glow');

    if (cursorGlow && window.innerWidth > 992) {
        let glowX = 0, glowY = 0;
        let currentX = 0, currentY = 0;

        document.addEventListener('mousemove', (e) => {
            glowX = e.clientX;
            glowY = e.clientY;
            cursorGlow.classList.add('active');
        });

        document.addEventListener('mouseleave', () => {
            cursorGlow.classList.remove('active');
        });

        // Smooth follow with requestAnimationFrame
        function updateCursorGlow() {
            currentX += (glowX - currentX) * 0.1;
            currentY += (glowY - currentY) * 0.1;
            cursorGlow.style.left = currentX + 'px';
            cursorGlow.style.top = currentY + 'px';
            requestAnimationFrame(updateCursorGlow);
        }
        requestAnimationFrame(updateCursorGlow);
    }

    // ========== TILT EFFECT ON PROJECT CARDS ==========
    // Optimized: uses rAF and reads only once per move
    const cards = document.querySelectorAll('.project-card');
    cards.forEach((card) => {
        let tiltRaf;
        card.addEventListener('mousemove', (e) => {
            if (tiltRaf) return;
            tiltRaf = requestAnimationFrame(() => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                const rotateX = (y - centerY) / 20;
                const rotateY = (centerX - x) / 20;
                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
                tiltRaf = null;
            });
        }, { passive: true });

        card.addEventListener('mouseleave', () => {
            if (tiltRaf) {
                cancelAnimationFrame(tiltRaf);
                tiltRaf = null;
            }
            card.style.transform = '';
        });
    });

})();

