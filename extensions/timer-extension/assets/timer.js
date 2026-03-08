(async function() {
  const container = document.getElementById('app-countdown-timer');
  if (!container) return;

  const shop = container.getAttribute('data-shop');
  const productId = container.getAttribute('data-product-id');
  const API_URL = `/apps/countdown/timer?shop=${shop}&productId=${productId}`;

  try {
    const response = await fetch(API_URL);
    if (!response.ok) return;

    const timerObj = await response.json();
    renderTimer(timerObj, container);
  } catch (error) {
    console.error("Timer load failed", error);
  }

  function renderTimer(timer, el) {
    el.style.backgroundColor = timer.config.backgroundColor;
    el.style.color = timer.config.textColor;

    let targetTime;
    if (timer.type === 'evergreen') {
      const storageKey = `timer_${timer._id}`;
      let start = localStorage.getItem(storageKey);
      if (!start) {
        start = new Date().getTime();
        localStorage.setItem(storageKey, start);
      }
  
      targetTime = parseInt(start) + (2 * 60 * 60 * 1000); 
    } else {
      targetTime = new Date(timer.endDate).getTime();
    }

    const titleEl = document.createElement('div');
    titleEl.innerText = timer.config.title;
    titleEl.style.marginRight = '15px';
    titleEl.style.fontWeight = 'bold';
    
    const countdownEl = document.createElement('div');
    countdownEl.style.display = 'flex';
    
    el.appendChild(titleEl);
    el.appendChild(countdownEl);

    function update() {
      const now = new Date().getTime();
      const distance = targetTime - now;

      if (distance < 0) {
        countdownEl.innerHTML = "EXPIRED";
        if (timer.type === 'evergreen') {
           // Optionally, clear localStorage to restart next time, or keep expired.
        }
        return;
      }

      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      if (distance < 15 * 60 * 1000) {
        el.classList.add('timer-urgent');
      }

      countdownEl.innerHTML = `
        <div class="timer-box"><span class="timer-value">${hours}</span><span class="timer-label">hrs</span></div> : 
        <div class="timer-box"><span class="timer-value">${minutes}</span><span class="timer-label">min</span></div> : 
        <div class="timer-box"><span class="timer-value">${seconds}</span><span class="timer-label">sec</span></div>
      `;
    }

    update();
    setInterval(update, 1000);
  }
})();
