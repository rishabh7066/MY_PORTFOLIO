/**
 * Scroll Animation System
 * Uses Intersection Observer to trigger CSS animations on scroll
 */
(function () {
    'use strict';

    // Intersection Observer for scroll animations
    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -80px 0px',
        threshold: 0.1,
    };

    const animationObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const delay = el.dataset.delay || 0;

                setTimeout(() => {
                    el.classList.add('animated');
                }, parseInt(delay));

                // Unobserve after animation (one-time trigger)
                animationObserver.unobserve(el);
            }
        });
    }, observerOptions);

    // Observe all animatable elements
    function initScrollAnimations() {
        const animateElements = document.querySelectorAll('[data-animate]');
        animateElements.forEach((el) => {
            animationObserver.observe(el);
        });
    }

    // Skill bar animation observer
    const skillObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const bars = entry.target.querySelectorAll('.skill-progress');
                bars.forEach((bar) => {
                    const width = bar.dataset.width;
                    setTimeout(() => {
                        bar.style.width = width + '%';
                    }, 300);
                });
                skillObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });

    // Count-up animation for stat numbers
    function animateCountUp(el) {
        const target = parseInt(el.dataset.count);
        const duration = 2000;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Ease-out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(eased * target);

            el.textContent = current;

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                el.textContent = target;
            }
        }

        requestAnimationFrame(update);
    }

    // Stat counter observer
    const statObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const counters = entry.target.querySelectorAll('[data-count]');
                counters.forEach((counter) => {
                    animateCountUp(counter);
                });
                statObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    // Initialize
    document.addEventListener('DOMContentLoaded', () => {
        initScrollAnimations();

        // Observe skill sections
        const skillSections = document.querySelectorAll('.skill-category');
        skillSections.forEach((section) => skillObserver.observe(section));

        // Observe stats
        const statsSection = document.querySelector('.about-stats');
        if (statsSection) statObserver.observe(statsSection);
    });
})();
