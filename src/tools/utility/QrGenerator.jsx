import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { QrCode, Download, Copy, Printer, Check, Info } from 'lucide-react';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/registry';

export default function QrGenerator() {
  const tool = TOOLS.find(t => t.id === 'qr-code-generator');
  
  // Tabs: url, text, wifi, email, phone, whatsapp, vcard, location
  const [activeTab, setActiveTab] = useState('url');
  
  // Input fields state
  const [url, setUrl] = useState('https://albedo3.com');
  const [text, setText] = useState('Hello from AlbedO.3!');
  
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPassword, setWifiPassword] = useState('');
  const [wifiEncryption, setWifiEncryption] = useState('WPA');
  
  const [emailTo, setEmailTo] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  
  const [phone, setPhone] = useState('');
  
  const [waPhone, setWaPhone] = useState('');
  const [waMessage, setWaMessage] = useState('');
  
  const [vFirstName, setVFirstName] = useState('');
  const [vLastName, setVLastName] = useState('');
  const [vOrg, setVOrg] = useState('');
  const [vPhone, setVPhone] = useState('');
  const [vEmail, setVEmail] = useState('');
  const [vUrl, setVUrl] = useState('');
  
  const [locLat, setLocLat] = useState('');
  const [locLng, setLocLng] = useState('');

  // Customize Options
  const [size, setSize] = useState(300);
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [margin, setMargin] = useState(4);

  // Result state
  const [qrUrl, setQrUrl] = useState('');
  const [qrSvg, setQrSvg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef(null);

  // Parse active payload based on active tab
  const getPayload = () => {
    switch (activeTab) {
      case 'url':
        if (!url.trim()) throw new Error('Please enter a URL');
        // Prepend protocol if missing and it looks like a domain
        let formattedUrl = url.trim();
        if (!/^https?:\/\//i.test(formattedUrl)) {
          formattedUrl = 'https://' + formattedUrl;
        }
        return formattedUrl;
      case 'text':
        if (!text.trim()) throw new Error('Please enter some text');
        return text;
      case 'wifi':
        if (!wifiSsid.trim()) throw new Error('SSID / Network Name is required');
        // WIFI:S:SSID;T:WPA;P:PASSWORD;;
        return `WIFI:S:${wifiSsid};T:${wifiEncryption};P:${wifiPassword};;`;
      case 'email':
        if (!emailTo.trim()) throw new Error('Recipient email is required');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTo.trim())) throw new Error('Invalid email address');
        const subject = encodeURIComponent(emailSubject);
        const body = encodeURIComponent(emailBody);
        return `mailto:${emailTo.trim()}?subject=${subject}&body=${body}`;
      case 'phone':
        if (!phone.trim()) throw new Error('Phone number is required');
        return `tel:${phone.trim()}`;
      case 'whatsapp':
        if (!waPhone.trim()) throw new Error('Phone number is required');
        const cleanPhone = waPhone.replace(/[^\d+]/g, '');
        const msg = encodeURIComponent(waMessage);
        return `https://wa.me/${cleanPhone}${msg ? '?text=' + msg : ''}`;
      case 'vcard':
        if (!vFirstName.trim() && !vLastName.trim()) throw new Error('At least name is required');
        return [
          'BEGIN:VCARD',
          'VERSION:3.0',
          `N:${vLastName.trim()};${vFirstName.trim()};;;`,
          `FN:${vFirstName.trim()} ${vLastName.trim()}`,
          vOrg.trim() ? `ORG:${vOrg.trim()}` : '',
          vPhone.trim() ? `TEL;TYPE=CELL:${vPhone.trim()}` : '',
          vEmail.trim() ? `EMAIL;TYPE=PREF,INTERNET:${vEmail.trim()}` : '',
          vUrl.trim() ? `URL:${vUrl.trim()}` : '',
          'END:VCARD'
        ].filter(Boolean).join('\n');
      case 'location':
        if (!locLat.trim() || !locLng.trim()) throw new Error('Latitude and Longitude are required');
        const lat = parseFloat(locLat);
        const lng = parseFloat(locLng);
        if (isNaN(lat) || lat < -90 || lat > 90) throw new Error('Latitude must be between -90 and 90');
        if (isNaN(lng) || lng < -180 || lng > 180) throw new Error('Longitude must be between -180 and 180');
        return `geo:${lat},${lng}`;
      default:
        return '';
    }
  };

  // Generate QR Code on state change
  useEffect(() => {
    try {
      setErrorMsg('');
      const payload = getPayload();
      
      const options = {
        width: size,
        margin: margin,
        color: {
          dark: fgColor,
          light: bgColor
        }
      };

      // Generate SVG string
      QRCode.toString(payload, { ...options, type: 'svg' }, (err, svgStr) => {
        if (err) throw err;
        setQrSvg(svgStr);
      });

      // Generate Data URL for image tag
      QRCode.toDataURL(payload, options, (err, urlData) => {
        if (err) throw err;
        setQrUrl(urlData);
      });
    } catch (err) {
      setQrUrl('');
      setQrSvg('');
      setErrorMsg(err.message || 'Error generating QR Code');
    }
  }, [
    activeTab, url, text, wifiSsid, wifiPassword, wifiEncryption,
    emailTo, emailSubject, emailBody, phone, waPhone, waMessage,
    vFirstName, vLastName, vOrg, vPhone, vEmail, vUrl, locLat, locLng,
    size, fgColor, bgColor, margin
  ]);

  // Copy Data URL as PNG Image to Clipboard
  const handleCopy = async () => {
    try {
      const response = await fetch(qrUrl);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({
          [blob.type]: blob
        })
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // Fallback: Copy URL as text
      try {
        await navigator.clipboard.writeText(getPayload());
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (e) {
        alert('Could not copy image or payload.');
      }
    }
  };

  const handleDownloadPng = () => {
    const link = document.createElement('a');
    link.href = qrUrl;
    link.download = `albedo3-qr-${activeTab}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadSvg = () => {
    const blob = new Blob([qrSvg], { type: 'image/svg+xml' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `albedo3-qr-${activeTab}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Print QR Code - AlbedO.3</title>
          <style>
            body { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; font-family: system-ui; }
            img { max-width: 80%; height: auto; }
            span { margin-top: 16px; font-size: 14px; color: #555; }
          </style>
        </head>
        <body>
          <img src="${qrUrl}" />
          <span>Generated securely on AlbedO.3</span>
          <script>
            window.onload = function() { window.print(); window.close(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const tabs = [
    { id: 'url', label: 'URL / Link' },
    { id: 'text', label: 'Plain Text' },
    { id: 'wifi', label: 'Wi-Fi' },
    { id: 'email', label: 'Email Address' },
    { id: 'phone', label: 'Phone' },
    { id: 'whatsapp', label: 'WhatsApp' },
    { id: 'vcard', label: 'vCard Contact' },
    { id: 'location', label: 'Location' }
  ];

  return (
    <ToolPageLayout
      tool={tool}
      privacyNote="QR code data is processed locally using pure javascript logic in your sandbox. Your entered content, passwords, or location coordinates are never sent to external servers."
      howItWorks="The tool runs the open-source QR Code Matrix library inside the browser. It translates input strings into standard numerical bits, maps error-correction parameters, and draws a visual pixel grid on an HTML Canvas. This grid is instantly convertible to standard image files like PNG and vector SVG elements."
      howToUse={[
        { title: "Select Content Type", desc: "Choose the target format like URL, Wi-Fi credentials, or raw text using the tabs." },
        { title: "Fill Details", desc: "Enter your connection parameters. You will see validation messages if formats are incorrect." },
        { title: "Customize Visuals", desc: "Change the size slider, margin padding, and foreground/background colors using the color selectors." },
        { title: "Export", desc: "Click Copy, Download PNG, Download SVG, or Print to output your generated QR code." }
      ]}
      examples={[
        { name: "Wi-Fi Access Sharing", desc: "Enter SSID network name and passcode. Share with guests so they can join your home network with a simple phone camera scan." },
        { name: "Digital Business Card (vCard)", desc: "Export full name, mobile, and personal email. Great for placing on print resumes, portfolios, or displays." }
      ]}
      commonMistakes={[
        { title: "Insufficient contrast", desc: "Choosing a background color that is too close to the foreground color. Test with camera scanning before printing." },
        { title: "No quiet zone", desc: "Setting the margin to 0. Some phone scanners fail to find the border corners without a proper quiet zone margin." },
        { title: "Invalid Wi-Fi passcode", desc: "Typing the wrong network password. Since the calculations occur locally, we cannot verify if the SSID network is active." }
      ]}
      faq={[
        { q: "Can I add a logo overlay in V1?", a: "To maintain library lightweight size and fast loads, the V1 tool generates clean standard matrices. Advanced image overlays will be introduced in subsequent updates." },
        { q: "What is the maximum character limit?", a: "Standard QR Code Version 40 supports up to 4,296 alphanumeric characters. Keep texts concise to ensure clean scan matrix blocks." }
      ]}
    >
      <div className="space-y-6">
        {/* Tab Buttons */}
        <div className="border-b border-gray-200 dark:border-gray-800">
          <div className="flex flex-wrap -mb-px">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`mr-2 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-all duration-150 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Interface Inputs */}
        <div className="space-y-4 min-h-[120px]">
          {activeTab === 'url' && (
            <div>
              <label className="label-text">URL / Website Link</label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com"
                className="input-field"
              />
            </div>
          )}

          {activeTab === 'text' && (
            <div>
              <label className="label-text">Plain Text Content</label>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste or write your text here..."
                rows={3}
                className="input-field"
              />
            </div>
          )}

          {activeTab === 'wifi' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="label-text">Network Name (SSID)</label>
                <input
                  type="text"
                  value={wifiSsid}
                  onChange={(e) => setWifiSsid(e.target.value)}
                  placeholder="MyHomeWifi"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Password</label>
                <input
                  type="password"
                  value={wifiPassword}
                  onChange={(e) => setWifiPassword(e.target.value)}
                  placeholder="Network Password"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Security / Encryption</label>
                <select
                  value={wifiEncryption}
                  onChange={(e) => setWifiEncryption(e.target.value)}
                  className="input-field"
                >
                  <option value="WPA">WPA/WPA2</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">None (Open)</option>
                </select>
              </div>
            </div>
          )}

          {activeTab === 'email' && (
            <div className="space-y-3">
              <div>
                <label className="label-text">Recipient Email Address</label>
                <input
                  type="email"
                  value={emailTo}
                  onChange={(e) => setEmailTo(e.target.value)}
                  placeholder="contact@company.com"
                  className="input-field"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="label-text">Subject (Optional)</label>
                  <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    placeholder="Hello there"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Body Message (Optional)</label>
                  <input
                    type="text"
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    placeholder="Message content"
                    className="input-field"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'phone' && (
            <div>
              <label className="label-text">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555 123 4567"
                className="input-field"
              />
            </div>
          )}

          {activeTab === 'whatsapp' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label-text">WhatsApp Phone Number (with Country Code)</label>
                <input
                  type="tel"
                  value={waPhone}
                  onChange={(e) => setWaPhone(e.target.value)}
                  placeholder="919876543210"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Pre-filled Chat Message (Optional)</label>
                <input
                  type="text"
                  value={waMessage}
                  onChange={(e) => setWaMessage(e.target.value)}
                  placeholder="I am interested in your services"
                  className="input-field"
                />
              </div>
            </div>
          )}

          {activeTab === 'vcard' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="label-text">First Name</label>
                  <input
                    type="text"
                    value={vFirstName}
                    onChange={(e) => setVFirstName(e.target.value)}
                    placeholder="John"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Last Name</label>
                  <input
                    type="text"
                    value={vLastName}
                    onChange={(e) => setVLastName(e.target.value)}
                    placeholder="Doe"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Organization</label>
                  <input
                    type="text"
                    value={vOrg}
                    onChange={(e) => setVOrg(e.target.value)}
                    placeholder="AlbedO.3 Inc."
                    className="input-field"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="label-text">Phone</label>
                  <input
                    type="tel"
                    value={vPhone}
                    onChange={(e) => setVPhone(e.target.value)}
                    placeholder="+1 555 987 6543"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Email</label>
                  <input
                    type="email"
                    value={vEmail}
                    onChange={(e) => setVEmail(e.target.value)}
                    placeholder="john@doe.com"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Website URL</label>
                  <input
                    type="text"
                    value={vUrl}
                    onChange={(e) => setVUrl(e.target.value)}
                    placeholder="https://john.doe"
                    className="input-field"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'location' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label-text">Latitude (e.g. 40.7128)</label>
                <input
                  type="text"
                  value={locLat}
                  onChange={(e) => setLocLat(e.target.value)}
                  placeholder="40.7128"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Longitude (e.g. -74.0060)</label>
                <input
                  type="text"
                  value={locLng}
                  onChange={(e) => setLocLng(e.target.value)}
                  placeholder="-74.0060"
                  className="input-field"
                />
              </div>
            </div>
          )}
        </div>

        {/* Validation Errors */}
        {errorMsg && (
          <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-lg text-rose-600 text-xs font-semibold flex items-center gap-2 dark:bg-rose-950/20 dark:border-rose-900/30 dark:text-rose-455">
            <Info className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Customization Details & Result Area */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100 dark:border-gray-800">
          
          {/* Customizer Slider options */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white font-mono">Customization</h3>
            
            {/* Size Slider */}
            <div>
              <div className="flex justify-between text-xs font-semibold text-gray-650 dark:text-gray-400 mb-1">
                <span>Resolution Size</span>
                <span>{size} x {size} px</span>
              </div>
              <input
                type="range"
                min="200"
                max="600"
                step="50"
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="w-full h-1.5 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            {/* Margin Slider */}
            <div>
              <div className="flex justify-between text-xs font-semibold text-gray-650 dark:text-gray-400 mb-1">
                <span>Quiet Zone (Margin)</span>
                <span>{margin} blocks</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                step="1"
                value={margin}
                onChange={(e) => setMargin(Number(e.target.value))}
                className="w-full h-1.5 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            {/* Color Selectors */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label-text">Foreground Color</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    className="w-10 h-10 p-0 rounded-lg border border-gray-300 cursor-pointer overflow-hidden dark:bg-gray-800 dark:border-gray-700"
                  />
                  <input
                    type="text"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    maxLength={7}
                    className="input-field text-xs text-center font-mono py-1"
                  />
                </div>
              </div>
              <div>
                <label className="label-text">Background Color</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="w-10 h-10 p-0 rounded-lg border border-gray-300 cursor-pointer overflow-hidden dark:bg-gray-800 dark:border-gray-700"
                  />
                  <input
                    type="text"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    maxLength={7}
                    className="input-field text-xs text-center font-mono py-1"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* QR Result Box */}
          <div className="flex flex-col items-center justify-center p-6 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-850 rounded-xl relative">
            {qrUrl ? (
              <div className="space-y-6 flex flex-col items-center">
                <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-200">
                  <img
                    src={qrUrl}
                    alt="Secure AlbedO.3 QR Code"
                    className="w-[180px] h-[180px] object-contain"
                  />
                </div>
                
                {/* Print/Download Button Group */}
                <div className="flex flex-wrap gap-2 justify-center">
                  <button
                    onClick={handleCopy}
                    className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1.5"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleDownloadPng}
                    className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download PNG
                  </button>
                  <button
                    onClick={handleDownloadSvg}
                    className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    SVG
                  </button>
                  <button
                    onClick={handlePrint}
                    className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-2 text-gray-400 py-10">
                <QrCode className="w-12 h-12 stroke-[1.2] mx-auto opacity-60" />
                <p className="text-xs">Provide valid inputs above to preview your matrix code.</p>
              </div>
            )}
          </div>

        </div>
      </div>
    </ToolPageLayout>
  );
}
