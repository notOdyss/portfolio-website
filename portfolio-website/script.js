/* JavaScript сайта-портфолио. Автор: Odissey Larshin */
/* Печать текста, меню, эффекты прокрутки, полосы навыков, форма */

/* Ждём полной загрузки страницы перед запуском кода */
document.addEventListener("DOMContentLoaded", function () {

    /* 1. ЭФФЕКТ ПЕЧАТИ В СЕКЦИИ HERO
       Перебирает список слов по одной букве. */
    // Проверяем, включил ли пользователь режим уменьшения анимации (доступность)
    const prefersReducedMotion =
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const words = ["Front-End Developer", "Web Designer", "IT Student"];
    const typedText = document.getElementById("typed-text");
    let wordIndex = 0;     // какое слово показываем
    let charIndex = 0;     // сколько букв показано
    let isDeleting = false; // печатаем или стираем

    function typeEffect() {
        const currentWord = words[wordIndex];

        if (isDeleting) {
            // Убираем одну букву
            typedText.textContent = currentWord.substring(0, charIndex - 1);
            charIndex--;
        } else {
            // Добавляем одну букву
            typedText.textContent = currentWord.substring(0, charIndex + 1);
            charIndex++;
        }

        let speed = isDeleting ? 60 : 120;

        // Слово напечатано полностью -> пауза, затем стираем
        if (!isDeleting && charIndex === currentWord.length) {
            speed = 1500;
            isDeleting = true;
        }
        // Слово стёрто полностью -> переходим к следующему
        else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            speed = 400;
        }

        setTimeout(typeEffect, speed);
    }

    // Запускаем анимацию печати только если анимация разрешена.
    // Иначе просто показываем первую роль обычным текстом.
    if (prefersReducedMotion) {
        typedText.textContent = words[0];
    } else {
        typeEffect();
    }

    /* -------------------------------------------------
       2. MOBILE NAVIGATION MENU (hamburger)
       Opens and closes the menu on small screens.
    -------------------------------------------------- */
    const navToggle = document.getElementById("nav-toggle");
    const navMenu = document.getElementById("nav-menu");

    navToggle.addEventListener("click", function () {
        navMenu.classList.toggle("open");
    });

    // Close the menu after clicking any link
    const navLinks = document.querySelectorAll(".nav-link");
    navLinks.forEach(function (link) {
        link.addEventListener("click", function () {
            navMenu.classList.remove("open");
        });
    });

    /* -------------------------------------------------
       3. STICKY NAVBAR + ACTIVE LINK ON SCROLL
       Adds a shadow to the navbar and highlights the
       link of the section we are currently viewing.
    -------------------------------------------------- */
    const navbar = document.getElementById("navbar");
    const sections = document.querySelectorAll("section[id]");

    window.addEventListener("scroll", function () {
        // Add the "scrolled" class after 50px
        if (window.scrollY > 50) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }

        // Find which section is on the screen
        let current = "";
        sections.forEach(function (section) {
            const sectionTop = section.offsetTop - 90;
            if (window.scrollY >= sectionTop) {
                current = section.getAttribute("id");
            }
        });

        // Highlight the matching navigation link
        navLinks.forEach(function (link) {
            link.classList.remove("active");
            if (link.getAttribute("href") === "#" + current) {
                link.classList.add("active");
            }
        });
    });

    /* -------------------------------------------------
       4. REVEAL ANIMATION + SKILL BARS
       Uses IntersectionObserver to detect when an
       element scrolls into view, then animates it.
    -------------------------------------------------- */
    const revealItems = document.querySelectorAll(
        ".tool-card, .project-card, .info-item, .about-text, .about-image"
    );
    revealItems.forEach(function (item) {
        item.classList.add("reveal");
    });

    // If the browser does not support IntersectionObserver, just show
    // the blocks so the page is never left empty.
    if (!("IntersectionObserver" in window)) {
        revealItems.forEach(function (item) {
            item.classList.add("visible");
        });
    } else {
        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target); // animate only once
                }
            });
        }, { threshold: 0.15 });

        revealItems.forEach(function (item) {
            observer.observe(item);
        });
    }

    // Animate the skill bars when the skills section appears
    const skillFills = document.querySelectorAll(".skill-fill");
    const skillObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                // Read the target width from the data-level attribute
                const level = entry.target.getAttribute("data-level");
                entry.target.style.width = level;
                skillObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    skillFills.forEach(function (fill) {
        skillObserver.observe(fill);
    });

    /* 5. ВАЛИДАЦИЯ ФОРМЫ ОБРАТНОЙ СВЯЗИ
       Проверяет поля перед показом сообщения об успехе. */
    const form = document.getElementById("contact-form");
    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const messageInput = document.getElementById("message");
    const formSuccess = document.getElementById("form-success");

    // Небольшая функция для проверки формата email
    function isValidEmail(email) {
        const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return pattern.test(email);
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault(); // не даём странице перезагрузиться
        let valid = true;

        // Сбрасываем прошлые сообщения
        document.getElementById("name-error").textContent = "";
        document.getElementById("email-error").textContent = "";
        document.getElementById("message-error").textContent = "";
        formSuccess.textContent = "";

        // Проверяем имя
        if (nameInput.value.trim() === "") {
            document.getElementById("name-error").textContent = "Please enter your name.";
            valid = false;
        }

        // Проверяем email
        if (!isValidEmail(emailInput.value.trim())) {
            document.getElementById("email-error").textContent = "Please enter a valid email.";
            valid = false;
        }

        // Проверяем сообщение
        if (messageInput.value.trim().length < 10) {
            document.getElementById("message-error").textContent = "Message must be at least 10 characters.";
            valid = false;
        }

        // Если всё правильно, показываем сообщение об успехе
        if (valid) {
            formSuccess.textContent = "Thank you! Your message has been sent.";
            form.reset();
        }
    });

    /* -------------------------------------------------
       6. BACK-TO-TOP BUTTON + CURRENT YEAR
    -------------------------------------------------- */
    const backToTop = document.getElementById("back-to-top");

    backToTop.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Put the current year in the footer automatically
    document.getElementById("year").textContent = new Date().getFullYear();

});
