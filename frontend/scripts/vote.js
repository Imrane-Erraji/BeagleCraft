document.querySelectorAll('.vote-link').forEach(item => {
  item.addEventListener('click', function() {
    const targetPage = this.getAttribute('data-link');
    if (targetPage){
      window.open(targetPage, '_blank');
    }
  });
});
