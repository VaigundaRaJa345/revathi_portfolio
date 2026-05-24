document.addEventListener("DOMContentLoaded", () => {
    
    // Register GSAP ScrollTrigger plugin
    gsap.registerPlugin(ScrollTrigger);

    /* ==========================================================================
       LENIS SMOOTH SCROLLING
       ========================================================================== */
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // easeOutExpo
        smoothWheel: true,
        smoothTouch: false
    });

    // Update ScrollTrigger on Lenis scroll
    lenis.on('scroll', ScrollTrigger.update);

    // Add Lenis to GSAP ticker
    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    /* ==========================================================================
       CUSTOM INTERACTIVE CURSOR
       ========================================================================== */
    const cursor = document.getElementById("cursor");
    const follower = document.getElementById("cursor-follower");
    
    let mouseX = 0, mouseY = 0;
    let posX = 0, posY = 0;

    window.addEventListener("mousemove", (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // High performance setter
    const setCursorX = gsap.quickSetter(cursor, "x", "px");
    const setCursorY = gsap.quickSetter(cursor, "y", "px");
    const setFollowerX = gsap.quickSetter(follower, "x", "px");
    const setFollowerY = gsap.quickSetter(follower, "y", "px");

    gsap.ticker.add(() => {
        // Linear interpolation (lerp) for the trailing follower
        const dt = 1.0 - Math.pow(1.0 - 0.15, gsap.ticker.deltaRatio());
        posX += (mouseX - posX) * dt;
        posY += (mouseY - posY) * dt;

        setCursorX(mouseX);
        setCursorY(mouseY);
        setFollowerX(posX);
        setFollowerY(posY);
    });

    // Cursor hover states mapping
    const mapCursorHovers = () => {
        // Links
        const links = document.querySelectorAll("a:not(.download-resume-btn):not(.project-link-btn), nav ul li a, .logo");
        links.forEach(el => {
            el.addEventListener("mouseenter", () => document.body.classList.add("hovering-link"));
            el.addEventListener("mouseleave", () => document.body.classList.remove("hovering-link"));
        });

        // Buttons and major CTAs
        const btns = document.querySelectorAll("button, .download-resume-btn, .form-submit-btn");
        btns.forEach(el => {
            el.addEventListener("mouseenter", () => document.body.classList.add("hovering-btn"));
            el.addEventListener("mouseleave", () => document.body.classList.remove("hovering-btn"));
        });

        // Large project showcase items
        const projects = document.querySelectorAll(".hover-project-target, .project-item");
        projects.forEach(el => {
            el.addEventListener("mouseenter", () => document.body.classList.add("hovering-project"));
            el.addEventListener("mouseleave", () => document.body.classList.remove("hovering-project"));
        });
    };

    mapCursorHovers();

    /* ==========================================================================
       MAGNETIC INTERACTION
       ========================================================================== */
    const magneticTargets = document.querySelectorAll(".magnetic-target");
    
    magneticTargets.forEach(target => {
        target.addEventListener("mousemove", (e) => {
            const rect = target.getBoundingClientRect();
            // Get coordinates relative to the center of the bounding box
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            // Translate the target towards the coordinates (with dampening multiplier)
            gsap.to(target, {
                x: x * 0.35,
                y: y * 0.35,
                duration: 0.3,
                ease: "power2.out"
            });
        });

        target.addEventListener("mouseleave", () => {
            // Reset position with an elastic bounce back
            gsap.to(target, {
                x: 0,
                y: 0,
                duration: 0.6,
                ease: "elastic.out(1, 0.3)"
            });
        });
    });

    /* ==========================================================================
       MOBILE NAVIGATION OVERLAY
       ========================================================================== */
    const mobileMenu = document.getElementById("mobile-menu");
    const openBtn = document.getElementById("menu-open-btn");
    const closeBtn = document.getElementById("menu-close-btn");
    const mobileLinks = mobileMenu.querySelectorAll("ul li a");

    const toggleMobileMenu = (open) => {
        if (open) {
            mobileMenu.classList.add("active");
            lenis.stop(); // Disable scrolling when menu is active
            
            // Animate links staggering in
            gsap.fromTo(mobileLinks, 
                { opacity: 0, y: 30 },
                { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, delay: 0.2, ease: "power3.out" }
            );
        } else {
            mobileMenu.classList.remove("active");
            lenis.start(); // Re-enable scrolling
        }
    };

    openBtn.addEventListener("click", () => toggleMobileMenu(true));
    closeBtn.addEventListener("click", () => toggleMobileMenu(false));

    // Close menu when links are clicked
    mobileLinks.forEach(link => {
        link.addEventListener("click", (e) => {
            toggleMobileMenu(false);
            
            // Smoothly scroll to section using Lenis
            const targetId = link.getAttribute("href");
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                e.preventDefault();
                lenis.scrollTo(targetSection, { offset: -20 });
            }
        });
    });

    // Intercept desktop nav scrolling to use Lenis smooth scroll
    document.querySelectorAll("#desktop-nav a, .logo-container a").forEach(link => {
        link.addEventListener("click", (e) => {
            const targetId = link.getAttribute("href");
            if (targetId.startsWith("#")) {
                const targetSection = document.querySelector(targetId);
                if (targetSection) {
                    e.preventDefault();
                    lenis.scrollTo(targetSection);
                }
            }
        });
    });

    /* ==========================================================================
       GSAP ANIMATIONS (ScrollTrigger & Entry)
       ========================================================================== */
    
    // 1. Hero Stagger Entry Animation
    gsap.from(".stagger-reveal", {
        y: 80,
        opacity: 0,
        duration: 1.4,
        stagger: 0.2,
        ease: "power4.out"
    });

    gsap.from(".hero-tagline, .hero-description, .hero-socials, .hero-scroll-indicator", {
        opacity: 0,
        y: 20,
        duration: 1.2,
        stagger: 0.1,
        delay: 0.6,
        ease: "power3.out"
    });

    gsap.from("header", {
        opacity: 0,
        y: -30,
        duration: 1.2,
        delay: 0.8,
        ease: "power3.out"
    });

    // 2. Section Titles and Content Fade In on Scroll
    const sections = document.querySelectorAll("section:not(#hero)");
    sections.forEach(section => {
        const triggers = section.querySelectorAll(".container > *");
        
        gsap.from(triggers, {
            scrollTrigger: {
                trigger: section,
                start: "top 80%",
                toggleActions: "play none none none"
            },
            y: 50,
            opacity: 0,
            duration: 1.2,
            stagger: 0.15,
            ease: "power3.out"
        });
    });

    // 3. Parallax Images and Device Mockups on Scroll
    const parallaxElements = document.querySelectorAll("[data-speed]");
    parallaxElements.forEach(el => {
        const speed = parseFloat(el.getAttribute("data-speed"));
        const targetVisual = el.querySelector("img, .project-placeholder-bg, .project-mockup-browser");
        
        if (targetVisual) {
            gsap.to(targetVisual, {
                scrollTrigger: {
                    trigger: el,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true
                },
                yPercent: speed * 100,
                ease: "none"
            });
        }
    });

    // 4. Experience Timeline Scroll Progression
    gsap.to(".timeline-progress-indicator", {
        scrollTrigger: {
            trigger: ".timeline-track-wrapper",
            start: "top 35%",
            end: "bottom 65%",
            scrub: true
        },
        height: "100%",
        ease: "none"
    });

    // Highlight Active Timeline Section
    const timelineItems = document.querySelectorAll(".timeline-item");
    timelineItems.forEach(item => {
        ScrollTrigger.create({
            trigger: item,
            start: "top 55%",
            end: "bottom 45%",
            onEnter: () => item.classList.add("active"),
            onLeave: () => item.classList.remove("active"),
            onEnterBack: () => item.classList.add("active"),
            onLeaveBack: () => item.classList.remove("active")
        });
    });

    // 5. Marketing Metrics Count-up Animations
    const countUpElements = document.querySelectorAll(".count-up");
    countUpElements.forEach(el => {
        const targetValue = parseFloat(el.getAttribute("data-target"));
        const isDecimal = el.textContent.includes('.');
        const decimals = isDecimal ? 1 : 0;
        
        gsap.fromTo(el, 
            { textContent: 0 }, 
            {
                textContent: targetValue,
                duration: 2.2,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: el,
                    start: "top 95%",
                    toggleActions: "play none none none"
                },
                snap: { textContent: isDecimal ? 0.1 : 1 },
                onUpdate: function() {
                    // Force text display formatting
                    const val = parseFloat(this.targets()[0].textContent);
                    if (isDecimal) {
                        el.textContent = val.toFixed(1);
                    } else {
                        el.textContent = Math.ceil(val);
                    }
                }
            }
        );
    });

    /* ==========================================================================
       CERTIFICATIONS HORIZONTAL SLIDER
       ========================================================================== */
    const slider = document.getElementById("cert-slider");
    const prevBtn = document.getElementById("slide-prev");
    const nextBtn = document.getElementById("slide-next");

    let isDown = false;
    let startX;
    let scrollLeft;

    slider.addEventListener("mousedown", (e) => {
        isDown = true;
        startX = e.pageX - slider.offsetLeft;
        scrollLeft = slider.scrollLeft;
        slider.style.cursor = "grabbing";
    });

    slider.addEventListener("mouseleave", () => {
        isDown = false;
        slider.style.cursor = "grab";
    });

    slider.addEventListener("mouseup", () => {
        isDown = false;
        slider.style.cursor = "grab";
    });

    slider.addEventListener("mousemove", (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - slider.offsetLeft;
        const walk = (x - startX) * 1.5; // Drag sensitivity
        slider.scrollLeft = scrollLeft - walk;
    });

    // Mobile touch swipe handling
    slider.addEventListener("touchstart", (e) => {
        isDown = true;
        startX = e.touches[0].pageX - slider.offsetLeft;
        scrollLeft = slider.scrollLeft;
    });

    slider.addEventListener("touchend", () => {
        isDown = false;
    });

    slider.addEventListener("touchmove", (e) => {
        if (!isDown) return;
        const x = e.touches[0].pageX - slider.offsetLeft;
        const walk = (x - startX) * 1.5;
        slider.scrollLeft = scrollLeft - walk;
    });

    // Button controls click scrolling
    const cardScrollWidth = 340; // Card width + gap (approx)
    
    prevBtn.addEventListener("click", () => {
        slider.scrollTo({
            left: slider.scrollLeft - cardScrollWidth,
            behavior: "smooth"
        });
    });

    nextBtn.addEventListener("click", () => {
        slider.scrollTo({
            left: slider.scrollLeft + cardScrollWidth,
            behavior: "smooth"
        });
    });

    /* ==========================================================================
       CV RESUME DOWNLOAD
       ========================================================================== */
    const cvBtn = document.getElementById("cv-link");
    if (cvBtn) {
        cvBtn.addEventListener("click", (e) => {
            e.preventDefault();
            const link = document.createElement("a");
            link.href = "images/vaigundaraja_resume.pdf";
            link.download = "Vaigundaraja_Resume.pdf";
            
            // Fallback for case matches in folder structure
            link.onerror = () => {
                link.href = "images/VAIGUNDA RAJA.pdf";
                link.download = "VaigundaRaja_CV.pdf";
            };

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        });
    }

    /* ==========================================================================
       GOOGLE SHEET FORM SUBMIT (AJAX)
       ========================================================================== */
    const scriptURL = 'https://script.google.com/macros/s/AKfycbyhmQW7TywJ1pHeSXkAZq-gXtVPtFtnmiVxOnfq3TXyyNpwbX7f6o24qOqb31NMORk6VA/exec';
    const form = document.forms['submit-to-google-sheet'];
    const msg = document.getElementById("msg");

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Visual loading state
            msg.innerHTML = '<i class="fa-solid fa-spinner fa-spin" style="margin-right:8px;"></i> Transmitting inquiry...';
            msg.className = '';
            
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = 'Transmitting...';
            }

            fetch(scriptURL, { method: 'POST', body: new FormData(form) })
                .then(response => {
                    msg.innerHTML = '<i class="fa-solid fa-circle-check" style="margin-right:8px;"></i> Transmission successful. Speak soon.';
                    msg.className = 'success';
                    
                    setTimeout(() => { 
                        msg.innerHTML = "";
                        msg.className = "";
                    }, 6000);
                    
                    form.reset();
                })
                .catch(error => {
                    msg.innerHTML = '<i class="fa-solid fa-triangle-exclamation" style="margin-right:8px;"></i> Transmission failed. Please retry.';
                    msg.className = 'error';
                    
                    setTimeout(() => { 
                        msg.innerHTML = "";
                        msg.className = "";
                    }, 6000);
                    
                    console.error('Error submitting form', error);
                })
                .finally(() => {
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.innerHTML = 'Send Inquiry <i class="fa-solid fa-arrow-right-long" style="margin-left:8px;"></i>';
                    }
                });
        });
    }
});
