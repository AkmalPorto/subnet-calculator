// --- LOGIC BARU: ANIMASI BOOT SEQUENCE ---
const bootMessages = [
    "BIOS Revision 1.0.4",
    "Loading Kernel 5.4.0-104-generic...",
    "[ OK ] Mounting File System",
    "[ OK ] Initializing IPv4 Protocols",
    "[ OK ] Starting Network Interfaces",
    "[ OK ] Loading Subnetting Modules",
    "Establishing Secure Connection to Router...",
    "SYSTEM READY."
];

window.onload = function() {
    let bootScreen = document.getElementById('bootScreen');
    let appScreen = document.getElementById('appScreen');
    let delay = 0;

    bootMessages.forEach((msg, index) => {
        setTimeout(() => {
            let p = document.createElement('p');
            p.className = 'boot-text';
            p.innerText = msg;
            bootScreen.appendChild(p);

            // Kalau pesannya udah yang paling terakhir
            if (index === bootMessages.length - 1) {
                let pressKey = document.createElement('p');
                pressKey.className = 'boot-text blink';
                pressKey.innerText = "> PRESS ANY KEY OR CLICK TO CONTINUE _";
                bootScreen.appendChild(pressKey);

                // Fungsi buat ngilangin layar boot dan nampilin kalkulator
                const enterSystem = () => {
                    bootScreen.style.display = 'none';
                    appScreen.style.display = 'block';
                    document.removeEventListener('keydown', enterSystem);
                    document.removeEventListener('click', enterSystem);
                };

                // Nunggu user nge-klik atau mencet keyboard
                document.addEventListener('keydown', enterSystem);
                document.addEventListener('click', enterSystem);
            }
        }, delay);
        
        // Random delay biar berasa kayak loading beneran (antara 200ms - 800ms)
        delay += Math.floor(Math.random() * 600) + 200; 
    });
};

// --- LOGIC LAMA: Kalkulator ---
// Variabel global buat nampung antrian ngetik
let typingTimeouts = [];

function calculateSubnet() {
    const ip = document.getElementById('ipAddress').value;
    const prefix = parseInt(document.getElementById('prefix').value);

    // 1. Validasi Input
    if (!ip || isNaN(prefix) || prefix < 1 || prefix > 32) {
        alert("Woi, masukin IP dan Prefix yang bener dong!");
        return;
    }

    const ipOctets = ip.split('.').map(Number);
    if (ipOctets.length !== 4 || ipOctets.some(octet => isNaN(octet) || octet < 0 || octet > 255)) {
        alert("Format IP Address ngaco nih!");
        return;
    }

    // 2. Logic Deteksi Kelas & Tipe
    let firstOctet = ipOctets[0];
    let secondOctet = ipOctets[1];
    let ipClass = "Unknown";
    let ipType = "Public"; 

    if (firstOctet >= 1 && firstOctet <= 126) ipClass = "Class A";
    else if (firstOctet === 127) ipClass = "Loopback";
    else if (firstOctet >= 128 && firstOctet <= 191) ipClass = "Class B";
    else if (firstOctet >= 192 && firstOctet <= 223) ipClass = "Class C";
    else if (firstOctet >= 224 && firstOctet <= 239) ipClass = "Class D (Multicast)";
    else if (firstOctet >= 240 && firstOctet <= 255) ipClass = "Class E (Experimental)";

    if (firstOctet === 10) ipType = "Private";
    else if (firstOctet === 172 && secondOctet >= 16 && secondOctet <= 31) ipType = "Private";
    else if (firstOctet === 192 && secondOctet === 168) ipType = "Private";
    else if (firstOctet === 127) ipType = "Loopback";
    else if (firstOctet === 169 && secondOctet === 254) ipType = "APIPA / Link-Local";
    else if (firstOctet >= 224) ipType = "Reserved";

    // 3. Logic Ngitung Host & IP
    const totalHosts = Math.pow(2, (32 - prefix));
    const usableHosts = totalHosts > 2 ? totalHosts - 2 : 0;

    let maskBinary = "".padStart(prefix, "1").padEnd(32, "0");
    let maskOctets = [];
    for (let i = 0; i < 32; i += 8) maskOctets.push(parseInt(maskBinary.substring(i, i + 8), 2)); 

    let networkOctets = [];
    for (let i = 0; i < 4; i++) networkOctets.push(ipOctets[i] & maskOctets[i]); 

    let broadcastOctets = [];
    for (let i = 0; i < 4; i++) broadcastOctets.push(networkOctets[i] | (255 - maskOctets[i])); 

    let usableRange = "-";
    if (prefix <= 30) {
        let firstHost = [...networkOctets];
        firstHost[3] += 1;
        let lastHost = [...broadcastOctets];
        lastHost[3] -= 1;
        usableRange = `${firstHost.join('.')} - ${lastHost.join('.')}`;
    } else if (prefix === 31) {
        usableRange = `${networkOctets.join('.')} - ${broadcastOctets.join('.')} (Point-to-Point)`;
    } else if (prefix === 32) {
        usableRange = `${ipOctets.join('.')} (Single Host)`;
    }

    // 4. ANIMASI TYPING TERMINAL
    const resultsData = [
        { id: 'resClass', text: ipClass },
        { id: 'resType', text: ipType },
        { id: 'resMask', text: maskOctets.join('.') },
        { id: 'resNet', text: networkOctets.join('.') },
        { id: 'resBc', text: broadcastOctets.join('.') },
        { id: 'resHosts', text: usableHosts.toString() },
        { id: 'resRange', text: usableRange }
    ];

    document.getElementById('output').style.display = "block";
    resultsData.forEach(item => document.getElementById(item.id).innerText = "");

    typingTimeouts.forEach(clearTimeout);
    typingTimeouts = [];

    let currentDelay = 0;
    
    resultsData.forEach(item => {
        let textArray = item.text.split('');
        
        textArray.forEach(char => {
            let timeout = setTimeout(() => {
                document.getElementById(item.id).innerHTML += char;
            }, currentDelay);
            
            typingTimeouts.push(timeout);
            currentDelay += 30; 
        });
        
        currentDelay += 200; 
    });
}