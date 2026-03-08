document.addEventListener('DOMContentLoaded', () => {

  // --- Filtering Tabs Logic (Existing) ---
  const tabBtns = document.querySelectorAll('.tab');
  const petCards = document.querySelectorAll('.card');

  if (tabBtns.length > 0) {
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');
        petCards.forEach(card => {
          if (filter === 'all' || card.getAttribute('data-category') === filter) {
            card.style.display = 'flex';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  // --- Accordion FAQ Logic (Existing) ---
  const accordionHeaders = document.querySelectorAll('.accordion-header');
  accordionHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      const content = header.nextElementSibling;
      const isActive = item.classList.contains('active');
      if (isActive) {
        item.classList.remove('active');
        content.style.maxHeight = null;
      } else {
        item.classList.add('active');
        content.style.maxHeight = content.scrollHeight + "px";
      }
    });
  });

  // --- Modal & Form Submission Logic (Existing) ---
  const adoptBtns = document.querySelectorAll('.btn-adopt');
  const modalOverlay = document.getElementById('adoption-modal');
  const modalCloses = document.querySelectorAll('#close-modal, #cancel-modal');
  const submitBtn = document.getElementById('submit-form');
  const formSection = document.getElementById('adopt-form');
  const successMsg = document.getElementById('success-message');
  const petNameSpan = document.getElementById('adopt-pet-name');

  adoptBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const petName = btn.getAttribute('data-name');
      petNameSpan.textContent = petName;
      formSection.style.display = 'block';
      successMsg.style.display = 'none';
      submitBtn.style.display = 'inline-flex';
      submitBtn.classList.remove('loading');
      modalOverlay.classList.add('active');
    });
  });

  const closeModal = () => modalOverlay.classList.remove('active');
  modalOverlay.addEventListener('click', (e) => { if (e.target === modalOverlay) closeModal(); });
  modalCloses.forEach(btn => btn.addEventListener('click', closeModal));

  if (submitBtn) {
    submitBtn.addEventListener('click', (e) => {
      e.preventDefault();
      submitBtn.classList.add('loading');
      setTimeout(() => {
        submitBtn.style.display = 'none';
        formSection.style.display = 'none';
        successMsg.style.display = 'flex';
        setTimeout(() => {
          closeModal();
          showToast(`Application for ${petNameSpan.textContent} submitted successfully!`);
        }, 3000);
      }, 1500);
    });
  }

  // --- Dropdown Logic ---
  const dropdowns = document.querySelectorAll('.dropdown');
  dropdowns.forEach(dropdown => {
    const trigger = dropdown.querySelector('.dropdown-trigger');
    if (trigger) {
      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isActive = dropdown.classList.contains('active');
        dropdowns.forEach(d => d.classList.remove('active'));
        if (!isActive) dropdown.classList.add('active');
      });
    }
  });

  window.addEventListener('click', () => {
    dropdowns.forEach(d => d.classList.remove('active'));
  });

  // --- Toast Logic ---
  const toastContainer = document.getElementById('toast-container');
  const showToast = (message, type = 'success') => {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        ${type === 'success' 
          ? '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>' 
          : '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>'}
      </svg>
      <span>${message}</span>
    `;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('hide');
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  };

  // --- Search Filtering Logic ---
  const searchInput = document.getElementById('pet-search');
  const emptyState = document.getElementById('search-empty');
  const clearSearchBtn = document.getElementById('clear-search');

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const term = e.target.value.toLowerCase().trim();
      let hasResults = false;

      petCards.forEach(card => {
        const name = card.querySelector('.card-title')?.textContent.toLowerCase() || '';
        const subtitle = card.querySelector('.card-subtitle')?.textContent.toLowerCase() || '';
        
        if (name.includes(term) || subtitle.includes(term)) {
          card.style.display = 'flex';
          hasResults = true;
        } else {
          card.style.display = 'none';
        }
      });

      if (emptyState) {
        emptyState.style.display = hasResults ? 'none' : 'block';
      }
    });
  }

  if (clearSearchBtn) {
    clearSearchBtn.addEventListener('click', () => {
      searchInput.value = '';
      searchInput.dispatchEvent(new Event('input'));
    });
  }

  // --- Scroll Top Logic ---
  const scrollTopBtn = document.getElementById('scroll-top');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      scrollTopBtn.classList.add('visible');
    } else {
      scrollTopBtn.classList.remove('visible');
    }
  });

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* =========================================================================
     INSPECTOR MODE LOGIC
     ========================================================================= */
  
  const inspectorCheckbox = document.getElementById('inspector-checkbox');
  const inspectorToolbar = document.getElementById('inspector-toggle-btn');
  const popover = document.getElementById('inspector-popover');
  const popoverTitle = document.getElementById('popover-title');
  const popoverDesc = document.getElementById('popover-desc');
  
  // Find all components tagged for inspection
  const inspectables = document.querySelectorAll('[data-inspect]');
  
  // --- New Integrated Inspector Logic ---
  let isInspectorEnabled = false;
  let currentInspectedElement = null;

  const updatePopover = (el) => {
    popoverTitle.textContent = el.getAttribute('data-inspect');
    popoverDesc.textContent = el.getAttribute('data-inspect-desc');
    
    // Add Wikipedia Link
    const wikiUrl = el.getAttribute('data-inspect-wiki');
    const existingLink = popover.querySelector('.popover-wiki-link');
    if (existingLink) existingLink.remove();
    
    if (wikiUrl) {
      const link = document.createElement('a');
      link.href = wikiUrl;
      link.target = '_blank';
      link.className = 'popover-wiki-link';
      link.innerHTML = `Learn More <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>`;
      popover.appendChild(link);
    }
    
    popover.classList.add('visible');

    // --- Dynamic Positioning ---
    const rect = el.getBoundingClientRect();
    const popoverRect = popover.getBoundingClientRect();
    
    // Vertical positioning: Prefer above, fallback to below
    let top = rect.top - popoverRect.height - 15;
    if (top < 15) top = rect.bottom + 15;
    
    // Horizontal positioning: Center on element, bounded by viewport
    let left = rect.left + (rect.width / 2) - (popoverRect.width / 2);
    left = Math.max(15, Math.min(left, window.innerWidth - popoverRect.width - 15));
    
    popover.style.left = `${left}px`;
    popover.style.top = `${top}px`;
  };

  const clearHighlight = () => {
    if (currentInspectedElement) {
      currentInspectedElement.classList.remove('inspect-highlight');
      currentInspectedElement = null;
    }
    popover.classList.remove('visible');
  };

  window.addEventListener('mousemove', (e) => {
    if (!isInspectorEnabled) return;

    // --- Interaction Guard ---
    // If hovering the popover itself, do nothing (keep it active)
    if (popover.contains(e.target)) return;

    // 2. Handle Component Inspection (Innermost win)
    const target = e.target.closest('[data-inspect]');
    
    if (target) {
      if (currentInspectedElement !== target) {
        if (currentInspectedElement) currentInspectedElement.classList.remove('inspect-highlight');
        currentInspectedElement = target;
        currentInspectedElement.classList.add('inspect-highlight');
        updatePopover(currentInspectedElement);
      }
    } else {
      clearHighlight();
    }
  });

  // Turn inspector mode ON/OFF
  inspectorCheckbox.addEventListener('change', (e) => {
    isInspectorEnabled = e.target.checked;
    
    if (isInspectorEnabled) {
      inspectorToolbar.classList.add('active');
      document.body.style.cursor = 'default';
    } else {
      inspectorToolbar.classList.remove('active');
      clearHighlight();
    }
  });

});
