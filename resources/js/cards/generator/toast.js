const TOAST_BASE = {
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    background: '#18181b',
    color: '#f4f4f5',
};

export function showToast({ icon = 'info', title, text, timer = 3000 }) {
    window.Swal?.fire({
        ...TOAST_BASE,
        icon,
        title,
        text,
        timer,
    });
}
