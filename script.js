// ===================================
// PDF.js Configuration
// ===================================
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// ===================================
// Global Variables
// ===================================
let pdfDoc = null;
let currentPage = 1;
let totalPages = 0;
let scale = 1.0;
let fitMode = 'single'; // 'single' or 'width'
let isRendering = false;
let currentLang = 'en'; // 'en' or 'ur'

// ===================================
// DOM Elements
// ===================================
const elements = {
    // PDF Viewer
    pdfCanvas: document.getElementById('pdfCanvas'),
    pdfViewer: document.getElementById('pdfViewer'),
    loading: document.getElementById('loading'),
    error: document.getElementById('error'),
    
    // Page Controls
    currentPage: document.getElementById('currentPage'),
    totalPages: document.getElementById('totalPages'),
    firstPage: document.getElementById('firstPage'),
    prevPage: document.getElementById('prevPage'),
    nextPage: document.getElementById('nextPage'),
    lastPage: document.getElementById('lastPage'),
    
    // Zoom Controls
    zoomIn: document.getElementById('zoomIn'),
    zoomOut: document.getElementById('zoomOut'),
    zoomLevel: document.getElementById('zoomLevel'),
    fitWidth: document.getElementById('fitWidth'),
    singlePage: document.getElementById('singlePage'),
    
    // View Controls
    fullscreen: document.getElementById('fullscreen'),
    
    // Sidebar
    sidebar: document.getElementById('sidebar'),
    sidebarToggle: document.getElementById('sidebarToggle'),
    chapterList: document.getElementById('chapterList'),
    
    // Mobile Menu
    menuBtn: document.getElementById('menuBtn'),
    closeMenuBtn: document.getElementById('closeMenuBtn'),
    mobileMenu: document.getElementById('mobileMenu'),
    
    // Header
    header: document.querySelector('.header'),
    
    // Language Toggle
    langToggle: document.getElementById('langToggle'),
    
    // Overlay
    overlay: document.getElementById('overlay')
};

// ===================================
// PDF Loading
// ===================================
async function loadPDF() {
    const pdfPath = 'Qurani Qaida eBook.pdf';
    
    try {
        showLoading();
        
        const loadingTask = pdfjsLib.getDocument(pdfPath);
        pdfDoc = await loadingTask.promise;
        
        totalPages = pdfDoc.numPages;
        elements.totalPages.textContent = totalPages;
        elements.currentPage.max = totalPages;
        elements.currentPage.value = currentPage;
        
        hideLoading();
        renderPage(currentPage);
        generateChapterList();
        
        console.log(`PDF loaded successfully: ${totalPages} pages`);
    } catch (error) {
        console.error('Error loading PDF:', error);
        showError();
    }
}

// ===================================
// Page Rendering
// ===================================
async function renderPage(pageNum) {
    if (isRendering || !pdfDoc) return;
    
    isRendering = true;
    
    try {
        const page = await pdfDoc.getPage(pageNum);
        
        // Calculate scale based on fit mode and screen size
        if (fitMode === 'width') {
            const viewerWidth = elements.pdfViewer.clientWidth - 60; // Account for padding
            const unscaledWidth = page.getViewport({ scale: 1 }).width;
            scale = viewerWidth / unscaledWidth;
        } else if (window.innerWidth <= 768) {
            // On mobile, start with a smaller scale
            scale = Math.min(scale, 1.0);
        }
        
        const viewport = page.getViewport({ scale });
        
        // Set canvas dimensions
        elements.pdfCanvas.height = viewport.height;
        elements.pdfCanvas.width = viewport.width;
        
        // Render page
        const renderContext = {
            canvasContext: elements.pdfCanvas.getContext('2d'),
            viewport: viewport
        };
        
        await page.render(renderContext).promise;
        
        currentPage = pageNum;
        elements.currentPage.value = currentPage;
        updateControlButtons();
        updateZoomLevel();
        
    } catch (error) {
        console.error('Error rendering page:', error);
    } finally {
        isRendering = false;
    }
}

// ===================================
// Navigation Functions
// ===================================
function goToPage(pageNum) {
    if (pageNum < 1 || pageNum > totalPages || pageNum === currentPage) return;
    renderPage(pageNum);
}

function firstPage() {
    goToPage(1);
}

function prevPage() {
    goToPage(currentPage - 1);
}

function nextPage() {
    goToPage(currentPage + 1);
}

function lastPage() {
    goToPage(totalPages);
}

// ===================================
// Zoom Functions
// ===================================
function zoomIn() {
    if (fitMode === 'width') {
        fitMode = 'single';
        elements.singlePage.classList.add('active');
        elements.fitWidth.classList.remove('active');
    }
    scale = Math.min(scale + 0.25, 3.0);
    renderPage(currentPage);
}

function zoomOut() {
    scale = Math.max(scale - 0.25, 0.5);
    renderPage(currentPage);
}

function fitToWidth() {
    fitMode = fitMode === 'width' ? 'single' : 'width';
    
    if (fitMode === 'width') {
        elements.fitWidth.classList.add('active');
        elements.singlePage.classList.remove('active');
    } else {
        elements.fitWidth.classList.remove('active');
        elements.singlePage.classList.add('active');
        scale = 1.0;
    }
    
    renderPage(currentPage);
}

function updateZoomLevel() {
    elements.zoomLevel.textContent = Math.round(scale * 100) + '%';
}

// ===================================
// Fullscreen
// ===================================
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        elements.pdfViewer.requestFullscreen().catch(err => {
            console.error('Error attempting to enable fullscreen:', err);
        });
    } else {
        document.exitFullscreen();
    }
}

// ===================================
// UI Updates
// ===================================
function updateControlButtons() {
    elements.firstPage.disabled = currentPage === 1;
    elements.prevPage.disabled = currentPage === 1;
    elements.nextPage.disabled = currentPage === totalPages;
    elements.lastPage.disabled = currentPage === totalPages;
}

function showLoading() {
    elements.loading.style.display = 'flex';
    elements.error.style.display = 'none';
    elements.pdfCanvas.style.display = 'none';
}

function hideLoading() {
    elements.loading.style.display = 'none';
    elements.pdfCanvas.style.display = 'block';
}

function showError() {
    elements.loading.style.display = 'none';
    elements.error.style.display = 'flex';
}

// ===================================
// Chapter List
// ===================================
const chaptersEnglish = [
    { name: 'Cover Page', page: 1 },
    { name: 'Introduction', page: 2 },
    { name: 'Arabic Alphabet', page: 3 },
    { name: 'Letter Forms', page: 5 },
    { name: 'Vowel Marks (Harakat)', page: 8 },
    { name: 'Fatha (Zabar)', page: 9 },
    { name: 'Kasra (Zer)', page: 11 },
    { name: 'Damma (Pesh)', page: 13 },
    { name: 'Sukoon', page: 15 },
    { name: 'Shadda', page: 17 },
    { name: 'Double Vowels (Tanween)', page: 19 },
    { name: 'Fathatan', page: 20 },
    { name: 'Kasratan', page: 22 },
    { name: 'Dammatan', page: 24 },
    { name: 'Connecting Letters', page: 26 },
    { name: 'Word Formation', page: 30 },
    { name: 'Practice Words', page: 35 },
    { name: 'Short Sentences', page: 40 },
    { name: 'Tajweed Basics', page: 45 },
    { name: 'Pronunciation Rules', page: 48 },
    { name: 'Review Exercises', page: 52 },
    { name: 'Final Practice', page: 55 }
];

const chaptersUrdu = [
    { name: 'کور کا صفحہ', page: 1 },
    { name: 'تعارف', page: 2 },
    { name: 'عربی حروف تہجی', page: 3 },
    { name: 'حروف کی شکلیں', page: 5 },
    { name: 'حرکت کی علامتیں (حرکات)', page: 8 },
    { name: 'فتحہ (زبر)', page: 9 },
    { name: 'کسرہ (زیر)', page: 11 },
    { name: 'ضمہ (پیش)', page: 13 },
    { name: 'سکون', page: 15 },
    { name: 'شدہ', page: 17 },
    { name: 'دوہری حرکات (تنوین)', page: 19 },
    { name: 'فتحٹن', page: 20 },
    { name: 'کسرٹن', page: 22 },
    { name: 'ضمٹن', page: 24 },
    { name: 'حروف کو ملانا', page: 26 },
    { name: 'الفاظ کی تشکیل', page: 30 },
    { name: 'مشق کے الفاظ', page: 35 },
    { name: 'مختصر جملے', page: 40 },
    { name: 'تجوید کی بنیادی باتیں', page: 45 },
    { name: 'تلفظ کے قواعد', page: 48 },
    { name: 'جائزہ کی مشقیں', page: 52 },
    { name: 'حتمی مشق', page: 55 }
];

function generateChapterList() {
    const chapters = currentLang === 'en' ? chaptersEnglish : chaptersUrdu;
    
    elements.chapterList.innerHTML = '';
    
    chapters.forEach((chapter, index) => {
        const li = document.createElement('li');
        li.className = 'chapter-item';
        
        const link = document.createElement('a');
        link.className = 'chapter-link';
        link.textContent = `${index + 1}. ${chapter.name}`;
        link.setAttribute('data-page', chapter.page);
        
        // Apply Urdu styling if needed
        if (currentLang === 'ur') {
            link.style.fontFamily = "'Noto Nastaliq Urdu', 'Amiri', serif";
            link.style.direction = 'rtl';
        } else {
            link.style.fontFamily = "var(--font-primary)";
            link.style.direction = 'ltr';
        }
        
        link.addEventListener('click', () => {
            document.querySelectorAll('.chapter-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            goToPage(chapter.page);
            
            // Close mobile sidebar
            elements.sidebar.classList.remove('mobile-open');
        });
        
        li.appendChild(link);
        elements.chapterList.appendChild(li);
    });
}

// ===================================
// Language Toggle Functionality
// ===================================
function toggleLanguage() {
    currentLang = currentLang === 'en' ? 'ur' : 'en';
    
    // Update all translatable elements
    const translatableElements = document.querySelectorAll('[data-en][data-ur]');
    
    translatableElements.forEach(el => {
        const text = el.getAttribute(`data-${currentLang}`);
        
        if (currentLang === 'ur') {
            el.innerHTML = text;
            el.style.direction = 'rtl';
            el.style.fontFamily = "'Noto Nastaliq Urdu', 'Amiri', serif";
        } else {
            el.innerHTML = text;
            el.style.direction = 'ltr';
            el.style.fontFamily = "var(--font-primary)";
        }
    });
    
    // Update language toggle button text
    const langSpan = elements.langToggle.querySelector('span');
    if (currentLang === 'ur') {
        langSpan.textContent = 'English';
        langSpan.style.fontFamily = "var(--font-primary)";
    } else {
        langSpan.textContent = 'اردو';
        langSpan.style.fontFamily = "'Noto Nastaliq Urdu', 'Amiri', serif";
    }
    
    // Update html lang attribute
    document.documentElement.lang = currentLang === 'en' ? 'en' : 'ur';
    
    // Update body direction and font
    if (currentLang === 'ur') {
        document.body.style.direction = 'rtl';
        document.body.style.textAlign = 'right';
    } else {
        document.body.style.direction = 'ltr';
        document.body.style.textAlign = 'left';
    }
    
    // Save preference to localStorage
    localStorage.setItem('preferredLang', currentLang);
    
    // Regenerate chapter list with new language
    generateChapterList();
    
    console.log(`Language switched to: ${currentLang}`);
}

// ===================================
// Mobile Menu
// ===================================
function toggleMobileMenu() {
    const isActive = elements.mobileMenu.classList.toggle('active');
    elements.overlay.classList.toggle('active', isActive);
    document.body.style.overflow = isActive ? 'hidden' : '';
}

function closeMobileMenu() {
    elements.mobileMenu.classList.remove('active');
    elements.overlay.classList.remove('active');
    document.body.style.overflow = '';
}

// Close mobile menu when clicking overlay
if (elements.overlay) {
    elements.overlay.addEventListener('click', closeMobileMenu);
}

function toggleSidebar() {
    elements.sidebar.classList.toggle('mobile-open');
    
    // Rotate the toggle icon
    const icon = elements.sidebarToggle.querySelector('svg');
    if (elements.sidebar.classList.contains('mobile-open')) {
        icon.style.transform = 'rotate(180deg)';
    } else {
        icon.style.transform = 'rotate(0deg)';
    }
    icon.style.transition = 'transform 0.3s ease';
}

// ===================================
// Keyboard Navigation
// ===================================
function handleKeyboard(e) {
    // Don't handle if typing in input
    if (e.target.tagName === 'INPUT') return;
    
    switch(e.key) {
        case 'ArrowLeft':
        case 'PageUp':
            prevPage();
            e.preventDefault();
            break;
        case 'ArrowRight':
        case 'PageDown':
            nextPage();
            e.preventDefault();
            break;
        case 'Home':
            firstPage();
            e.preventDefault();
            break;
        case 'End':
            lastPage();
            e.preventDefault();
            break;
        case '+':
        case '=':
            zoomIn();
            e.preventDefault();
            break;
        case '-':
            zoomOut();
            e.preventDefault();
            break;
    }
}

// ===================================
// Scroll Effects
// ===================================
function handleScroll() {
    // Header shadow on scroll
    if (window.scrollY > 50) {
        elements.header.classList.add('scrolled');
    } else {
        elements.header.classList.remove('scrolled');
    }
}

// ===================================
// Smooth Scroll for Navigation
// ===================================
function setupSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                closeMobileMenu();
            }
        });
    });
}

// ===================================
// Chapter Cards Click Handler
// ===================================
function setupChapterCards() {
    const chapterCards = document.querySelectorAll('.chapter-card');
    
    chapterCards.forEach(card => {
        card.addEventListener('click', () => {
            const page = parseInt(card.getAttribute('data-page'));
            if (page && pdfDoc) {
                // Scroll to reader section
                document.getElementById('reader').scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                
                // Navigate to the page after a short delay
                setTimeout(() => {
                    goToPage(page);
                    
                    // Highlight the corresponding chapter in sidebar
                    document.querySelectorAll('.chapter-link').forEach(link => {
                        link.classList.remove('active');
                        if (parseInt(link.getAttribute('data-page')) === page) {
                            link.classList.add('active');
                        }
                    });
                }, 500);
            } else if (!pdfDoc) {
                showStatus('Please wait, PDF is loading...', 'error');
            }
        });
    });
}

// ===================================
// Event Listeners
// ===================================
function setupEventListeners() {
    // Page Navigation
    elements.firstPage.addEventListener('click', firstPage);
    elements.prevPage.addEventListener('click', prevPage);
    elements.nextPage.addEventListener('click', nextPage);
    elements.lastPage.addEventListener('click', lastPage);
    
    // Page Input
    elements.currentPage.addEventListener('change', (e) => {
        const page = parseInt(e.target.value);
        goToPage(page);
    });
    
    elements.currentPage.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const page = parseInt(e.target.value);
            goToPage(page);
            e.target.blur();
        }
    });
    
    // Zoom Controls
    elements.zoomIn.addEventListener('click', zoomIn);
    elements.zoomOut.addEventListener('click', zoomOut);
    elements.fitWidth.addEventListener('click', fitToWidth);
    elements.singlePage.addEventListener('click', () => {
        if (fitMode === 'width') {
            fitToWidth();
        }
    });
    
    // Fullscreen
    elements.fullscreen.addEventListener('click', toggleFullscreen);
    
    // Sidebar
    elements.sidebarToggle.addEventListener('click', toggleSidebar);
    
    // Sidebar header click to toggle on mobile
    const sidebarHeader = document.querySelector('.sidebar-header');
    if (sidebarHeader) {
        sidebarHeader.addEventListener('click', (e) => {
            // Only toggle on mobile view
            if (window.innerWidth <= 1024 && !e.target.closest('.sidebar-toggle')) {
                toggleSidebar();
            }
        });
    }
    
    // Mobile Menu
    elements.menuBtn.addEventListener('click', toggleMobileMenu);
    elements.closeMenuBtn.addEventListener('click', closeMobileMenu);
    
    // Language Toggle
    elements.langToggle.addEventListener('click', toggleLanguage);
    
    // Keyboard
    document.addEventListener('keydown', handleKeyboard);
    
    // Scroll
    window.addEventListener('scroll', handleScroll);
    
    // Window Resize
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            if (fitMode === 'width') {
                renderPage(currentPage);
            }
            // Re-render on mobile orientation change
            if (window.innerWidth <= 768 && fitMode !== 'width') {
                scale = Math.min(scale, 1.0);
                renderPage(currentPage);
            }
        }, 250);
    });
    
    // Touch gestures for mobile
    setupTouchGestures();
    
    // Smooth scroll
    setupSmoothScroll();
    
    // Chapter Cards
    setupChapterCards();
    
    // Load saved language preference
    loadSavedLanguage();
}

// ===================================
// Load Saved Language
// ===================================
function loadSavedLanguage() {
    const savedLang = localStorage.getItem('preferredLang') || 'en';
    if (savedLang === 'ur' && currentLang === 'en') {
        toggleLanguage();
    }
}

// ===================================
// Touch Gestures
// ===================================
let touchStartX = 0;
let touchEndX = 0;

function setupTouchGestures() {
    elements.pdfViewer.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    
    elements.pdfViewer.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });
}

function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartX - touchEndX;
    
    if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
            // Swipe left - next page
            nextPage();
        } else {
            // Swipe right - previous page
            prevPage();
        }
    }
}

// ===================================
// Initialize
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    loadPDF();
});

// ===================================
// Utility Functions
// ===================================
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

function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}
