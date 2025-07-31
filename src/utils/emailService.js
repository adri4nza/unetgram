import emailjs from '@emailjs/browser';

// Inicializa EmailJS con tu clave pública
const initEmailService = () => {
  // Reemplaza con tu User ID de EmailJS
  emailjs.init(import.meta.env.VITE_EMAILJS_USER_ID);
};

// Función para enviar notificación de nuevo seguidor
const sendFollowNotification = async (toEmail, followerName, followerUsername) => {
  try {
    // Validar que el correo electrónico no esté vacío
    if (!toEmail || toEmail.trim() === '') {
      console.error("Error: El correo electrónico del destinatario está vacío");
      return { success: false, error: "El correo electrónico del destinatario está vacío" };
    }

    console.log("Enviando correo a:", toEmail);
    console.log("Servicio ID:", import.meta.env.VITE_EMAILJS_SERVICE_ID);
    console.log("Plantilla ID:", import.meta.env.VITE_EMAILJS_TEMPLATE_ID);

    // Parámetros del correo
    const templateParams = {
      to_email: toEmail,
      follower_name: followerName || "Alguien",
      follower_username: followerUsername || "usuario",
      to_name: toEmail.split('@')[0]  // Usar parte del email como nombre si no hay otro disponible
    };

    console.log("Parámetros de la plantilla:", templateParams);

    // Enviar el correo usando EmailJS
    const response = await emailjs.send(
      import.meta.env.VITE_EMAILJS_SERVICE_ID,
      import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
      templateParams
    );
    
    console.log("Respuesta de EmailJS:", response);
    return { success: true, response };
  } catch (error) {
    console.error("Error al enviar la notificación de correo:", error);
    console.error("Detalles del error:", error.text || error.message);
    return { success: false, error };
  }
};

export { initEmailService, sendFollowNotification };
