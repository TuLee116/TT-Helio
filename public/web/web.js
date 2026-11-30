// Website giới thiệu T&T Helio: menu điện thoại + gửi form báo giá
(() => {
  const $ = (s) => document.querySelector(s);

  $('#year').textContent = new Date().getFullYear();

  // Menu trên điện thoại
  const btn = $('.menu-btn'), nav = $('#site-nav');
  const setMenu = (open) => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); };
  btn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });

  // Form báo giá
  const form = $('#quote-form'), msg = $('#quote-msg');
  const show = (text, type) => { msg.textContent = text; msg.className = 'form-msg ' + (text ? type : ''); };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const errs = [];
    form.ho_ten.classList.toggle('invalid', !data.ho_ten.trim());
    if (!data.ho_ten.trim()) errs.push('Vui lòng nhập họ tên');
    const phoneOk = /^[0-9+().\s-]{8,20}$/.test(data.sdt.trim()) && data.sdt.replace(/\D/g, '').length >= 9;
    form.sdt.classList.toggle('invalid', !phoneOk);
    if (!phoneOk) errs.push('Số điện thoại không hợp lệ');
    const mailOk = !data.email.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim());
    form.email.classList.toggle('invalid', !mailOk);
    if (!mailOk) errs.push('Email không hợp lệ');
    if (errs.length) return show(errs.join('\n'), 'err');

    const submit = form.querySelector('[type=submit]');
    submit.disabled = true;
    show('Đang gửi...', 'ok');
    try {
      const res = await fetch('/api/public/bao-gia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'fetch' },
        body: JSON.stringify(data),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((body.errors || ['Không gửi được, vui lòng thử lại hoặc gọi hotline.']).join('\n'));
      form.reset();
      show('Cảm ơn bạn! T&T Helio đã nhận yêu cầu và sẽ liên hệ trong 24 giờ.', 'ok');
    } catch (err) {
      show(err.message === 'Failed to fetch' ? 'Mất kết nối mạng, vui lòng thử lại.' : err.message, 'err');
    } finally {
      submit.disabled = false;
    }
  });
})();
