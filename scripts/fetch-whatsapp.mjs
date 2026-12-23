import fs from 'node:fs/promises';
const url='https://raw.githubusercontent.com/FortAwesome/Font-Awesome/6.x/svgs/brands/whatsapp.svg';
const response=await fetch(url);if(!response.ok)throw new Error(`Icon source returned ${response.status}`);
const svg=await response.text();const viewBox=svg.match(/viewBox="([\d .-]+)"/)?.[1];const path=svg.match(/<path[^>]*d="([^"]+)"/)?.[1];
if(!viewBox||!path||!/^[a-zA-Z\d\s,.-]+$/.test(path))throw new Error('Unexpected WhatsApp SVG data');
await fs.writeFile('src/WhatsAppIcon.jsx',`// WhatsApp brand icon from Font Awesome Free. See THIRD_PARTY_NOTICES.md.\nexport default function WhatsAppIcon({size=24,className=''}) {return <svg className={\`whatsapp-icon \${className}\`} width={size} height={size} viewBox="${viewBox}" fill="currentColor" aria-hidden="true" focusable="false"><path d="${path}"/></svg>;}\n`);
await fs.writeFile('THIRD_PARTY_NOTICES.md','# Third-party artwork\n\nThe WhatsApp brand icon is from [Font Awesome Free](https://fontawesome.com/), by Fonticons, Inc. Icon artwork is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). WhatsApp is a trademark of its respective owner. The icon identifies the site’s WhatsApp contact channel.\n\nSource: '+url+'\n');
console.log('Installed the WhatsApp brand icon and artwork attribution.');
