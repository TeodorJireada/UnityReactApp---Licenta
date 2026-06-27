import fs from 'fs';
import path from 'path';

const prefabPath = path.resolve('../unity_new_ui_try1/Assets/AnatomyModels/body_ok.prefab');
const outputListPath = path.resolve('scripts/body_parts.json');

const content = fs.readFileSync(prefabPath, 'utf8');

const blocks = content.split('--- !u!');

const leafGameObjectIds = new Set<string>();
const allParts = new Map<string, string>();

for (const block of blocks) {
    if (block.startsWith('4 &')) {
        const goMatch = block.match(/m_GameObject: {fileID: (\d+)}/);
        if (goMatch) {
            const gameObjectId = goMatch[1];
            if (block.includes('m_Children: []')) {
                leafGameObjectIds.add(gameObjectId);
            }
        }
    } else if (block.startsWith('1 &')) {
        const idMatch = block.match(/^1 &(\d+)/);
        const nameMatch = block.match(/m_Name: (.*)/);
        if (idMatch && nameMatch) {
            allParts.set(idMatch[1], nameMatch[1].trim());
        }
    }
}

const parts = new Set<string>();

const exclusionPatterns = [
    / - arteries$/i,
    / - cartilages$/i,
    / - muscles$/i,
    / - nerves$/i,
    / - veins$/i,
    / - capsules, ligaments, fasciae$/i,
    / - synovia, bursae$/i,
    /^lower leg$/i,
    /^upper leg$/i,
    /^arm$/i,
    /^forearm$/i,
    /^GameObject$/i,
    /AR Default Plane/i,
    /^clav$/i,
    /^foot$/i,
    /^hand$/i,
    /^head$/i,
    /^neck$/i,
    /^spine dorsal$/i,
    /^spine torax$/i,
    /^tailbone$/i,
];

for (const [id, originalName] of allParts.entries()) {
    if (leafGameObjectIds.has(id)) {
        let name = originalName;
        name = name.replace(/\.[lr]$/i, '');
        name = name.replace(/_ok$/, '');
        name = name.replace(/_/g, ' ');
        name = name.replace(/[\u200B]/g, '');
        name = name.replace(/"/g, '');
        name = name.trim();

        const isExcluded = exclusionPatterns.some(pattern => pattern.test(name));

        if (name && !isExcluded) {
            parts.add(name);
        }
    }
}

const sortedParts = Array.from(parts).sort();
fs.writeFileSync(outputListPath, JSON.stringify(sortedParts, null, 2));

console.log(`Extracted ${sortedParts.length} unique LEAF body parts.`);
