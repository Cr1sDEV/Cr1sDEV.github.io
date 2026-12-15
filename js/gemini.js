import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app-check.js";
import { getAI, GoogleAIBackend, getTemplateGenerativeModel } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-ai.js";
import { firebaseConfig, siteKey } from "./firebase-web.js";

const app = initializeApp(firebaseConfig);
initializeAppCheck(app, {
  provider: new ReCaptchaEnterpriseProvider(siteKey),
  isTokenAutoRefreshEnabled: true,
});
const ai = getAI(app, { backend: new GoogleAIBackend() });
const model = getTemplateGenerativeModel(ai, { timeout: 15000 });

export async function ask(question, history) {
  const result = await model.generateContent({
    templateId: "portafolio",
    templateVariables: {
      pregunta: question,
      historial: JSON.stringify(history.slice(-2)).slice(-1900),
    },
  });
  const { respuesta, fuentes } = JSON.parse(result.response.text());
  if (typeof respuesta !== "string" || !respuesta.trim() || !Array.isArray(fuentes)) {
    throw Error("Respuesta incompleta");
  }
  return { text: respuesta.trim(), sources: fuentes.slice(0, 3) };
}
