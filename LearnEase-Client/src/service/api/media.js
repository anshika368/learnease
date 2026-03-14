const backendBaseUrl = import.meta.env.VITE_BACKEND_URL || '';

const resolveMediaUrl = (url) => {
    if (!url) {
        return '';
    }

    if (/^(https?:|blob:|data:)/i.test(url)) {
        return url;
    }

    const normalizedBaseUrl = backendBaseUrl.replace(/\/$/, '');
    const normalizedPath = url.startsWith('/') ? url : `/${url}`;

    return normalizedBaseUrl ? `${normalizedBaseUrl}${normalizedPath}` : url;
};

export {
    resolveMediaUrl,
};