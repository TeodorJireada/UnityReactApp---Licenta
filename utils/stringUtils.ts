export const truncateMiddle = (text: string, maxLength: number = 22) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    const charsToShow = maxLength - 3;
    const frontChars = Math.ceil(charsToShow / 2);
    const backChars = Math.floor(charsToShow / 2);
    return text.substring(0, frontChars) + '...' + text.substring(text.length - backChars);
};

export const formatPartName = (name: string) => {
    if (!name) return '';
    return name.replace(/\.r\b/gi, ' (Right)').replace(/\.l\b/gi, ' (Left)');
};

export const getCleanPartName = (name: string) => {
    if (!name) return '';
    let cleaned = name;
    cleaned = cleaned.replace(/\.[lr]$/i, '');
    cleaned = cleaned.replace(/_ok$/, '');
    cleaned = cleaned.replace(/_/g, ' ');
    cleaned = cleaned.replace(/[\u200B]/g, '');
    cleaned = cleaned.replace(/"/g, '');
    return cleaned.trim();
};
