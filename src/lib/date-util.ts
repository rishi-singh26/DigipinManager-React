export class DateUtils {
    static isoToDate(iso: string): string {
        try {
            return new Date(iso).toLocaleString();
        } catch {
            return iso;
        }
    }

    static formatISORelativeString(iso: string): string {
        try {
            const date = new Date(iso);
            return  this.formatRelativeString(date);
        } catch {
            return iso;
        }
    }

    static formatRelativeString(date: Date): string {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const yesterday = new Date(today);
        yesterday.setDate(today.getDate() - 1);

        const isSameDay = (d1: Date, d2: Date) =>
            d1.getFullYear() === d2.getFullYear() &&
            d1.getMonth() === d2.getMonth() &&
            d1.getDate() === d2.getDate();

        let formattedDate = "";

        if (isSameDay(date, today)) {
            // Today – no prefix
        } else if (isSameDay(date, yesterday)) {
            formattedDate = "Yesterday, ";
        } else {
            const day = date.getDate();
            const month = date.getMonth();
            const year = date.getFullYear();
            const currentYear = now.getFullYear();

            let suffix = "th";
            if (![11, 12, 13].includes(day % 100)) {
                switch (day % 10) {
                    case 1:
                        suffix = "st";
                        break;
                    case 2:
                        suffix = "nd";
                        break;
                    case 3:
                        suffix = "rd";
                        break;
                }
            }

            const monthStr = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][month];

            if (year === currentYear) {
                formattedDate = `${day}${suffix} ${monthStr}, `;
            } else {
                formattedDate = `${day}${suffix} ${monthStr} ${year}, `;
            }
        }

        // Detect if 24-hour format is used based on locale
        const locale = navigator.language || 'en-US';
        const timeFormatter = new Intl.DateTimeFormat(locale, {
            hour: 'numeric',
            minute: 'numeric'
        });

        const parts = timeFormatter.formatToParts(date);
        const uses24Hour = !parts.some(p => p.type === 'dayPeriod');

        const timeOptions: Intl.DateTimeFormatOptions = uses24Hour
            ? { hour: '2-digit', minute: '2-digit', hour12: false }
            : { hour: 'numeric', minute: '2-digit', hour12: true };

        const timeStr = new Intl.DateTimeFormat(locale, timeOptions).format(date);

        return `${formattedDate}${timeStr}`;
    }

    static dd_mmm_yyyy(date: Date): string {
        const day = date.getDate().toString().padStart(2, '0');
        const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][date.getMonth()];
        const year = date.getFullYear();
        return `${day} ${month} ${year}`;
    }
}
