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
    } catch (e) {}
}

const generalizations = [
    { regex: /\bmetacarpal\b/i, query: "Metacarpal bones" },
    { regex: /\blumbar vertebrae\b/i, query: "Lumbar vertebrae" },
    { regex: /\bthoracic vertebrae\b/i, query: "Thoracic vertebrae" },
    { regex: /\bcervical vertebrae\b/i, query: "Cervical vertebrae" },
    { regex: /\bmetatarsal\b/i, query: "Metatarsal bones" },
    { regex: /\bphalanx\b|\bphalanges\b/i, query: "Phalanx bone" },
    { regex: /\brib\b/i, query: "Rib" },
    { regex: /\binterossei\b|\binterosseus\b/i, query: "Interosseous muscles" },
    { regex: /\blumbrical\b/i, query: "Lumbricals" },
    { regex: /\bannulus fibrosus\b/i, query: "Anulus fibrosus" },
    { regex: /\bnucleus pulposus\b/i, query: "Nucleus pulposus" },
    { regex: /\bart cart\b|\barticular cartilage\b/i, query: "Articular cartilage" },
    { regex: /\bmeniscus\b/i, query: "Meniscus (anatomy)" },
    { regex: /\bcostal cart\b/i, query: "Costal cartilage" },
    { regex: /\bsesamoid\b/i, query: "Sesamoid bone" },
    { regex: /\bcarpal\b/i, query: "Carpal bones" },
    { regex: /\btooth\b|\bteeth\b|\bincisor\b|\bmolar\b/i, query: "Human tooth" },
    // Nerves
    { regex: /\bschiatic\b/i, query: "Sciatic nerve" },
    { regex: /\bgenitofemoral\b/i, query: "Genitofemoral nerve" },
    { regex: /\biliohypogastric\b|\biliohypogaticus\b/i, query: "Iliohypogastric nerve" },
    { regex: /\bobturator nerve\b/i, query: "Obturator nerve" },
    { regex: /\bfemoral nerve\b|\bfemoralis nerve\b/i, query: "Femoral nerve" },
    { regex: /\baxillary nerve\b/i, query: "Axillary nerve" },
    { regex: /\bplantar nerve\b/i, query: "Plantar nerve" },
    { regex: /\bfibular nerve\b/i, query: "Fibular nerve" },
    { regex: /\bposterior cutaneous nerve\b/i, query: "Posterior cutaneous nerve of thigh" },
    { regex: /\bsaphenous\b/i, query: "Saphenous nerve" },
    { regex: /\bcalcaneal nerve\b|\bcalcaneal branches\b/i, query: "Calcaneal nerves" },
    { regex: /\bsural n\b/i, query: "Sural nerve" },
    { regex: /\blateral femoral cuteneous\b|\blateral femoral cutaneous\b/i, query: "Lateral cutaneous nerve of thigh" },
    { regex: /\btibial nerve\b/i, query: "Tibial nerve" },
    { regex: /\bmedian nerve\b/i, query: "Median nerve" },
    { regex: /\bmusculocutaneus\b|\bmusculocutaneous\b/i, query: "Musculocutaneous nerve" },
    { regex: /\bradial nerve\b/i, query: "Radial nerve" },
    { regex: /\bclunial nerve\b|\bclunial br\b/i, query: "Clunial nerves" },
    { regex: /\bulnar nerve\b/i, query: "Ulnar nerve" },
];

const neededQueries = new Map<string, string[]>(); // Map<query, originalNames[]>

for (const part of parts) {
    if (!descriptions[part]) {
        for (const gen of generalizations) {
            if (gen.regex.test(part)) {
                if (!neededQueries.has(gen.query)) {
                    neededQueries.set(gen.query, []);
                }
                neededQueries.get(gen.query)!.push(part);
                break; // Stop at first match
            }
        }
    }
}

const queriesToFetch = Array.from(neededQueries.keys());
console.log(`Found ${queriesToFetch.length} generic queries covering ${Array.from(neededQueries.values()).flat().length} unmapped parts.`);

async function run() {
    const batchSize = 20;
    
    for (let i = 0; i < queriesToFetch.length; i += batchSize) {
        const batch = queriesToFetch.slice(i, i + batchSize);
        const titles = batch.map(encodeURIComponent).join('|');
        const url = `https://en.wikipedia.org/w/api.php?action=query&prop=extracts|info&inprop=url&exintro=1&explaintext=1&format=json&redirects=1&titles=${titles}`;
        
        try {
            const response = await fetch(url, {
                headers: { 'User-Agent': 'AnatomyApp/1.0 Node.js' }
            });
            const data = await response.json();
            const pages = data.query?.pages || {};
            const redirects = data.query?.redirects || [];
            const normalized = data.query?.normalized || [];
            
            for (const [pageId, page] of Object.entries(pages)) {
                if ((page as any).missing === "") continue;
                const extract = (page as any).extract;
                const fullUrl = (page as any).fullurl;
                
                if (extract) {
                    const title = (page as any).title;
                    
                    const queryName = batch.find(q => {
                        let qLower = q.toLowerCase();
                        let tLower = title.toLowerCase();
                        if (qLower === tLower) return true;
                        if (redirects.some((r: any) => r.from.toLowerCase() === qLower && r.to.toLowerCase() === tLower)) return true;
                        if (normalized.some((n: any) => n.from.toLowerCase() === qLower && n.to.toLowerCase() === tLower)) return true;
                        return false;
                    });
                    
                    if (queryName) {
                        const origParts = neededQueries.get(queryName) || [];
                        for (const part of origParts) {
                            descriptions[part] = {
                                description: extract.split('\n')[0].trim(),
                                url: fullUrl
                            };
                        }
                    }
                }
            }
        } catch (err) {
            console.error("Failed to fetch batch:", err);
        }
        
        await new Promise(r => setTimeout(r, 1000));
        fs.writeFileSync(outputPath, JSON.stringify(descriptions, null, 2));
    }
    
    console.log(`Done generalizing! Saved ${Object.keys(descriptions).length} total descriptions.`);
}

run();
