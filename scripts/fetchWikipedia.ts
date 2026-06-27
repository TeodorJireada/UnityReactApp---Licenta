import fs from 'fs';
import path from 'path';

const inputPath = path.resolve('scripts/body_parts.json');
const outputPath = path.resolve('data/anatomy-descriptions.json');

const parts: string[] = JSON.parse(fs.readFileSync(inputPath, 'utf8'));

interface AnatomyDict {
    [key: string]: {
        description: string;
        url: string;
    }
}

let descriptions: AnatomyDict = {};
if (fs.existsSync(outputPath)) {
    try {
        descriptions = JSON.parse(fs.readFileSync(outputPath, 'utf8'));
    } catch (e) { }
}

async function fetchBatch(batch: string[]) {
    const titles = batch.map(encodeURIComponent).join('|');
    const url = `https://en.wikipedia.org/w/api.php?action=query&prop=extracts|info&inprop=url&exintro=1&explaintext=1&format=json&redirects=1&titles=${titles}`;

    try {
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'AnatomyApp/1.0 (https://github.com/example/anatomy; example@example.com) Node.js'
            }
        });

        if (!response.ok) {
            console.error(`HTTP Error: ${response.status} ${response.statusText}`);
            return;
        }

        const text = await response.text();

        try {
            const data = JSON.parse(text);
            const pages = data.query?.pages || {};
            const redirects = data.query?.redirects || [];
            const normalized = data.query?.normalized || [];

            for (const [pageId, page] of Object.entries(pages)) {
                if ((page as any).missing === "") continue;

                const extract = (page as any).extract;
                const fullUrl = (page as any).fullurl;

                if (extract) {
                    const title = (page as any).title;

                    const originalName = batch.find(p => {
                        let pLower = p.toLowerCase();
                        let tLower = title.toLowerCase();
                        if (pLower === tLower) return true;

                        const isRedirect = redirects.some((r: any) => r.from.toLowerCase() === pLower && r.to.toLowerCase() === tLower);
                        if (isRedirect) return true;

                        const isNormalized = normalized.some((n: any) => n.from.toLowerCase() === pLower && n.to.toLowerCase() === tLower);
                        return isNormalized;
                    });

                    if (originalName) {
                        descriptions[originalName] = {
                            description: extract.split('\n')[0].trim(),
                            url: fullUrl
                        };
                    }
                }
            }
        } catch (parseErr) {
            console.error("Failed to parse JSON. Response started with:", text.substring(0, 50));
        }
    } catch (err) {
        console.error("Failed to fetch batch:", err);
    }
}

async function run() {
    console.log(`Fetching Wikipedia data for ${parts.length} parts...`);
    const batchSize = 20;

    if (!fs.existsSync(path.dirname(outputPath))) {
        fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    }

    for (let i = 0; i < parts.length; i += batchSize) {
        const batch = parts.slice(i, i + batchSize);

        const allFetched = batch.every(p => descriptions[p] !== undefined);

        await fetchBatch(batch);
        console.log(`Progress: ${Math.min(i + batchSize, parts.length)} / ${parts.length}`);

        await new Promise(r => setTimeout(r, 1000));

        fs.writeFileSync(outputPath, JSON.stringify(descriptions, null, 2));
    }

    console.log(`Done! Saved ${Object.keys(descriptions).length} descriptions.`);
}

run();
