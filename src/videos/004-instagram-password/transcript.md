# Transcript — Can Instagram Developers See Your Password? (`1220.mp4`)

- **Source File**: `/Users/sagarpawar/Movies/CapCut/1220.mp4` (`2160 × 3840` 4K HEVC, `30 fps`, `75.93s`, stereo AAC `44.1 kHz` / `156 kbps`)
- **Transcribed Locally**: `whisper-cli` (`ggml-medium.bin` on Apple M5 Metal, `14.9s`, `0` fallbacks)

| # | Timestamp | Raw Whisper Transcript (Original Hinglish) | Flagged / Verify |
| --- | --- | --- | --- |
| 1 | `00:00.00 – 00:02.38` | क्या Instagram का developer तुम्हारा password देख सकता है ? | OK |
| 2 | `00:02.38 – 00:05.18` | तो जब तुम Instagram पर अपना account खरते हूँ, | `खरते हूँ` → `खोलते हो` / `बनाते हो`? |
| 3 | `00:05.18 – 00:07.10` | वहाँ पर password और email डालते हूँ, | `हूँ` → `हो` |
| 4 | `00:07.10 – 00:11.14` | तो और फिर ये data सर्वर तक जाता हैं. | `तो और` (confirm exact phrasing) |
| 5 | `00:11.14 – 00:16.50` | तो क्या जो Instagram पर काम करने वाले developer तुम्हारा password देख सकते हैं ? | OK |
| 6 | `00:16.50 – 00:18.94` | Well, it depends on how it is built. | OK |
| 7 | `00:18.94 – 00:27.18` | अगर कोई अप्लिकेशन user के password को directly in database में store कर लेती है, तो database access वाले जो person वो हमारा password तो देख सकता हैं. | `directly in database` → `directly database`? |
| 8 | `00:27.18 – 00:37.90` | But, in secure application में password को directly store करने के बजाए, password को unreadable format में convert करने के बाद store क्या जाता हैं, जिस हम hashing कहते हैं. | `क्या` → `किया`, `जिस` → `जिसे` |
| 9 | `00:37.90 – 00:40.78` | और इस hashed password को हम directly read नहीं कर सकते हैं. | OK |
| 10 | `00:40.78 – 00:49.98` | But, wait, अगर original password जब database में store नहीं होआ हैं, तो login करते वक application को कैसे पता चलता है, कि तुमारा password correct है या नहीं. | `होआ` → `हुआ`, `वक` → `वक़्त`, `तुमारा` → `तुम्हारा` |
| 11 | `00:49.98 – 00:58.30` | Actually, server तुमारे inert password को hashed password से verify कर वाते हैं, अगर verification successful है, तो तुम login कर पाते हूं. | `inert` → `entered`, `कर वाते` → `करवाता`, `हूं` → `हो` |
| 12 | `00:58.30 – 00:59.74` | आपने कभी notice किया है ? | OK |
| 13 | `00:59.74 – 01:11.26` | जब आप Instagram को password बूल जाते हो, तो आपको old password बताने के बजा, Instagram आपको new password reset करने का option देता हैं, secure password को use करने के पीचे भी यही concept हैं. | `बूल` → `भूल`, `बजा` → `बजाय`, `पीचे` → `पीछे` |
| 14 | `01:11.26 – 01:15.90` | ऐसे ही technology के पीचे क्या चल रहा है, जाने क्ले आप मुझे follow कर सकते हूं. | `जाने क्ले` → `जानने के लिए`, `हूं` → `हो` |
