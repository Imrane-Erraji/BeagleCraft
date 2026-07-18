  const loginBtn = document.getElementById("login-btn")
  const nextBtn = document.getElementById("next-btn")
  const verifyBrn = document.getElementById("verify-btn")

  const loginDescCrad = document.querySelector(".login-desc-wrapper")
  const userNameCard = document.querySelector(".login-card-form")
  const verifyLoginCard = document.querySelector(".verify-card-form")

  userNameCard.style.display = "none"
  verifyLoginCard.style.display = "none"
  
  loginBtn.addEventListener("click", ()=>{
    userNameCard.style.display = "flex"
    loginDescCrad.style.display = "none"
  })
  nextBtn.addEventListener("click", ()=>{
    userNameCard.style.display = "none"
    verifyLoginCard.style.display = "flex"
  })
  
  
  const row = document.getElementById('codeRow');
  const inputs = Array.from(row.querySelectorAll('.code-box'));

 
  function getCode() {
    return inputs.map(i => i.value).join('');
  }
 
  function checkComplete() {
    const code = getCode();
    if (code.length === inputs.length && !code.includes('')) {
      onComplete(code);
    }
  }
 
  function updateFilledState(input) {
    input.classList.toggle('filled', input.value !== '');
  }
 
  inputs.forEach((input, index) => {
    input.addEventListener('input', (e) => {
      const digit = e.target.value.replace(/\D/g, '').slice(-1);
      input.value = digit;
      updateFilledState(input);
 
      if (digit && index < inputs.length - 1) {
        inputs[index + 1].focus();
      }
      checkComplete();
    });
 
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace') {
        if (input.value) {
          input.value = '';
          updateFilledState(input);
        } else if (index > 0) {
          inputs[index - 1].value = '';
          updateFilledState(inputs[index - 1]);
          inputs[index - 1].focus();
        }
        e.preventDefault();
      } else if (e.key === 'ArrowLeft' && index > 0) {
        e.preventDefault();
        inputs[index - 1].focus();
      } else if (e.key === 'ArrowRight' && index < inputs.length - 1) {
        e.preventDefault();
        inputs[index + 1].focus();
      }
    });
 
    input.addEventListener('focus', () => input.select());
 
    input.addEventListener('paste', (e) => {
      e.preventDefault();
      const pasted = (e.clipboardData || window.clipboardData)
        .getData('text')
        .replace(/\D/g, '')
        .slice(0, inputs.length);
 
      if (!pasted) return;
 
      inputs.forEach((inp, i) => {
        inp.value = pasted[i] || '';
        updateFilledState(inp);
      });
 
      const nextIndex = pasted.length < inputs.length ? pasted.length : inputs.length - 1;
      inputs[nextIndex].focus();
      checkComplete();
    });
  });
 
  clearBtn.addEventListener('click', () => {
    inputs.forEach(inp => {
      inp.value = '';
      inp.classList.remove('filled', 'error');
    });
    inputs[0].focus();
  });
 