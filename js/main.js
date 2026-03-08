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
        setTimeout(() => closeModal(), 3000);
      }, 1500);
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
    popover.classList.add('visible');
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

    // 1. Handle Popover Positioning
    const x = e.clientX + 15;
    const y = e.clientY + 15;
    const bounds = popover.getBoundingClientRect();
    const finalX = (x + bounds.width > window.innerWidth) ? window.innerWidth - bounds.width - 20 : x;
    const finalY = (y + bounds.height > window.innerHeight) ? window.innerHeight - bounds.height - 20 : y;

    popover.style.left = `${finalX}px`;
    popover.style.top = `${finalY}px`;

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
