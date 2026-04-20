const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs-extra');
const path = require('path');
const puppeteer = require('puppeteer');

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static('public'));

/**
 * Helper function to generate PDF
 */
async function generatePDF(data, serialNumber, filePath) {
    const browser = await puppeteer.launch({
        headless: "new"
    });
    const page = await browser.newPage();

    const rollNo = `OSS-${1000 + serialNumber}`;

    // Read image and convert to Base64 for reliable PDF rendering
    let logoData = "";
    try {
        const logoPath = path.resolve(__dirname, 'public', 'logo.jpg');
        if (await fs.pathExists(logoPath)) {
            const buffer = await fs.readFile(logoPath);
            logoData = `data:image/jpeg;base64,${buffer.toString('base64')}`;
            console.log("PDF Generator: Logo loaded successfully from " + logoPath);
        } else {
            console.error("PDF Generator: Logo file NOT FOUND at " + logoPath);
        }
    } catch (e) {
        console.error("PDF Generator: Critical error reading logo:", e);
    }

    // HTML Content for the PDF (Full page A4)
    const content = `
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body { 
                font-family: 'Arial', Helvetica, sans-serif; 
                margin: 0; 
                padding: 30px; 
                color: #333;
                background-color: #fff;
            }
            .page-container {
                display: flex;
                flex-direction: column;
                height: 100%;
            }
            .section-header {
                text-align: center;
                border-bottom: 2px solid #001f3f;
                padding-bottom: 10px;
                margin-bottom: 20px;
            }
            .section-header h2 {
                margin: 0;
                color: #001f3f;
                text-transform: uppercase;
                letter-spacing: 2px;
            }
            
            /* --- TOP SECTION: FULL DETAILS --- */
            .details-section {
                margin-bottom: 50px;
                padding: 20px;
                border: 1px solid #eee;
                background-color: #fcfcfc;
            }
            .details-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 15px;
            }
            .detail-item {
                font-size: 13px;
                display: flex;
                border-bottom: 1px solid #eee;
                padding-bottom: 4px;
            }
            .detail-label {
                font-weight: bold;
                width: 140px;
                color: #555;
            }
            .detail-value {
                color: #000;
                flex: 1;
            }
            .full-row {
                grid-column: span 2;
            }

            .divider {
                border-top: 2px dashed #ccc;
                margin: 40px 0;
                position: relative;
            }
            .divider::after {
                content: '✂ Cut Here';
                position: absolute;
                top: -10px;
                right: 20px;
                background: white;
                padding: 0 10px;
                font-size: 10px;
                color: #999;
            }

            /* --- BOTTOM SECTION: ADMIT CARD --- */
            .admit-card-container {
                border: 4px solid #001f3f;
                padding: 2px;
                margin-top: auto;
            }
            .admit-card-inner {
                border: 1px solid #d4af37;
                padding: 20px;
                position: relative;
                overflow: hidden;
            }
            .watermark {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: 300px;
                height: 300px;
                background-image: url('${logoData}');
                background-size: contain;
                background-repeat: no-repeat;
                background-position: center;
                opacity: 0.1;
                z-index: 0;
            }
            .card-header {
                display: flex;
                justify-content: center;
                align-items: center;
                gap: 15px;
                margin-bottom: 20px;
                border-bottom: 2px solid #d4af37;
                padding-bottom: 10px;
            }
            .card-header h3 {
                margin: 0;
                color: #001f3f;
                font-size: 22px;
            }
            .card-title {
                text-align: center;
                font-weight: bold;
                font-size: 16px;
                margin-bottom: 20px;
                text-decoration: underline;
                letter-spacing: 2px;
            }
            .card-table {
                width: 100%;
                z-index: 1;
                position: relative;
            }
            .card-table td {
                padding: 8px;
                font-size: 14px;
            }
            .card-label {
                font-weight: bold;
                width: 150px;
            }
            .card-value {
                border-bottom: 1px solid #ddd;
                text-transform: uppercase;
            }
            .card-footer {
                margin-top: 30px;
                display: flex;
                justify-content: space-between;
                align-items: flex-end;
            }
            .sign-container {
                display: flex;
                justify-content: flex-end;
                margin-top: 20px;
            }
            .sign {
                border-top: 1.5px solid #000;
                width: 180px;
                text-align: center;
                font-size: 12px;
                padding-top: 8px;
                font-weight: bold;
            }
        </style>
    </head>
    <body>
        <div class="page-container">
            <!-- Admission Summary Section (Branded Header) -->
            <div style="display: flex; align-items: center; gap: 15px; border-bottom: 2px solid #001f3f; padding-bottom: 10px; margin-bottom: 10px;">
                <img src="${logoData}" style="width: 50px; height: 50px; object-fit: contain;">
                <div style="flex: 1;">
                    <h3 style="margin: 0; color: #001f3f; font-size: 18px;">OXFORD SECONDARY SCHOOL</h3>
                    <p style="margin: 0; font-size: 11px; color: #d4af37; text-transform: uppercase; font-weight: bold; letter-spacing: 0.5px;">Education for Excellence</p>
                    <p style="margin: 0; font-size: 10px; color: #444;">Butwal-08 Sukkhanagar Rupandehi | Ph: 071-531363</p>
                    <p style="margin: 0; font-size: 10px; color: #444;">oxfordsecondaryschool@gmail.com</p>
                </div>
                <div style="font-size: 10px; font-weight: bold; color: #999; border: 1px solid #999; padding: 2px 5px;">OFFICE RECORD</div>
            </div>
            
            <div style="text-align: center; margin-bottom: 15px;">
                <h2 style="margin: 0; font-size: 14px; text-decoration: underline; text-transform: uppercase; letter-spacing: 1px;">Admission Application Summary</h2>
            </div>

            
            <div class="details-section">
                <div class="details-grid">
                    <div class="detail-item"><span class="detail-label">Full Name:</span><span class="detail-value">${data.studentName}</span></div>
                    <div class="detail-item"><span class="detail-label">Class:</span><span class="detail-value">${data.className}</span></div>
                    <div class="detail-item"><span class="detail-label">Father's Name:</span><span class="detail-value">${data.fatherName}</span></div>
                    <div class="detail-item"><span class="detail-label">Mother's Name:</span><span class="detail-value">${data.motherName}</span></div>
                    <div class="detail-item"><span class="detail-label">Contact:</span><span class="detail-value">${data.contact}</span></div>
                    <div class="detail-item"><span class="detail-label">CGPA/Grade:</span><span class="detail-value">${data.cgpa}</span></div>
                    <div class="detail-item full-row"><span class="detail-label">Previous School:</span><span class="detail-value">${data.prevSchool}</span></div>
                    <div class="detail-item full-row"><span class="detail-label">Temp Address:</span><span class="detail-value">${data.tempAddress}</span></div>
                    <div class="detail-item full-row"><span class="detail-label">Perm Address:</span><span class="detail-value">${data.permAddress}</span></div>
                </div>
            </div>
            <div class="sign-container">
                <div class="sign">AUTHORIZED SIGNATURE</div>
            </div>

            <div class="divider"></div>

            <!-- Admit Card Section (Bottom) -->
            <div class="admit-card-container">
                <div class="admit-card-inner">
                    <div class="watermark"></div>
                    <div class="card-header">
                        ${logoData ? `<img src="${logoData}" style="width: 60px; height: 60px; display: block; object-fit: contain;">` : '<div style="width: 60px; height: 60px; border: 1px solid #ddd; display: flex; align-items: center; justify-content: center; font-size: 8px;">LOGO</div>'}
                        <div style="text-align: left;">
                            <h3 style="margin: 0; color: #001f3f; font-size: 20px;">OXFORD SECONDARY SCHOOL</h3>
                            <p style="margin: 0; font-size: 11px; color: #d4af37; text-transform: uppercase; letter-spacing: 1px; font-weight: bold;">Education for Excellence</p>
                            <p style="margin: 0; font-size: 10px; color: #444; font-weight: 500;">Butwal-08 Sukkhanagar Rupandehi | Ph: 071-531363</p>
                            <p style="margin: 0; font-size: 10px; color: #444; font-weight: 500;">oxfordsecondaryschool@gmail.com</p>
                        </div>
                    </div>
                    <div class="card-title">ENTRANCE ADMIT CARD</div>
                    
                    <table class="card-table">
                        <tr><td class="card-label">Name of Student:</td><td class="card-value">${data.studentName.toUpperCase()}</td></tr>
                        <tr><td class="card-label">Father's Name:</td><td class="card-value">${data.fatherName}</td></tr>
                        <tr><td class="card-label">Roll Number:</td><td class="card-value">${rollNo}</td></tr>
                        <tr><td class="card-label">Class Applied:</td><td class="card-value">${data.className}</td></tr>
                    </table>

                    <div class="sign-container">
                        <div class="sign">AUTHORIZED SIGNATURE</div>
                    </div>
                </div>
            </div>
        </div>
    </body>
    </html>
    `;

    await page.setContent(content, { waitUntil: 'networkidle0' });
    await page.pdf({
        path: filePath,
        format: 'A4',
        printBackground: true
    });

    await browser.close();
}

// Form Submission Route
app.post('/submit', async (req, res) => {
    try {
        const studentClass = req.body.className || 'Unknown';

        const classFolder = `Admissions/Class_${studentClass.replace(/\s+/g, '_')}`;
        const targetDir = path.join(__dirname, classFolder);
        await fs.ensureDir(targetDir);

        const files = await fs.readdir(targetDir);
        const pdfFiles = files.filter(file => file.endsWith('.pdf'));
        const serialNumber = pdfFiles.length + 1;

        const safeName = (req.body.studentName || 'unnamed').replace(/[^a-z0-9]/gi, '_').toLowerCase();
        const fileName = `${serialNumber}_${safeName}.pdf`;
        const filePath = path.join(targetDir, fileName);

        await generatePDF(req.body, serialNumber, filePath);

        res.status(200).json({
            message: 'Admission details processed and Admit Card generated!',
            fileName: fileName,
            path: classFolder
        });

    } catch (error) {
        console.error('PDF Generation Error:', error);
        res.status(500).json({ error: 'Failed to process application' });
    }
});

const os = require('os');

function getLocalIp() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return 'localhost';
}

app.listen(PORT, '0.0.0.0', () => {
    const networkIp = getLocalIp();
    console.log(`\x1b[32m%s\x1b[0m`, `\n🚀 School Admission System is active!`);
    console.log(`   - Local:    http://localhost:${PORT}`);
    console.log(`   - Network:  http://${networkIp}:${PORT}\n`);
    console.log(`Note: Ensure other devices are on the same Wi-Fi network.`);
});
