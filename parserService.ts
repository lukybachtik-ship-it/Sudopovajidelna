import { MenuData, WeeklyMenuEntry, DayMenu, MenuItem } from '../types';
import { getWeekNumberAndYear } from '../utils/dateUtils';

const createSHA256Hash = async (input: string): Promise<string> => {
    const textAsBuffer = new TextEncoder().encode(input);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', textAsBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
};

const getWeekIdFromDateString = (dateString: string): string | null => {
    const yearMatch = dateString.match(/(\d{4})/);
    if (!yearMatch) return null;
    const year = parseInt(yearMatch[1], 10);

    const dateMatch = dateString.match(/(\d{1,2})\.\s*(\d{1,2})\./);
    
    if (dateMatch) {
        const day = parseInt(dateMatch[1], 10);
        const month = parseInt(dateMatch[2], 10) - 1; // Month is 0-indexed
        const date = new Date(year, month, day);

        const { weekNumber, year: weekYear } = getWeekNumberAndYear(date);
        const weekString = String(weekNumber).padStart(2, '0');
        return `${weekYear}-${weekString}`;
    }

    return null;
};

const parseMainCourse = (text: string): MenuItem | null => {
    const name = text.replace(/^\d+\.\s*/, '').trim();
    if (!name) return null;
    return { name };
};

const parseSoup = (text: string): MenuItem | null => {
    const name = text.replace(/^Polévka:\s*/i, '').trim();
    if (!name) return null;
    return { name };
};


export const parseMenuFromHtml = async (htmlContent: string): Promise<MenuData> => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlContent, 'text/html');

    // Use current week as default since the website doesn't display week numbers
    const { weekNumber, year } = getWeekNumberAndYear(new Date());
    let week_id = `${year}-${String(weekNumber).padStart(2, '0')}`;

    const weekly_menu: WeeklyMenuEntry[] = [];
    const dayNames = ['Pondělí', 'Úterý', 'Středa', 'Čtvrtek', 'Pátek'];

    // Find all tab titles (days of the week)
    const tabs = Array.from(doc.querySelectorAll('.e-n-tabs-heading .e-n-tab-title'));

    // Find all tab content sections
    const tabContents = Array.from(doc.querySelectorAll('.e-n-tabs-content > .e-con'));

    // Process each day
    for (let i = 0; i < tabs.length && i < tabContents.length; i++) {
        const tabText = tabs[i].textContent?.trim().toUpperCase() || '';

        // Find matching day name (case insensitive)
        const dayName = dayNames.find(day =>
            tabText.includes(day.toUpperCase()) || day.toUpperCase().includes(tabText)
        );

        if (!dayName) continue;

        const dayMenu: DayMenu = { main_courses: [], soups: [] };
        const contentSection = tabContents[i];

        // Check if closed
        const allText = contentSection.textContent?.toLowerCase() || '';
        if (allText.includes('zavřeno') || allText.includes('zavřená')) {
            dayMenu.notes = "ZAVŘENO";
            weekly_menu.push({ day_name: dayName, menu: dayMenu });
            continue;
        }

        // Find all tables in this day's content
        const tables = contentSection.querySelectorAll('table');

        for (const table of Array.from(tables)) {
            const rows = Array.from(table.querySelectorAll('tr'));

            for (const row of rows) {
                const cells = Array.from(row.querySelectorAll('td'));
                if (cells.length === 0) continue;

                // Get the text content from the row
                const rowText = row.textContent?.trim() || '';

                // Check if it's a soup
                if (rowText.toLowerCase().includes('polévka') ||
                    rowText.toLowerCase().startsWith('pol')) {
                    // Extract soup name (usually in the next cell or after colon)
                    const soupText = cells.length > 1 ?
                        cells[1].textContent?.trim() || '' :
                        rowText.replace(/polévka:?/i, '').trim();

                    if (soupText && soupText.length > 0) {
                        dayMenu.soups.push({ name: soupText });
                    }
                }
                // Check if it's a main course (numbered or has "hlavní" keyword)
                else if (rowText.match(/^\d+[\.\)]/) ||
                         rowText.toLowerCase().includes('hlavní')) {
                    // Extract course name
                    const courseText = rowText
                        .replace(/^\d+[\.\)]\s*/, '')
                        .replace(/hlavní chod:?/i, '')
                        .trim();

                    if (courseText && courseText.length > 2) {
                        dayMenu.main_courses.push({ name: courseText });
                    }
                }
            }
        }

        // Also check price list items (elementor-price-list)
        const priceItems = contentSection.querySelectorAll('.elementor-price-list-item');

        for (const item of Array.from(priceItems)) {
            const titleEl = item.querySelector('.elementor-price-list-title');
            const title = titleEl?.textContent?.trim() || '';

            if (!title || title.length < 2) continue;

            const lowerTitle = title.toLowerCase();

            if (lowerTitle.includes('polévka') || lowerTitle.startsWith('pol')) {
                const soupName = title.replace(/polévka:?/i, '').trim();
                if (soupName.length > 0 && !dayMenu.soups.some(s => s.name === soupName)) {
                    dayMenu.soups.push({ name: soupName });
                }
            } else {
                // Likely a main course
                const courseName = title.replace(/^\d+[\.\)]\s*/, '').trim();
                if (!dayMenu.main_courses.some(c => c.name === courseName)) {
                    dayMenu.main_courses.push({ name: courseName });
                }
            }
        }

        weekly_menu.push({ day_name: dayName, menu: dayMenu });
    }

    // Fallback: Try old parsing method if no menu was found
    if (weekly_menu.length === 0) {
        const elements = Array.from(doc.body.getElementsByTagName('p'));
        let currentDayMenu: DayMenu | null = null;

        for (const el of elements) {
            const elText = el.textContent?.trim() || '';
            if (!elText) continue;

            const dayNameMatch = dayNames.find(day => elText.startsWith(day));

            if (dayNameMatch) {
                currentDayMenu = { main_courses: [], soups: [] };
                weekly_menu.push({ day_name: dayNameMatch, menu: currentDayMenu });
            }

            if (currentDayMenu) {
                if (elText.toLowerCase().includes('zavřeno')) {
                    currentDayMenu.notes = "ZAVŘENO";
                    currentDayMenu.main_courses = [];
                    currentDayMenu.soups = [];
                } else if (elText.toLowerCase().startsWith('polévka:')) {
                    const soup = parseSoup(elText);
                    if (soup) {
                        currentDayMenu.soups.push(soup);
                    }
                } else if (elText.match(/^\d+\./)) {
                    const course = parseMainCourse(elText);
                    if (course) {
                        currentDayMenu.main_courses.push(course);
                    }
                }
            }
        }
    }

    return {
        canteen_name: 'Jídelna SUDOP',
        week_id: week_id,
        fetched_at: new Date().toISOString(),
        source_hash: await createSHA256Hash(htmlContent),
        packaging_fee_czk: 5,
        weekly_menu: weekly_menu,
    };
};