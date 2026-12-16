
(() => {

    /* =========================================================
       FORMSUBMIT CONFIGURATION
       Email address is configured in HTML form action.
       ========================================================= */

    const form = document.getElementById('cfForm');

    if (!form) {
        console.error('Application form not found.');
        return;
    }

    const panels = [...form.querySelectorAll('.cf-panel')];
    const steps = [...document.querySelectorAll('#cfSteps .cf-step')];

    const fill = document.getElementById('cfFill');
    const stepper = document.getElementById('cfSteps');

    const prev = document.getElementById('cfPrev');
    const next = document.getElementById('cfNext');
    const nextTx = document.getElementById('cfNextTxt');

    const card = document.getElementById('cfCard');
    const success = document.getElementById('cfSuccess');

    let cur = 0;
    let isSubmitting = false;


    /* =========================================================
       CV FILE SETTINGS
       ========================================================= */

    const drop = document.getElementById('cfDrop');
    const file = document.getElementById('cv');

    const fTitle = document.getElementById('cfFileTitle');
    const fName = document.getElementById('cfFileName');
    const fRemove = document.getElementById('cfFileRemove');

    const defaultName = fName.textContent;

    // Maximum file size: 500 KB
    const MAX_SIZE = 500 * 1024;


    /* =========================================================
       RESET CV
       ========================================================= */

    function resetFile() {

        file.value = '';

        drop.classList.remove('has-file');

        fTitle.textContent = 'Upload your CV';

        fName.textContent = defaultName;

    }


    /* =========================================================
       ENTRANCE ANIMATION
       ========================================================= */

    new IntersectionObserver((entries, observer) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                card.classList.add('is-in');

                observer.disconnect();

            }

        });

    }, { threshold: 0.1 }).observe(card);


    /* =========================================================
       SELECTS: FLOAT LABEL
       ========================================================= */

    form.querySelectorAll('select').forEach(select => {

        const field = select.closest('.cf-field');

        const sync = () => {

            field.classList.toggle('has-value', !!select.value);

        };

        select.addEventListener('change', sync);

        sync();

    });


    /* =========================================================
       FIELD VALIDATION
       ========================================================= */

    const validators = {

        email: value =>
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),

        tel: value =>
            /^[+\d][\d\s\-()]{6,}$/.test(value),

        number: (value, element) =>
            value !== '' &&
            +value >= +(element.min || -Infinity) &&
            +value <= +(element.max || Infinity)

    };


    function validField(element) {

        const wrap = element.closest('.cf-field');

        const value = element.value.trim();

        let valid = true;

        if (element.required && !value) {

            valid = false;

        } else if (
            value &&
            validators[element.type] &&
            !validators[element.type](value, element)
        ) {

            valid = false;

        }

        if (wrap) {

            wrap.classList.toggle('is-error', !valid);

        }

        return valid;

    }


    /* =========================================================
       FIELD EVENT LISTENERS
       ========================================================= */

    form.querySelectorAll('input, select, textarea').forEach(element => {

        element.addEventListener('blur', () => {

            if (element.closest('.cf-field')) {

                validField(element);

            }

        });


        element.addEventListener('input', () => {

            element.closest('.cf-field')
                ?.classList.remove('is-error');

        });


        element.addEventListener('change', () => {

            if (element.closest('.cf-field')) {

                element.closest('.cf-field')
                    .classList.remove('is-error');

            }

        });

    });


    /* =========================================================
       VALIDATE CURRENT PANEL
       ========================================================= */

    function validPanel(index) {

        let valid = true;

        panels[index].querySelectorAll(
            'input:not([type=file]), select, textarea'
        ).forEach(element => {

            if (!validField(element)) {

                valid = false;

            }

        });

        return valid;

    }


    /* =========================================================
       CV VALIDATION
       ========================================================= */

    function validCV() {

        const selectedFile = file.files[0];

        if (!selectedFile) {

            alert('Please upload your CV.');

            return false;

        }


        // PDF extension and MIME validation
        if (
            selectedFile.type !== 'application/pdf' ||
            !selectedFile.name.toLowerCase().endsWith('.pdf')
        ) {

            alert('Only PDF files are allowed.');

            resetFile();

            return false;

        }


        // Maximum 500 KB validation
        if (selectedFile.size > MAX_SIZE) {

            alert('Your CV must be under 500 KB.');

            resetFile();

            return false;

        }

        return true;

    }


    /* =========================================================
       WRAP STEP NUMBERS
       ========================================================= */

    steps.forEach(step => {

        const dot = step.querySelector('.cf-step__dot');

        if (!dot.querySelector('.cf-step__num')) {

            dot.innerHTML =
                `<span class="cf-step__num">${dot.textContent.trim()}</span>`;

        }

    });


    /* =========================================================
       PROGRESS BAR
       ========================================================= */

    function setProgress(index) {

        steps.forEach((step, key) => {

            const wasActive = step.classList.contains('is-active');

            const wasDone = step.classList.contains('is-done');

            const nowActive = key === index;

            const nowDone = key < index;


            if (
                (nowActive && !wasActive) ||
                (nowDone && !wasDone)
            ) {

                const dot = step.querySelector('.cf-step__dot');

                dot.style.animation = 'none';

                void dot.offsetWidth;

                dot.style.animation = '';

            }


            step.classList.toggle('is-active', nowActive);

            step.classList.toggle('is-done', nowDone);

        });


        const offset = steps[0].offsetWidth / 2;

        stepper.style.setProperty('--off', offset + 'px');


        const progress =
            (stepper.clientWidth - offset * 2) *
            (index / (steps.length - 1));

        fill.style.width = progress + 'px';

    }


    /* =========================================================
       CHANGE PANEL
       ========================================================= */

    function go(index, back = false) {

        panels.forEach(panel => {

            panel.classList.remove('is-active', 'is-back');

        });


        panels[index].classList.add('is-active');

        panels[index].classList.toggle('is-back', !!back);

        cur = index;

        setProgress(index);

        prev.hidden = index === 0;


        nextTx.textContent =
            index === panels.length - 1
                ? 'Submit Application'
                : 'Continue';


        if (index > 0 || back) {

            card.scrollIntoView({

                behavior: 'smooth',

                block: 'start'

            });

        }

    }


    /* =========================================================
       RESIZE
       ========================================================= */

    window.addEventListener('resize', () => {

        setProgress(cur);

    });


    /* =========================================================
       FORMSUBMIT - FINAL SUBMISSION
       ========================================================= */

    next.addEventListener('click', () => {

        // Prevent duplicate submissions
        if (isSubmitting) return;


        // Validate current panel
        if (!validPanel(cur)) return;


        // Move to next panel
        if (cur < panels.length - 1) {

            go(cur + 1);

            return;

        }


        // Validate uploaded CV
        if (!validCV()) return;


        // Validate form configuration
        if (!form.action.includes('formsubmit.co/')) {

            alert('Please check your FormSubmit form action.');

            return;

        }


        // Start submission
        isSubmitting = true;

        next.classList.add('is-loading');

        next.disabled = true;


        // Submit multipart form with PDF attachment
        // Browser will redirect to the configured _next URL.
        form.submit();

    });


    /* =========================================================
       PREVIOUS BUTTON
       ========================================================= */

    prev.addEventListener('click', () => {

        if (cur > 0 && !isSubmitting) {

            go(cur - 1, true);

        }

    });


    /* =========================================================
       SUCCESS / RESET BUTTON
       ========================================================= */

    const again = document.getElementById('cfAgain');

    if (again) {

        again.addEventListener('click', () => {

            form.reset();

            form.querySelectorAll('select').forEach(select => {

                select.dispatchEvent(new Event('change'));

            });


            form.querySelectorAll('.cf-field').forEach(field => {

                field.classList.remove('is-error');

            });


            resetFile();

            success?.classList.remove('is-active');

            form.style.display = '';

            stepper.style.display = '';

            isSubmitting = false;

            next.disabled = false;

            next.classList.remove('is-loading');

            go(0, true);

        });

    }


    /* =========================================================
       ENTER KEY NAVIGATION
       ========================================================= */

    form.addEventListener('keydown', event => {

        if (
            event.key === 'Enter' &&
            event.target.tagName !== 'TEXTAREA'
        ) {

            event.preventDefault();

            if (!isSubmitting) {

                next.click();

            }

        }

    });


    /* =========================================================
       CV FILE SELECTION
       ========================================================= */

    file.addEventListener('change', () => {

        const selectedFile = file.files[0];

        if (!selectedFile) {

            resetFile();

            return;

        }


        // PDF validation
        if (
            selectedFile.type !== 'application/pdf' ||
            !selectedFile.name.toLowerCase().endsWith('.pdf')
        ) {

            alert('Please upload a PDF file only.');

            resetFile();

            return;

        }


        // File size validation
        if (selectedFile.size > MAX_SIZE) {

            alert('Your CV must be under 500 KB.');

            resetFile();

            return;

        }


        // Update upload design
        drop.classList.add('has-file');

        fTitle.textContent = 'CV attached';

        fName.textContent =
            `${selectedFile.name} · ${(selectedFile.size / 1024).toFixed(0)} KB`;

    });


    /* =========================================================
       REMOVE CV
       ========================================================= */

    fRemove.addEventListener('click', event => {

        event.preventDefault();

        event.stopPropagation();

        resetFile();

    });


    /* =========================================================
       DRAG & DROP
       ========================================================= */

    ['dragenter', 'dragover'].forEach(eventName => {

        drop.addEventListener(eventName, event => {

            event.preventDefault();

            drop.classList.add('is-over');

        });

    });


    ['dragleave', 'drop'].forEach(eventName => {

        drop.addEventListener(eventName, event => {

            event.preventDefault();

            drop.classList.remove('is-over');

        });

    });


    // Actually attach dropped file to input
    drop.addEventListener('drop', event => {

        const droppedFile = event.dataTransfer.files[0];

        if (!droppedFile) return;


        const dataTransfer = new DataTransfer();

        dataTransfer.items.add(droppedFile);

        file.files = dataTransfer.files;


        // Run normal PDF and size validation
        file.dispatchEvent(

            new Event('change', { bubbles: true })

        );

    });


    /* =========================================================
       BUTTON RIPPLE
       ========================================================= */

    document.querySelectorAll('.cf-btn').forEach(button => {

        button.addEventListener('click', event => {

            const rect = button.getBoundingClientRect();

            const size = Math.max(rect.width, rect.height);

            const ripple = document.createElement('span');

            ripple.className = 'cf-ripple';


            ripple.style.cssText =
                `width:${size}px;height:${size}px;` +
                `left:${event.clientX - rect.left - size / 2}px;` +
                `top:${event.clientY - rect.top - size / 2}px`;


            button.appendChild(ripple);

            setTimeout(() => ripple.remove(), 600);

        });

    });


    /* =========================================================
       INITIALIZE FORM
       ========================================================= */

    go(0);

})();
