import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { firestore } from "../firebase/firebase";

/**
 * Crea una notificación de mención para un usuario.
 * @param {Object} params
 * @param {string} toUid - UID del usuario que recibe la notificación
 * @param {string} fromUid - UID del usuario que menciona
 * @param {string} postId - ID del post relacionado
 * @param {string} [commentId] - ID del comentario (si aplica)
 * @param {string} [text] - Texto de la notificación
 */
export async function createMentionNotification({ toUid, fromUid, postId, commentId = null, text = "" }) {
  if (!toUid || !fromUid || !postId) return;
  const notification = {
    type: "mention",
    toUid,
    fromUid,
    postId,
    commentId: commentId || null,
    text,
    createdAt: serverTimestamp(),
    read: false,
  };
  // Puedes usar una subcolección por usuario para escalabilidad
  await addDoc(collection(firestore, `users/${toUid}/notifications`), notification);
}
