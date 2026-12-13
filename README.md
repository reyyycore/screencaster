# Screen Live

## Apne computer par chalana
1. Node.js 18+ install karo
2. `npm install`
3. `npm start`
4. http://localhost:3000 kholo, terminal wali broadcast key daalo, "Share shuru karo" dabao

## Website par daalna (sab log dekh saken)
Node.js wali hosting chahiye jo WebSocket chalaye (Render, Railway, ya apna VPS).
- Build command: `npm install`
- Start command: `npm start`
- Environment variable: `BROADCAST_KEY` = apna lamba password

HTTPS zaroori hai. Sirf shared PHP hosting ya static hosting par ye nahi chalega.

## Apni website ke page me lagana
    <iframe src="https://APKA-DOMAIN/view?room=ROOM_ID" allow="autoplay; fullscreen" style="width:100%;aspect-ratio:16/9;border:0"></iframe>

ROOM_ID "Dekhne wala link" se lo. Share page reload karne par nayi ID banti hai.

## Seemayein
- Screen share computer ke browser se hota hai, phone se nahi.
- Kuch mobile/office networks par video ke liye TURN server chahiye (share.html aur view.html me `iceServers` me add karo).
- Har viewer ko aapka computer alag stream bhejta hai, isliye kuch hi viewers (lagbhag 5-10, internet speed par nirbhar) ke liye theek hai.
- Jiske paas view link hai wo dekh sakta hai.
