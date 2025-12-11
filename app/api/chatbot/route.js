import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { message } = await req.json();
    const userText = message.toLowerCase();

    // 🤖 DEFAULT FALLBACK (Agar kuch samajh na aaye)
    let reply = "Hmm, dilchasp baat hai! 🤔\nLekin main zyada tar 'Visa' aur 'Universities' ke baray mein janta hoon. Us baray mein kuch pooch lein?";

    const knowledgeBase = [
      // ====================================================
      // 1. 👋 GREETINGS (Salam Dua)
      // ====================================================
      {
        keywords: ["salam", "assalam", "hello", "hi", "hey", "aoa", "good morning", "hy"],
        answer: "Walaikum Assalam! Hello! 👋\nKese hain aap? Aaj hum kaunsa Visa discuss karenge?"
      },
      {
        keywords: ["kese ho", "how are you", "haal chaal", "kya haal", "fit ho"],
        answer: "Main bilkul fit aur ready hoon! 🤖✨\nAap sunayein, tabiyat kaisi hai? Padhai kaisi chal rahi hai?"
      },
      {
        keywords: ["theek", "fine", "good", "mast", "acha", "set"],
        answer: "Zabardast! Khush rahein. 😊\nChalein ab thodi kaam ki baat karein? Canada ya UK ke baray mein bataoon?"
      },

      // ====================================================
      // 2. 🗣️ NORMAL CONVERSATION (Aam Guftagu) - NEW ADDITION
      // ====================================================
      {
        keywords: ["aur sunao", "or sunao", "what's up", "kya chal raha", "new", "taza"],
        answer: "Bas 'Data' process ho raha hai aur students ki help! 🖥️\nAap batayein, University apply karne ka kab socha?"
      },
      {
        keywords: ["kya kar rahe ho", "what are you doing", "busy", "doing"],
        answer: "Main filhal aapke messages parh kar samajhne ki koshish kar raha hoon. 🧐\nAapke documents ready hain ya check karoon?"
      },
      {
        keywords: ["mausam", "weather", "barish", "garmi", "sardi"],
        answer: "Main toh cloud (server) par rehta hoon, yahan mausam hamesha 24°C rehta hai! ☁️\nLekin suna hai Canada mein bohot thand hai! ❄️🇨🇦"
      },
      {
        keywords: ["bore", "boring", "dil nahi lag raha", "mood"],
        answer: "Boring? Rukein, main aapko ek fact batata hoon:\n'Germany mein University FREE hai!' 🇩🇪\nAb mood bana padhai ka? 😂"
      },
      {
        keywords: ["acha", "hmm", "han", "yes", "sahi", "ok", "okay"],
        answer: "Haan ji! 👍\nAgar aap kahen toh main aapko 'Success Chances' check karne ka tareeka bataoon?"
      },
      {
        keywords: ["nahi", "no", "na", "nope"],
        answer: "Theek hai, koi masla nahi. Jab aapka dil kare pooch lijiye ga. Main yahin hoon! 😊"
      },
      {
        keywords: ["shukriya", "thank", "thanks", "jazakallah"],
        answer: "Koi baat nahi dost! ❤️\nMera kaam hi aapki madad karna hai."
      },
      {
        keywords: ["naam", "name", "kaun ho", "who are you"],
        answer: "Mera naam **SmartVisa AI** hai. 🕵️‍♂️\nMain aapka Visa Dost hoon!"
      },

      // ====================================================
      // 3. ❤️ FUNNY & EMOTIONAL
      // ====================================================
      {
        keywords: ["shadi", "marry", "love", "pyar", "gf", "bf"],
        answer: "Aray main Robot hoon, insaan nahi! 🤖💔\nMera dil sirf 'Visa Approval' dekh kar dhadakta hai! 😂"
      },
      {
        keywords: ["pagal", "stupid", "gadha", "bura"],
        answer: "Gussa na karein boss! 🥺\nMain toh seekh raha hoon. Dobara try karein, main sahi jawab dunga."
      },
      {
        keywords: ["khana", "food", "bhook", "eat"],
        answer: "Mujhe Biryani bohot pasand hai... par main kha nahi sakta! 🍛🔌"
      },

      // ====================================================
      // 4. 🌍 VISA INFO (Serious Talk)
      // ====================================================
      {
        keywords: ["usa", "america", "us visa"],
        answer: "🇺🇸 **USA:** I-20 Form chahiye, Funds ~$40k, aur Interview confidence se dena padega!"
      },
      {
        keywords: ["uk", "london", "england"],
        answer: "🇬🇧 **UK:** Masters 1 saal ka hai. IELTS 6.0 chahiye. Spouse allowed nahi (Masters par)."
      },
      {
        keywords: ["canada", "toronto"],
        answer: "🇨🇦 **Canada:** GIC ($10k) + 1 Year Fee + IELTS 6.0. PR ke liye best hai!"
      },
      {
        keywords: ["australia", "melbourne"],
        answer: "🇦🇺 **Australia:** Gap accept nahi karta. Funds 3 maheenay purane hone chahiye."
      },
      {
        keywords: ["germany", "free"],
        answer: "🇩🇪 **Germany:** Tuition Fee ZERO hai! Bas Block Account (~€11k) chahiye."
      },
      {
        keywords: ["cost", "kharcha", "expense", "fees", "money"],
        answer: "💰 **Estimated Cost:**\n- Visa Fee: ~$150-$500\n- Uni Fee: $15k-$30k/year\n- Living: $10k/year\nExact hisaab ke liye 'Cost Estimator' tool use karein!"
      }
    ];

    // --- SMART MATCHING LOGIC ---
    // Check karega ke user ke sentence mein koi keyword hai ya nahi
    const match = knowledgeBase.find(item => 
      item.keywords.some(keyword => userText.includes(keyword))
    );

    if (match) {
      reply = match.answer;
    }

    return NextResponse.json({ reply });

  } catch (error) {
    console.error(error);
    return NextResponse.json({ reply: "Server Error: Dimag thoda hang ho gaya. Dobara poochein! 😵" }, { status: 500 });
  }
}