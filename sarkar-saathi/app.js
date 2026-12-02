document.addEventListener('DOMContentLoaded', () => {
  /* ============================================================
     1. Accessibility & Theme Controls
     ============================================================ */
  const body = document.body;
  const btnDecrease = document.getElementById('btn-text-decrease');
  const btnNormal = document.getElementById('btn-text-normal');
  const btnIncrease = document.getElementById('btn-text-increase');
  const btnTheme = document.getElementById('btn-theme-toggle');

  const updateActiveTextBtn = (activeBtn) => {
    [btnDecrease, btnNormal, btnIncrease].forEach(b => b.classList.remove('active'));
    activeBtn.classList.add('active');
  };

  btnDecrease.addEventListener('click', () => {
    body.classList.remove('font-normal', 'font-large');
    body.classList.add('font-small');
    updateActiveTextBtn(btnDecrease);
  });

  btnNormal.addEventListener('click', () => {
    body.classList.remove('font-small', 'font-large');
    body.classList.add('font-normal');
    updateActiveTextBtn(btnNormal);
  });
  
  // Set normal as active initially
  btnNormal.classList.add('active');

  btnIncrease.addEventListener('click', () => {
    body.classList.remove('font-small', 'font-normal');
    body.classList.add('font-large');
    updateActiveTextBtn(btnIncrease);
  });

  btnTheme.addEventListener('click', () => {
    body.classList.toggle('theme-high-contrast');
    if (body.classList.contains('theme-high-contrast')) {
      btnTheme.classList.add('active');
    } else {
      btnTheme.classList.remove('active');
    }
  });

  /* ============================================================
     2. Search Functionality
     ============================================================ */
  const searchInput = document.getElementById('searchInput');
  const serviceItems = document.querySelectorAll('.service-item');
  const serviceGroups = document.querySelectorAll('.service-group');
  const noResults = document.getElementById('noResults');

  const performSearch = (query) => {
    const q = query.toLowerCase().trim();
    let anyVisible = false;

    // Filter items
    serviceItems.forEach(item => {
      const tags = item.getAttribute('data-tags') || '';
      const name = item.querySelector('.service-name').textContent.toLowerCase();
      
      if (name.includes(q) || tags.includes(q)) {
        item.style.display = 'block';
      } else {
        item.style.display = 'none';
      }
    });

    // Hide/Show groups based on visible items
    serviceGroups.forEach(group => {
      const visibleItems = Array.from(group.querySelectorAll('.service-item')).filter(
        item => item.style.display !== 'none'
      );
      if (visibleItems.length > 0) {
        group.style.display = 'block';
        anyVisible = true;
      } else {
        group.style.display = 'none';
      }
    });

    // Show no results placeholder
    if (!anyVisible && q.length > 0) {
      noResults.style.display = 'block';
    } else {
      noResults.style.display = 'none';
    }
  };

  searchInput.addEventListener('input', (e) => {
    performSearch(e.target.value);
  });

  /* ============================================================
     3. Voice Search (Web Speech API)
     ============================================================ */
  const voiceBtn = document.getElementById('voiceBtn');
  const voiceStatus = document.getElementById('voiceStatus');
  
  let recognition = null;
  if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRec();
    recognition.continuous = false;
    recognition.lang = 'en-IN'; // Indian English
    recognition.interimResults = false;

    recognition.onstart = () => {
      voiceBtn.classList.add('listening-pulse');
      voiceStatus.textContent = 'Listening... Speak now.';
      voiceStatus.classList.add('visible');
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      searchInput.value = transcript;
      voiceStatus.textContent = `Heard: "${transcript}"`;
      performSearch(transcript);
      
      setTimeout(() => {
        voiceStatus.classList.remove('visible');
      }, 3000);
    };

    recognition.onerror = (event) => {
      voiceStatus.textContent = 'Could not hear you. Please try again.';
      setTimeout(() => voiceStatus.classList.remove('visible'), 3000);
    };

    recognition.onend = () => {
      voiceBtn.classList.remove('listening-pulse');
    };
  } else {
    // Hide or disable voice button if not supported
    voiceBtn.style.display = 'none';
  }

  voiceBtn.addEventListener('click', () => {
    if (recognition) {
      recognition.start();
    }
  });

  /* ============================================================
     4. Simulated DigiLocker Modal Flow
     ============================================================ */
  const btnDigilocker = document.getElementById('btn-digilocker');
  const modal = document.getElementById('dlModal');
  const btnCloseModal = document.getElementById('btn-close-modal');
  
  const step1 = document.getElementById('dl-step-1');
  const step2 = document.getElementById('dl-step-2');
  const step3 = document.getElementById('dl-step-3');
  const step4 = document.getElementById('dl-step-4');

  const btnLogin = document.getElementById('btn-dl-login');
  const btnOtp = document.getElementById('btn-dl-otp');
  const btnAllow = document.getElementById('btn-dl-allow');
  const btnDeny = document.getElementById('btn-dl-deny');
  const btnFinish = document.getElementById('btn-dl-finish');

  const resetModal = () => {
    step1.classList.add('active');
    step2.classList.remove('active');
    step3.classList.remove('active');
    step4.classList.remove('active');
  };

  btnDigilocker.addEventListener('click', () => {
    resetModal();
    modal.classList.add('active');
  });

  btnCloseModal.addEventListener('click', () => {
    modal.classList.remove('active');
  });

  // Step transitions
  btnLogin.addEventListener('click', () => {
    step1.classList.remove('active');
    step2.classList.add('active');
  });

  btnOtp.addEventListener('click', () => {
    step2.classList.remove('active');
    step3.classList.add('active');
  });

  btnAllow.addEventListener('click', () => {
    step3.classList.remove('active');
    step4.classList.add('active');
  });

  btnDeny.addEventListener('click', () => {
    modal.classList.remove('active');
  });

  btnFinish.addEventListener('click', () => {
    modal.classList.remove('active');
    
    // Change DigiLocker button to show success state
    btnDigilocker.innerHTML = `
      <span class="material-icons-round" style="font-size:48px;">verified_user</span>
      <div class="dl-text">
        <h2>DigiLocker Connected</h2>
        <p>Aadhaar, PAN & Pension records linked.</p>
      </div>
      <span class="material-icons-round dl-arrow">check_circle</span>
    `;
    btnDigilocker.style.background = 'linear-gradient(135deg, var(--green) 0%, #16a34a 100%)';
  });
  /* ============================================================
     5. Universal Service Integration (Mock Data Fetching)
     ============================================================ */
  const serviceModal = document.getElementById('serviceModal');
  const btnCloseService = document.getElementById('btn-close-service');
  const srvLoading = document.getElementById('srv-loading');
  const srvResult = document.getElementById('srv-result');
  const srvTitleLoading = document.getElementById('srv-title-loading');
  const srvTitleResult = document.getElementById('srv-title-result');
  const srvIcon = document.getElementById('srv-icon');
  const btnSrvAction = document.getElementById('btn-srv-action');

  document.querySelectorAll('.service-item a').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault(); // Stop external redirect
      
      const serviceName = link.querySelector('.service-name').textContent;
      const iconText = link.querySelector('.material-icons-round:not(.external-icon)').textContent;
      
      // Setup loading state
      srvTitleLoading.textContent = `Connecting to ${serviceName}...`;
      srvLoading.style.display = 'block';
      srvResult.style.display = 'none';
      serviceModal.classList.add('active');
      
      // Simulate network request / integration
      setTimeout(() => {
        srvLoading.style.display = 'none';
        srvTitleResult.textContent = serviceName;
        srvIcon.textContent = iconText;
        srvResult.style.display = 'block';
      }, 2000);
    });
  });

  btnCloseService.addEventListener('click', () => {
    serviceModal.classList.remove('active');
  });

  btnSrvAction.addEventListener('click', () => {
    serviceModal.classList.remove('active');
    alert('This would open the official document securely inside Sarkar Saathi.');
  });

});
