import { useCallback } from 'react';

export function useClipboard() {
    const copyTextToClipboard = useCallback((text: string) => {
        if (!navigator.clipboard) {
            fallbackCopyTextToClipboard(text);
            return;
        }
        navigator.clipboard.writeText(text).then(() => {
            //console.log('Text copied to clipboard successfully!');
        }).catch((err) => {
            console.error('Failed to copy text: ', err);
        });
    }, []);

    const fallbackCopyTextToClipboard = (text: string) => {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.top = '0';
        textArea.style.left = '0';
        textArea.style.position = 'fixed';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        try {
            const successful = document.execCommand('copy');
            if (successful) {
                //console.log('Fallback: Text copied to clipboard successfully!');
            } else {
                console.error('Fallback: Unable to copy text');
            }
        } catch (err) {
            console.error('Fallback: Error copying text: ', err);
        }

        document.body.removeChild(textArea);
    };

    return { copyTextToClipboard };
}
