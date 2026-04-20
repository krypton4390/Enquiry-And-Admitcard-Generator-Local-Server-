const fs = require('fs-extra');
const path = require('path');

async function test() {
    try {
        const logoPath = path.join(__dirname, 'public', 'logo.jpg');
        console.log("Checking:", logoPath);
        const exists = await fs.pathExists(logoPath);
        console.log("Exists:", exists);
        if (exists) {
            const buffer = await fs.readFile(logoPath);
            const logoData = `data:image/jpeg;base64,${buffer.toString('base64')}`;
            console.log("Length:", logoData.length);
            console.log("Start:", logoData.substring(0, 50));
        }
    } catch (e) {
        console.error(e);
    }
}

test();
